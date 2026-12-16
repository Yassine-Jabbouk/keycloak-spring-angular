import { Component } from '@angular/core';
import Keycloak from 'keycloak-js';

@Component({
  selector: 'app-home',
  template: `
    <h1>Keycloak + Spring Boot + Angular</h1>
    <p>Login with Keycloak, then browse the secured backend services.</p>
    <button (click)="login()">Login</button>
    <button (click)="logout()">Logout</button>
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
