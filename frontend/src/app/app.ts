import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import Keycloak from 'keycloak-js';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark bg-dark shadow-sm sticky-top">
      <div class="container">
        <a class="navbar-brand fw-bold d-flex align-items-center gap-2" href="/">
          <i class="bi bi-shield-lock-fill fs-4"></i> ECOM APP
        </a>
        <ul class="navbar-nav me-auto">
          <li class="nav-item">
            <a class="nav-link" routerLink="/products" routerLinkActive="active">
              <i class="bi bi-box-seam"></i> Products
            </a>
          </li>
          <li class="nav-item">
            <a class="nav-link" routerLink="/orders" routerLinkActive="active">
              <i class="bi bi-cart3"></i> Orders
            </a>
          </li>
        </ul>
        <div class="d-flex align-items-center gap-2">
          @if (isAuthenticated()) {
            <span class="text-white-50 small d-none d-md-inline">
              <i class="bi bi-person-circle"></i> {{ username }}
            </span>
            @if (isAdmin()) {
              <span class="badge rounded-pill text-bg-warning">ADMIN</span>
            } @else {
              <span class="badge rounded-pill text-bg-info">USER</span>
            }
            <button class="btn btn-outline-light btn-sm" (click)="logout()">
              <i class="bi bi-box-arrow-right"></i> Logout
            </button>
          } @else {
            <button class="btn btn-outline-light btn-sm" (click)="login()">
              <i class="bi bi-box-arrow-in-right"></i> Login
            </button>
          }
        </div>
      </div>
    </nav>

    <main class="container py-4">
      <router-outlet></router-outlet>
    </main>

    <footer class="border-top mt-5 py-4 text-center text-muted small bg-white">
      Keycloak 26 · Spring Boot 3 · Angular 21 &mdash; OAuth2 / OpenID Connect demo
    </footer>
  `,
})
export class App {
  username = '';

  constructor(private keycloak: Keycloak) {
    const parsed = this.keycloak.tokenParsed as Record<string, unknown> | undefined;
    this.username = (parsed?.['preferred_username'] as string) ?? '';
  }

  isAuthenticated(): boolean {
    return this.keycloak.authenticated ?? false;
  }

  isAdmin(): boolean {
    return this.keycloak.hasRealmRole('admin');
  }

  login(): void {
    this.keycloak.login({ redirectUri: window.location.origin + '/' });
  }

  logout(): void {
    this.keycloak.logout();
  }
}
