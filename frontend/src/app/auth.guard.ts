import {
  CanActivateFn,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
} from '@angular/router';
import { createAuthGuard, type AuthGuardData } from 'keycloak-angular';

/**
 * Route guard built with keycloak-angular's createAuthGuard.
 * Unauthenticated users are redirected to Keycloak login.
 */
export const requireUser = createAuthGuard<CanActivateFn>(async (
  route: ActivatedRouteSnapshot,
  _state: RouterStateSnapshot,
  authData: AuthGuardData
) => {
  if (!authData.authenticated) {
    const keycloak = authData.keycloak;
    if (keycloak) {
      await keycloak.login({ redirectUri: window.location.origin + '/' });
    }
    return false;
  }

  const requiredRoles = route.data['role'] as string[] | undefined;
  if (!requiredRoles || requiredRoles.length === 0) {
    return true;
  }
  return requiredRoles.every((role) => authData.grantedRoles.realmRoles.includes(role));
});
