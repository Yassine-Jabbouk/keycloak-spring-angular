# Keycloak + Spring Boot + Angular (OAuth2 / OIDC)

Hands-on project for the videos:

- “Prise en main de Oauth2 et OIDC avec Keycloak” (`GkdfhMiok3c`)
- Part 1 – Spring Angular Oauth2 OIDC Keycloak (`33B_nQgQaSs`)
- Part 2 – Spring Angular Oauth2 OIDC Keycloak (`YQRYMKbfJTA`)

## What is inside

- **Keycloak 26.8.3** on `http://localhost:8080` (admin / admin).
- **inventory-service** on `http://localhost:8087` (products).
- **order-service** on `http://localhost:8088` (orders, calls inventory-service).
- **Angular frontend** on `http://localhost:4200`.
- Realm `bdcc`, client `ecom-client-ang` (public, redirect URI `http://localhost:4200/*`).
- Users `user1` and `user2` with password `1234`.
- Roles `user` and `admin`. Both users are mapped to `user` and `admin` for this demo.
- The first video’s OTP required action is intentionally left on `user1`; use `user2` for direct password-grant tests if you want a non-OTP login.

## Start everything

1. Start Keycloak from the parent project (or use the already-running instance):

```powershell
cd C:\Users\yassi\Documents\Default Project
$env:KC_BOOTSTRAP_ADMIN_USERNAME = 'admin'
$env:KC_BOOTSTRAP_ADMIN_PASSWORD = 'admin'
.\keycloak-26.8.3\bin\kc.bat start-dev
```

2. Build and start the backend services:

```powershell
cd keycloak-spring-angular\inventory-service
.\mvnw.cmd package -DskipTests
java -jar target\inventory-service-0.0.1-SNAPSHOT.jar

cd ..\order-service
.\mvnw.cmd package -DskipTests
java -jar target\order-service-0.0.1-SNAPSHOT.jar
```

3. Start the Angular dev server:

```powershell
cd keycloak-spring-angular\frontend
npm install
npm start
```

## Configuration files

- `keycloak\configure-app-clients.ps1` — creates/updates the Keycloak realm, client `ecom-client-ang`, roles and users.
- `inventory-service/src/main/resources/application.properties` — issuer `http://localhost:8080/realms/bdcc`.
- `order-service/src/main/resources/application.properties` — issuer and inventory URL.
- `frontend/src/app/app.config.ts` — Keycloak Angular initialization and HTTP interceptor for backend URLs.

## How to test

1. Open `http://localhost:4200`, click **Login**, choose `user2` / `1234`.
2. The Angular app loads, then you can open:
   - `/products` → products from inventory-service.
   - `/orders` → orders from order-service.
   - `/order-details/O-1001` → order details with product enrichment from inventory-service.
3. In the browser DevTools, requests to `http://localhost:8087/api/products` and `http://localhost:8088/api/orders` should contain an `Authorization: Bearer <access_token>` header.
4. Without a token, both services return `401 Unauthorized`.
5. Because both users have the `admin` role, the admin-only inventory endpoint is also accessible.

## Screenshots

| Page | Screenshot |
|---|---|
| Home | ![Home](screenshots/home.jpg) |
| Products | ![Products](screenshots/products.jpg) |
| Orders | ![Orders](screenshots/orders.jpg) |
| Order details | ![Order details](screenshots/order-details.jpg) |
| Keycloak login | ![Keycloak login](screenshots/keycloak-login.jpg) |

## Project structure

```
keycloak-spring-angular/
├── inventory-service/
├── order-service/
├── frontend/
├── keycloak/
└── screenshots/
```

## Notes

- The backend services are secured as OAuth2 resource servers. They validate the Keycloak access token and map `realm_access.roles` to Spring authorities.
- The order-service calls inventory-service through Feign and forwards the user’s access token.
- The Angular app uses the official Keycloak Angular adapter (`keycloak-angular` + `keycloak-js`) and automatically attaches the access token to backend HTTP calls.
