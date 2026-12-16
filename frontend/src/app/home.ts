import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import Keycloak from 'keycloak-js';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  template: `
    <div class="p-5 mb-4 bg-light rounded-3 border">
      <h1 class="display-5 fw-bold">Keycloak E-commerce Demo</h1>
      <p class="lead">
        Spring Boot microservices secured with OAuth2 / OpenID Connect, consumed by an
        Angular frontend using the Keycloak adapter.
      </p>
      <hr class="my-4" />
      <div class="d-flex gap-2">
        <button class="btn btn-primary btn-lg" (click)="login()">
          <i class="bi bi-box-arrow-in-right"></i> Login
        </button>
        <button class="btn btn-outline-secondary btn-lg" (click)="logout()">
          <i class="bi bi-box-arrow-right"></i> Logout
        </button>
      </div>
    </div>

    <div class="row g-3">
      <div class="col-md-6">
        <div class="card h-100">
          <div class="card-body">
            <h5 class="card-title"><i class="bi bi-box-seam"></i> Products</h5>
            <p class="card-text text-muted">inventory-service &middot; http://localhost:8087</p>
            <a class="btn btn-outline-primary" routerLink="/products">Open products</a>
          </div>
        </div>
      </div>
      <div class="col-md-6">
        <div class="card h-100">
          <div class="card-body">
            <h5 class="card-title"><i class="bi bi-cart3"></i> Orders</h5>
            <p class="card-text text-muted">order-service &middot; http://localhost:8088</p>
            <a class="btn btn-outline-primary" routerLink="/orders">Open orders</a>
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
