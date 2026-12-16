# Automates the Keycloak hands-on from the tutorial (realm/client/roles/users + token flow tests).
$ErrorActionPreference = 'Stop'

$base      = 'http://localhost:8080'
$realm     = 'bdcc'
$clientId  = 'app-test'
$adminUser = 'admin'
$adminPass = 'admin'

function Api($method, $path, $body, $token) {
    $headers = @{ 'Content-Type' = 'application/json' }
    if ($token) { $headers['Authorization'] = "Bearer $token" }
    $json = if ($body) { ConvertTo-Json -InputObject $body -Depth 12 -Compress } else { $null }
    try {
        if ($json) {
            return Invoke-RestMethod -Method $method -Uri "$base$path" -Headers $headers -Body $json -TimeoutSec 60
        }
        return Invoke-RestMethod -Method $method -Uri "$base$path" -Headers $headers -TimeoutSec 60
    }
    catch {
        $detail = $_.ErrorDetails.Message
        Write-Host "API ERROR $method $path => $detail"
        throw
    }
}

# 1. Admin token (master realm, admin-cli)
$adminResponse = Invoke-RestMethod -Method Post -Uri "$base/realms/master/protocol/openid-connect/token" `
    -ContentType 'application/x-www-form-urlencoded' `
    -Body @{ grant_type='password'; client_id='admin-cli'; username=$adminUser; password=$adminPass } `
    -TimeoutSec 60
$token = $adminResponse.access_token
Write-Host "Admin token obtained."

# 2. Realm (idempotent)
$realms = Api 'GET' '/admin/realms' -token $token
if (-not ($realms | Where-Object { $_.realm -eq $realm })) {
    Api 'POST' '/admin/realms' -token $token -body @{
        realm = $realm
        enabled = $true
        sslRequired = 'none'
        registrationAllowed = $false
        loginWithEmailAllowed = $true
        duplicateEmailsAllowed = $false
        resetPasswordAllowed = $true
        verifyEmail = $false
    } | Out-Null
    Write-Host "Realm '$realm' created."
} else {
    Write-Host "Realm '$realm' already exists."
}

# 3. Client (public, direct access grants enabled for the password flow)
$clients = Api 'GET' "/admin/realms/$realm/clients" -token $token
$client = $clients | Where-Object { $_.clientId -eq $clientId } | Select-Object -First 1
if (-not $client) {
    $clientUid = Api 'POST' "/admin/realms/$realm/clients" -token $token -body @{
        clientId = $clientId
        name = $clientId
        enabled = $true
        protocol = 'openid-connect'
        publicClient = $true
        standardFlowEnabled = $true
        directAccessGrantsEnabled = $true
        implicitFlowEnabled = $false
        redirectUris = @('http://localhost:8080/*', 'http://localhost:4200/*')
        webOrigins = @('http://localhost:4200', 'http://localhost:8080')
    }
    # Keycloak returns the internal id in.Location header; re-read the client.
    $client = (Api 'GET' "/admin/realms/$realm/clients" -token $token | Where-Object { $_.clientId -eq $clientId } | Select-Object -First 1)
    Write-Host "Client '$clientId' created."
} else {
    Write-Host "Client '$clientId' already exists."
}
$clientUuid = $client.id

# 4. Roles
$roles = Api 'GET' "/admin/realms/$realm/roles" -token $token
$roleIds = @{}
foreach ($roleName in @('user','admin')) {
    $existing = $roles | Where-Object { $_.name -eq $roleName } | Select-Object -First 1
    if ($existing) { $roleIds[$roleName] = $existing.id }
    else {
        $created = Api 'POST' "/admin/realms/$realm/roles" -token $token -body @{ name=$roleName; description=$roleName }
        $roleIds[$roleName] = (Api 'GET' "/admin/realms/$realm/roles" -token $token | Where-Object { $_.name -eq $roleName } | Select-Object -First 1).id
        Write-Host "Role '$roleName' created."
    }
}

# 5. Users + credentials + role mappings
$userSpecs = @(
    @{ username='user1'; email='user1@gmail.com'; firstName='Mohammed'; lastName='Bdcc'; roles=@('user') },
    @{ username='user2'; email='user2@gmail.com'; firstName='Yassine';  lastName='Bdcc'; roles=@('user','admin') }
)
foreach ($spec in $userSpecs) {
    $existingUser = Api 'GET' "/admin/realms/$realm/users?username=$($spec.username)" -token $token | Select-Object -First 1
    if (-not $existingUser) {
        $null = Api 'POST' "/admin/realms/$realm/users" -token $token -body @{
            username = $spec.username
            email = $spec.email
            firstName = $spec.firstName
            lastName = $spec.lastName
            enabled = $true
            emailVerified = $true
        }
        $existingUser = Api 'GET' "/admin/realms/$realm/users?username=$($spec.username)" -token $token | Select-Object -First 1
        Write-Host "User '$($spec.username)' created."
    }
    $uid = $existingUser.id

    Api 'PUT' "/admin/realms/$realm/users/$uid/reset-password" -token $token -body @{
        type='password'; value='1234'; temporary=$false
    } | Out-Null

    $mapped = Api 'GET' "/admin/realms/$realm/users/$uid/role-mappings/realm" -token $token
    $toAdd = @()
    foreach ($r in $spec.roles) {
        if (-not ($mapped | Where-Object { $_.name -eq $r })) {
            $toAdd += @{ id=$roleIds[$r]; name=$r }
        }
    }
    if ($toAdd.Count -gt 0) {
        Api 'POST' "/admin/realms/$realm/users/$uid/role-mappings/realm" -token $token -body $toAdd | Out-Null
        Write-Host "Roles [$($spec.roles -join ', ')] assigned to $($spec.username)."
    }
}

# 6. Password grant (as in the video). Make sure the client is public first,
# so earlier runs that switched it to confidential don't break this step.
$publicClient = Api 'GET' "/admin/realms/$realm/clients/$clientUuid" -token $token
$publicClient.publicClient = $true
$publicClient.clientAuthenticatorType = 'none'
Api 'PUT' "/admin/realms/$realm/clients/$clientUuid" -token $token -body $publicClient | Out-Null

$tokenEndpoint = "$base/realms/$realm/protocol/openid-connect/token"
$passwordGrant = Invoke-RestMethod -Method Post -Uri $tokenEndpoint `
    -ContentType 'application/x-www-form-urlencoded' `
    -Body @{ grant_type='password'; username='user2'; password='1234'; client_id=$clientId } -TimeoutSec 60
Write-Host "PASSWORD GRANT OK - access_token length: $($passwordGrant.access_token.Length) | expires_in: $($passwordGrant.expires_in)s | refresh_expires_in: $($passwordGrant.refresh_expires_in)s"

# 7. Refresh token grant
$refreshGrant = Invoke-RestMethod -Method Post -Uri $tokenEndpoint `
    -ContentType 'application/x-www-form-urlencoded' `
    -Body @{ grant_type='refresh_token'; refresh_token=$passwordGrant.refresh_token; client_id=$clientId } -TimeoutSec 60
Write-Host "REFRESH GRANT OK - new access token length: $($refreshGrant.access_token.Length)"

# 8. Enable Client authentication -> client secret -> client credentials grant
$fullClient = Api 'GET' "/admin/realms/$realm/clients/$clientUuid" -token $token
$fullClient.publicClient = $false
$fullClient.clientAuthenticatorType = 'client-secret'
$fullClient.serviceAccountsEnabled = $true
Api 'PUT' "/admin/realms/$realm/clients/$clientUuid" -token $token -body $fullClient | Out-Null
Api 'POST' "/admin/realms/$realm/clients/$clientUuid/client-secret" -token $token | Out-Null
$clientSecret = (Api 'GET' "/admin/realms/$realm/clients/$clientUuid/client-secret" -token $token).value
Write-Host "Client authentication enabled (client secret: $clientSecret)."

$clientCred = Invoke-RestMethod -Method Post -Uri $tokenEndpoint `
    -ContentType 'application/x-www-form-urlencoded' `
    -Body @{ grant_type='client_credentials'; client_id=$clientId; client_secret=$clientSecret } -TimeoutSec 60
Write-Host "CLIENT CREDENTIALS GRANT OK - access token length: $($clientCred.access_token.Length)"

# 9. Save tokens so we can decode them
$tokens = @{
    password_access  = $passwordGrant.access_token
    password_refresh = $passwordGrant.refresh_token
    refreshed_access = $refreshGrant.access_token
    client_access    = $clientCred.access_token
    client_secret    = $clientSecret
} | ConvertTo-Json -Depth 5
Set-Content -Path .\tokens.json -Value $tokens -Encoding UTF8
Write-Host "Tokens saved to tokens.json"

# 10. Decode the access token payload (JWT middle part)
function Decode-JwtPayload($jwt) {
    $part = $jwt.Split('.')[1]
    $part = $part.Replace('-','+').Replace('_','/')
    while ($part.Length % 4 -ne 0) { $part += '=' }
    [System.Text.Encoding]::UTF8.GetString([System.Convert]::FromBase64String($part))
}
Write-Host "`n--- Access token (user2, password grant) payload ---"
Decode-JwtPayload $passwordGrant.access_token
Write-Host "`n--- Refresh token payload ---"
Decode-JwtPayload $passwordGrant.refresh_token
Write-Host "`n--- Client credentials token payload ---"
Decode-JwtPayload $clientCred.access_token
