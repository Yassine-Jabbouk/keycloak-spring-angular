# Final part of the tutorial: login options, OTP required action and password policy.
$ErrorActionPreference = 'Stop'
$base = 'http://localhost:8080'
$realm = 'bdcc'

function Api($method, $path, $body, $token) {
    $headers = @{ 'Content-Type' = 'application/json' }
    if ($token) { $headers['Authorization'] = "Bearer $token" }
    $json = if ($body) { ConvertTo-Json -InputObject $body -Depth 12 -Compress } else { $null }
    if ($json) { Invoke-RestMethod -Method $method -Uri "$base$path" -Headers $headers -Body $json -TimeoutSec 60 }
    else { Invoke-RestMethod -Method $method -Uri "$base$path" -Headers $headers -TimeoutSec 60 }
}

$auth = Invoke-RestMethod -Method Post -Uri "$base/realms/master/protocol/openid-connect/token" `
    -ContentType 'application/x-www-form-urlencoded' `
    -Body @{ grant_type='password'; client_id='admin-cli'; username='admin'; password='admin' } -TimeoutSec 60
$token = $auth.access_token

# 1. Login page options (video: Realm Settings -> Login)
$r = Api 'GET' "/admin/realms/$realm" -token $token
$r.registrationAllowed = $true       # "Forgot password?" / sign up
$r.resetPasswordAllowed = $true
$r.loginWithEmailAllowed = $true      # email as username
$r.duplicateEmailsAllowed = $false
$r.verifyEmail = $false               # would require an SMTP server
Api 'PUT' "/admin/realms/$realm" -token $token -body $r | Out-Null
Write-Host "Login options updated: registration, forgot password, login with email."

# 2. Password policy (video: Authentication -> Policies -> Password Policy)
$r = Api 'GET' "/admin/realms/$realm" -token $token
$policy = 'length(8) and digits(1) and lowerCase(1) and upperCase(1) and specialChars(1)'
foreach ($candidate in @('passwordHistory(3)', 'notRecentlyUsed(3)', 'expire(365)', 'forceExpiredPasswordChange(365)', 'notUsername')) {
    $r | Add-Member -NotePropertyName passwordPolicy -NotePropertyValue "$policy and $candidate" -Force
    try {
        Api 'PUT' "/admin/realms/$realm" -token $token -body $r | Out-Null
        $policy = "$policy and $candidate"
        Write-Host "Added policy: $candidate"
    } catch {
        Write-Host "Skipped unavailable policy: $candidate"
    }
}
$r | Add-Member -NotePropertyName passwordPolicy -NotePropertyValue $policy -Force
Api 'PUT' "/admin/realms/$realm" -token $token -body $r | Out-Null
Write-Host "Final password policy: $policy"

# 3. Configure OTP required action for user1 (video: user1 -> Required actions -> Configure OTP)
$u = @(Api 'GET' "/admin/realms/$realm/users?username=user1" -token $token)[0]
if ('CONFIGURE_TOTP' -notin $u.requiredActions) {
    Api 'PUT' "/admin/realms/$realm/users/$($u.id)" -token $token -body @{
        id = $u.id
        username = $u.username
        email = $u.email
        firstName = $u.firstName
        lastName = $u.lastName
        enabled = $true
        emailVerified = $true
        requiredActions = @('CONFIGURE_TOTP')
    } | Out-Null
}
$updated = @(Api 'GET' "/admin/realms/$realm/users/$($u.id)" -token $token)[0]
Write-Host "user1 required actions: $($updated.requiredActions -join ', ')"

# 4. Verify the OIDC discovery document and authorization endpoint exist
$discovery = Invoke-RestMethod -Uri "$base/realms/$realm/.well-known/openid-configuration" -TimeoutSec 60
Write-Host "Discovery OK: issuer=$($discovery.issuer)"
Write-Host "authorization_endpoint=$($discovery.authorization_endpoint)"
Write-Host "token_endpoint=$($discovery.token_endpoint)"
Write-Host "jwks_uri=$($discovery.jwks_uri)"

$login = Invoke-WebRequest -Uri "$base/realms/$realm/protocol/openid-connect/auth?client_id=app-test&redirect_uri=http%3A%2F%2Flocalhost%3A8080%2F&response_type=code&scope=openid&state=demo" -UseBasicParsing -TimeoutSec 60
Write-Host "Login page HTTP status: $($login.StatusCode) (contains sign in form: $($login.Content -match 'username'))"
