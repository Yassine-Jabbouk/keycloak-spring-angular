# Hands-on: OAuth2 / OIDC with Keycloak

Following the tutorial *"Prise en main de OAuth2 et OIDC avec Keycloak"* (Prof. Mohamed Youssfi), adapted for Keycloak **26.8.3** on Windows.

## 1. Run Keycloak

Keycloak was unpacked from `~/Downloads/keycloak-26.8.3.zip` into `keycloak-26.8.3/`.

Dev mode (default embedded H2 database - fine for development; use PostgreSQL/MySQL in production):

```powershell
cd keycloak-26.8.3
$env:KC_BOOTSTRAP_ADMIN_USERNAME = 'admin'
$env:KC_BOOTSTRAP_ADMIN_PASSWORD = 'admin'
.\bin\kc.bat start-dev
```

Open http://localhost:8080 and log in with `admin` / `admin`.
(In Keycloak 26 the first admin is created from environment variables, not in the browser as in the video's v23.)

## 2. Realm -> client -> roles -> users (admin console)

1. Create realm **`bdcc`**.
2. In `bdcc`: **Clients -> Create client**, Client ID **`app-test`**, leave defaults, Save.
3. **Realm roles -> Create role**: `user`, then `admin`.
4. **Users -> Add user**:
   - `user1`, email `user1@gmail.com`, first name `Mohammed`
   - `user2`, email `user2@gmail.com`, first name `Yassine`
5. For each user, **Credentials -> Set password**: `1234`, turn **Temporary = Off**.
6. **Role mapping -> Assign role**: `user1` gets `user`; `user2` gets `user` + `admin`.

## 3. Get the token endpoint

Realm Settings -> **OpenID Connect Endpoint Configuration**, or directly:

```
http://localhost:8080/realms/bdcc/.well-known/openid-configuration
http://localhost:8080/realms/bdcc/protocol/openid-connect/token
```

## 4. Test the three grants

See `keycloak-requests.http` for ready-to-run requests (IntelliJ HTTP Client / VS Code REST Client).

- **password**: `grant_type=password&username=user2&password=1234&client_id=app-test` (use `user2` because `user1` now has the TOTP setup required action)
- **refresh_token**: `grant_type=refresh_token&refresh_token=...&client_id=app-test`
- **client_credentials**: enable *Client authentication* on `app-test`, copy the secret from its *Credentials* tab, then
  `grant_type=client_credentials&client_id=app-test&client_secret=...`

Content-Type must be `application/x-www-form-urlencoded`.

Note: once *Client authentication* is on, the `password` and `refresh_token` grants also require `client_secret`.

## 5. Inspect tokens

Paste the access token into https://jwt.io:
RS256 signature, `exp`, `iss`, `aud`, `sub` (user id), `realm_access.roles`, `given_name`, `family_name`, `email`.
The refresh token uses HMAC and only carries identity/expiry - it exists only to obtain new tokens.

## 6. Login page options and security policies

- **Realm Settings -> Login**: user registration, forgot password, email as username, login with email, verify email.
- **Users -> user1 -> Required actions -> Configure OTP**, then scan the QR code with Google Authenticator / Salesforce Authenticator to get a 6-digit TOTP code (new code every ~30s, generated from a shared secret - no network call at login time).
- **Authentication -> Policies -> Password Policy**: expiry (e.g. 365 days), not recently used, minimum length, special characters, upper/lower case, digits.

## State of this workspace (already done)

- Keycloak 26.8.3 running at http://localhost:8080 (admin / admin), dev mode, H2 database.
- Scripts: `setup-keycloak.ps1` (realm/client/roles/users + all three grants),
  `settings-keycloak.ps1` (login options, password policy, TOTP, endpoint verification).
- `tokens.json` contains freshly obtained access/refresh tokens and the current client secret.
- `keycloak-requests.http` has ready-to-run requests.
- `user1` has the `CONFIGURE_TOTP` required action, so a plain password login will ask for an OTP setup
  (use `user2` for password-grant tests, or complete the QR-code setup in the account console).
- Verified: password grant (with client secret), refresh-token grant, client-credentials grant,
  OIDC discovery document, login page HTTP 200, password policy and TOTP required action.

### Useful commands

```powershell
# Stop Keycloak: Ctrl+C in its terminal, or:
Get-Process -Name java | Where-Object { $_.Path -like '*Eclipse Adoptium*' } | Stop-Process

# Restart (from keycloak-26.8.3):
$env:KC_BOOTSTRAP_ADMIN_USERNAME='admin'; $env:KC_BOOTSTRAP_ADMIN_PASSWORD='admin'; .\bin\kc.bat start-dev
```

## Next step (video's follow-up)

Secure a Spring Boot backend + Angular frontend with OAuth2/OIDC via Keycloak.
