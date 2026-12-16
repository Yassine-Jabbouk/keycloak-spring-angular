# Idempotently configure Keycloak for the Spring Boot + Angular demo.
# Requires Keycloak already running with admin/admin and realm bdcc created by setup-keycloak.ps1.
$ErrorActionPreference = 'Stop'
$base = 'http://localhost:8080'
$realm = 'bdcc'

$auth = Invoke-RestMethod -Method Post -Uri "$base/realms/master/protocol/openid-connect/token" `
    -ContentType 'application/x-www-form-urlencoded' `
    -Body @{ grant_type='password'; client_id='admin-cli'; username='admin'; password='admin' } -TimeoutSec 30
$h = @{ Authorization = "Bearer $($auth.access_token)"; 'Content-Type' = 'application/json' }
function GetJson($uri) { Invoke-RestMethod -Uri $uri -Headers $h -TimeoutSec 30 }
function PutJson($uri, $body) {
    Invoke-RestMethod -Method Put -Uri $uri -Headers $h -Body ($body | ConvertTo-Json -Depth 12) -TimeoutSec 30
}

function PostJson($uri, $body) {
    Invoke-RestMethod -Method Post -Uri $uri -Headers $h -Body ($body | ConvertTo-Json -Depth 12) -TimeoutSec 30
}

# --- Token lifetimes (Part 1: "changer les paramètres des tokens") ---
$realmRepresentation = GetJson "$base/admin/realms/$realm"
$realmRepresentation.accessTokenLifespan = 600
$realmRepresentation.ssoSessionIdleTimeout = 1800
PutJson "$base/admin/realms/$realm" $realmRepresentation
"Realm token settings: access=600s, SSO=1800s"

# --- Public SPA client used by Angular (Part 1 + Part 2) ---
$clientId = 'ecom-client-ang'
$clients = @(GetJson "$base/admin/realms/$realm/clients?clientId=$clientId")
$client = if ($clients.Count -gt 0) { $clients[0] } else { $null }
$clientBody = @{
    clientId                   = $clientId
    name                       = 'Angular e-commerce SPA'
    description                = 'Public authorization-code + PKCE client for the Angular demo'
    enabled                    = $true
    protocol                   = 'openid-connect'
    publicClient               = $true
    standardFlowEnabled        = $true
    implicitFlowEnabled        = $false
    directAccessGrantsEnabled  = $true
    serviceAccountsEnabled     = $false
    redirectUris               = @('http://localhost:4200/*')
    webOrigins                 = @('http://localhost:4200')
    baseUrl                    = 'http://localhost:4200/'
    fullScopeAllowed           = $true
    attributes                 = @{
        'post.logout.redirect.uris'      = 'http://localhost:4200/*'
        'pkce.code.challenge.method'     = 'S256'
    }
}
if ($client) {
    $clientBody.id = $client.id
    PutJson "$base/admin/realms/$realm/clients/$($client.id)" $clientBody
    "Client $clientId updated (id=$($client.id))"
} else {
    Invoke-RestMethod -Method Post -Uri "$base/admin/realms/$realm/clients" -Headers $h `
        -Body ($clientBody | ConvertTo-Json -Depth 12) -TimeoutSec 30
    "Client $clientId created"
}

# --- Roles ---
$roleNames = @('user', 'admin')
$roles = @{}
foreach ($name in $roleNames) {
    try {
        $roles[$name] = GetJson "$base/admin/realms/$realm/roles/$name"
    } catch {
        Invoke-RestMethod -Method Post -Uri "$base/admin/realms/$realm/roles" -Headers $h `
            -Body (@{ name=$name; description="Demo realm role: $name" } | ConvertTo-Json) -TimeoutSec 30
        $roles[$name] = GetJson "$base/admin/realms/$realm/roles/$name"
    }
}
"Realm roles available: $($roleNames -join ', ')"

# --- Users: follow Part 2 - user1 gets admin, OTP setup action is removed for both ---
$desiredRoles = @{ 'user1' = @('user', 'admin'); 'user2' = @('user', 'admin') }
foreach ($username in $desiredRoles.Keys) {
    $found = @(GetJson "$base/admin/realms/$realm/users?username=$username")
    if ($found.Count -eq 0) {
        Invoke-RestMethod -Method Post -Uri "$base/admin/realms/$realm/users" -Headers $h `
            -Body (@{
                username=$username; enabled=$true; emailVerified=$true
                email="$username@gmail.com"; requiredActions=@()
            } | ConvertTo-Json) -TimeoutSec 30
        $found = @(GetJson "$base/admin/realms/$realm/users?username=$username")
    }
    $u = $found[0]

    # Note: user1 intentionally keeps the CONFIGURE_TOTP required action from the
    # previous video; use user2 for browser/token tests if you want a direct login.
    $roleReps = @()
    foreach ($roleName in $desiredRoles[$username]) {
        $roleReps += ,@{ id = $roles[$roleName].id; name = $roleName }
    }
    $roleReps = @($roleReps)
    PostJson "$base/admin/realms/$realm/users/$($u.id)/role-mappings/realm" $roleReps
    "User ${username}: roles=$($desiredRoles[$username] -join ',')"
}

# --- Smoke test: public client password grant (no secret) ---
$grant = Invoke-RestMethod -Method Post -Uri "$base/realms/$realm/protocol/openid-connect/token" `
    -ContentType 'application/x-www-form-urlencoded' `
    -Body @{ grant_type='password'; username='user2'; password='1234'; client_id=$clientId } -TimeoutSec 30
"Password grant with ${clientId}: OK (access token length $($grant.access_token.Length))"

$discovery = Invoke-RestMethod -Uri "$base/realms/$realm/.well-known/openid-configuration" -TimeoutSec 30
"Discovery token endpoint: $($discovery.token_endpoint)"
