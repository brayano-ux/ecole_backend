import { CanActivateFn, Router } from '@angular/router';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { TokenService } from '../services/token';
import { Role } from '../models/user';

/** Garde réutilisable : n'autorise que les rôles listés, sinon renvoie au tableau de bord. */
export function roleGuard(...roles: Role[]): CanActivateFn {
  return () => {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return true;
    const tokenService = inject(TokenService);
    const router = inject(Router);
    if (!tokenService.isLoggedIn()) return router.createUrlTree(['/login']);
    return tokenService.hasRole(...roles) ? true : router.createUrlTree(['/dashboard']);
  };
}
