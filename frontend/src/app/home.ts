import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import Keycloak from 'keycloak-js';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  template: `
    <div class="p-5 mb-4 rounded-3 text-white hero shadow-sm">
      <div class="d-flex align-items-center gap-3 mb-3">
        <i class="bi bi-shield-lock-fill display-4"></i>
        <h1 class="display-5 fw-bold mb-0">Keycloak E-commerce Demo</h1>
      </div>
      <p class="lead mb-4 opacity-75">
        Spring Boot microservices secured with OAuth2 / OpenID Connect, consumed by an
        Angular frontend using the Keycloak adapter.
      </p>
      <div class="d-flex gap-2 flex-wrap">
        <button class="btn btn-light btn-lg fw-semibold" (click)="login()">
          <i class="bi bi-box-arrow-in-right"></i> Login
        </button>
        <button class="btn btn-outline-light btn-lg" (click)="logout()">
          <i class="bi bi-box-arrow-right"></i> Logout
        </button>
      </div>
    </div>

    <div class="row g-4">
      <div class="col-md-6">
        <div class="card h-100 shadow-sm border-0">
          <div class="card-body p-4">
            <div class="d-flex align-items-center gap-3 mb-3">
              <span class="icon-chip bg-primary-subtle text-primary">
                <i class="bi bi-box-seam fs-4"></i>
              </span>
              <h5 class="card-title mb-0">Products</h5>
            </div>
            <p class="card-text text-muted">
              inventory-service &middot;
              <code>http://localhost:8087</code>
            </p>
            <a class="btn btn-outline-primary stretched-link" routerLink="/products">
              Open products <i class="bi bi-arrow-right"></i>
            </a>
          </div>
        </div>
      </div>
      <div class="col-md-6">
        <div class="card h-100 shadow-sm border-0">
          <div class="card-body p-4">
            <div class="d-flex align-items-center gap-3 mb-3">
              <span class="icon-chip bg-success-subtle text-success">
                <i class="bi bi-cart3 fs-4"></i>
              </span>
              <h5 class="card-title mb-0">Orders</h5>
            </div>
            <p class="card-text text-muted">
              order-service &middot;
              <code>http://localhost:8088</code>
            </p>
            <a class="btn btn-outline-success stretched-link" routerLink="/orders">
              Open orders <i class="bi bi-arrow-right"></i>
            </a>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class Home {
  constructor(private keycloak: Keycloak) {}

  login() {
    this.keycloak.login({ redirectUri: window.location.origin + '/' });
  }

  logout() {
    this.keycloak.logout();
  }
}
