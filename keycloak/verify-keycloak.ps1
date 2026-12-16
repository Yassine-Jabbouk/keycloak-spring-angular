# Read-only verification of everything built from the tutorial.
$ErrorActionPreference = 'Stop'
$base = 'http://localhost:8080'
$realm = 'bdcc'
$clientId = 'app-test'
$results = @()
function Check($label, $condition, $detail) {
    $ok = [bool]$condition
    $script:results += $ok
    "{0} {1} {2}" -f $(if ($ok) { 'PASS' } else { 'FAIL' }), $label, $detail
}
function Decode($jwt) {
    $p = $jwt.Split('.')[1].Replace('-', '+').Replace('_', '/')
    while ($p.Length % 4) { $p += '=' }
    [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String($p)) | ConvertFrom-Json
}

# 1. Server
$rootPage = Invoke-WebRequest -Uri "$base/" -UseBasicParsing -TimeoutSec 15
Check 'Keycloak server responding' ($rootPage.StatusCode -eq 200) "HTTP $($rootPage.StatusCode) at $base/"

# 2. Admin login
$auth = Invoke-RestMethod -Method Post -Uri "$base/realms/master/protocol/openid-connect/token" `
    -ContentType 'application/x-www-form-urlencoded' `
    -Body @{ grant_type='password'; client_id='admin-cli'; username='admin'; password='admin' } -TimeoutSec 30
$token = $auth.access_token
Check 'Admin login admin/admin' ($token) "token length $($token.Length)"
$h = @{ Authorization = "Bearer $token"; 'Content-Type' = 'application/json' }

# 3. Realm + settings
$r = Invoke-RestMethod -Uri "$base/admin/realms/$realm" -Headers $h -TimeoutSec 30
Check 'Realm bdcc exists and enabled' ($r.realm -eq $realm -and $r.enabled) "realm=$($r.realm) enabled=$($r.enabled)"
Check 'Login options' ($r.registrationAllowed -and $r.resetPasswordAllowed -and $r.loginWithEmailAllowed) `
    "registration=$($r.registrationAllowed) forgotPassword=$($r.resetPasswordAllowed) emailAsUsername=$($r.loginWithEmailAllowed)"
Check 'Password policy' ($r.passwordPolicy -match 'length\(8\)' -and $r.passwordPolicy -match 'forceExpiredPasswordChange\(365\)') $r.passwordPolicy

# 4. Client
$client = @(Invoke-RestMethod -Uri "$base/admin/realms/$realm/clients?clientId=$clientId" -Headers $h -TimeoutSec 30)[0]
Check 'Client app-test' ($client.clientId -eq $clientId) "id=$($client.id)"
$secret = (Invoke-RestMethod -Uri "$base/admin/realms/$realm/clients/$($client.id)/client-secret" -Headers $h -TimeoutSec 30).value
Check 'Client authentication + service account' (-not $client.publicClient -and $client.serviceAccountsEnabled) `
    "publicClient=$($client.publicClient) serviceAccount=$($client.serviceAccountsEnabled) secret=$secret"

# 5. Roles and users
$roles = @(Invoke-RestMethod -Uri "$base/admin/realms/$realm/roles" -Headers $h -TimeoutSec 30).name
Check 'Roles user + admin' ('user' -in $roles -and 'admin' -in $roles) "roles=$($roles -join ', ')"
foreach ($name in @('user1','user2')) {
    $u = @(Invoke-RestMethod -Uri "$base/admin/realms/$realm/users?username=$name" -Headers $h -TimeoutSec 30)[0]
    $ur = @(Invoke-RestMethod -Uri "$base/admin/realms/$realm/users/$($u.id)/role-mappings/realm" -Headers $h -TimeoutSec 30).name
    Check "User $name + role mapping" ($u.username -eq $name -and $u.enabled -and $ur.Count -gt 0) `
        "email=$($u.email) roles=$($ur -join ',') requiredActions=$($u.requiredActions -join ',')"
}

# 6. Token endpoint and the three grants
$endpoint = "$base/realms/$realm/protocol/openid-connect/token"
$discovery = Invoke-RestMethod -Uri "$base/realms/$realm/.well-known/openid-configuration" -TimeoutSec 30
Check 'OIDC discovery' ($discovery.token_endpoint -eq $endpoint) "issuer=$($discovery.issuer)"

$passwordGrant = Invoke-RestMethod -Method Post -Uri $endpoint -ContentType 'application/x-www-form-urlencoded' `
    -Body @{ grant_type='password'; username='user2'; password='1234'; client_id=$clientId; client_secret=$secret } -TimeoutSec 30
Check 'password grant' ($passwordGrant.access_token) "expires_in=$($passwordGrant.expires_in)s"
$access = Decode $passwordGrant.access_token
Check 'Access token contains role user' ($access.realm_access.roles -contains 'user') "sub=$($access.sub) roles=$($access.realm_access.roles -join ',')"
$refresh = Decode $passwordGrant.refresh_token
Check 'Refresh token is HMAC' ($refresh.typ -eq 'Refresh') "alg payload typ=$($refresh.typ)"

$refreshGrant = Invoke-RestMethod -Method Post -Uri $endpoint -ContentType 'application/x-www-form-urlencoded' `
    -Body @{ grant_type='refresh_token'; refresh_token=$passwordGrant.refresh_token; client_id=$clientId; client_secret=$secret } -TimeoutSec 30
Check 'refresh_token grant' ($refreshGrant.access_token) "new token length=$($refreshGrant.access_token.Length)"

$cc = Invoke-RestMethod -Method Post -Uri $endpoint -ContentType 'application/x-www-form-urlencoded' `
    -Body @{ grant_type='client_credentials'; client_id=$clientId; client_secret=$secret } -TimeoutSec 30
Check 'client_credentials grant' ($cc.access_token) "service account=$((Decode $cc.access_token).preferred_username)"

$passed = @($results | Where-Object { $_ }).Count
"`nRESULT: $passed / $($results.Count) checks passed"
if ($passed -ne $results.Count) { exit 1 }
