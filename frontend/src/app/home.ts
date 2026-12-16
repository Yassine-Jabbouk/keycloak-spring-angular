import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import Keycloak from 'keycloak-js';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  template: `
    <div class="p-5 mb-4 bg-body-tertiary rounded-3">
      <h1 class="display-6 fw-bold">ECOM Application</h1>
      <p class="lead">
        Keycloak secured e-commerce demo: Spring Boot microservices + Angular frontend.
      </p>
      <hr />
      <p class="mb-4">Login with Keycloak, then browse the secured Products and Orders pages.</p>
      <div class="d-flex gap-2 flex-wrap">
        <button class="btn btn-primary" (click)="login()">Login</button>
        <button class="btn btn-outline-secondary" (click)="logout()">Logout</button>
        <a class="btn btn-outline-primary" routerLink="/products">Products</a>
        <a class="btn btn-outline-primary" routerLink="/orders">Orders</a>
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
