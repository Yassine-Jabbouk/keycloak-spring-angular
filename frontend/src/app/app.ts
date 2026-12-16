import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import Keycloak from 'keycloak-js';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  template: `
    <nav>
      <span>Keycloak demo</span>
      @if (isAuthenticated()) {
        <span>Logged in as {{ username }}</span>
        <button (click)="logout()">Logout</button>
      } @else {
        <button (click)="login()">Login</button>
      }
    </nav>
    <router-outlet></router-outlet>
  `,
})
export class App {
  username = '';

  constructor(private keycloak: Keycloak) {}

  isAuthenticated(): boolean {
    return this.keycloak.authenticated;
  }

  login(): void {
    this.keycloak.login({ redirectUri: window.location.origin + '/' });
  }

  logout(): void {
    this.keycloak.logout();
  }
}
