import {
  CanActivateFn,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
} from '@angular/router';
import { createAuthGuard, type AuthGuardData } from 'keycloak-angular';

/**
 * Route guard built with keycloak-angular's createAuthGuard.
 * Unauthenticated users are redirected to the Keycloak login page;
 * authenticated users need the roles listed in route data.role.
 */
export const requireUser = createAuthGuard<CanActivateFn>(async (
  route: ActivatedRouteSnapshot,
  _state: RouterStateSnapshot,
  authData: AuthGuardData
) => {
  if (!authData.authenticated) {
    await authData.keycloak.login({ redirectUri: window.location.origin + '/' });
    return false;
  }

  const requiredRoles = route.data['role'] as string[] | undefined;
  if (!requiredRoles || requiredRoles.length === 0) {
    return true;
  }
  return requiredRoles.every((role) => authData.grantedRoles.realmRoles.includes(role));
});
