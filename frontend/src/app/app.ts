import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import Keycloak from 'keycloak-js';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <nav class="navbar navbar-expand-lg bg-body-tertiary">
      <div class="container-fluid">
        <a class="navbar-brand" href="/">Navbar</a>
        <div class="collapse navbar-collapse show">
          <ul class="navbar-nav me-auto mb-2 mb-lg-0">
            <li class="nav-item">
              <a class="nav-link" href="/">Home</a>
            </li>
            <li class="nav-item">
              <a class="nav-link disabled" aria-disabled="true">Customers</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" href="/orders">Orders</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" href="/products">Products</a>
            </li>
            <li class="nav-item dropdown">
              <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                Dropdown
              </a>
              <ul class="dropdown-menu">
                <li><a class="dropdown-item" href="#">Action</a></li>
                <li><a class="dropdown-item" href="#">Another action</a></li>
              </ul>
            </li>
            <li class="nav-item">
              <a class="nav-link disabled" aria-disabled="true">Disabled</a>
            </li>
          </ul>
          <ul class="navbar-nav">
            <li class="nav-item dropdown">
              @if (isAuthenticated()) {
                <a class="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown" aria-expanded="false">
                  {{ username }}
                </a>
                <ul class="dropdown-menu dropdown-menu-end">
                  <li><a class="dropdown-item" (click)="logout()">Logout</a></li>
                </ul>
              } @else {
                <a class="nav-link" (click)="login()" style="cursor: pointer">Login</a>
              }
            </li>
          </ul>
        </div>
      </div>
    </nav>

    <div class="container-fluid py-3">
      <router-outlet></router-outlet>
    </div>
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

  login(): void {
    this.keycloak.login({ redirectUri: window.location.origin + '/' });
  }

  logout(): void {
    this.keycloak.logout();
  }
}
