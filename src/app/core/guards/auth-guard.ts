import { CanActivateFn, Router } from '@angular/router';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { TokenService } from '../services/token';

/** Bloque l'espace de gestion sans session valide (jeton présent et non expiré). */
export const authGuard: CanActivateFn = (route, state) => {
  if (!isPlatformBrowser(inject(PLATFORM_ID))) return true; // rendu serveur : le navigateur revérifie
  const tokenService = inject(TokenService);
  if (tokenService.isLoggedIn()) return true;
  return inject(Router).createUrlTree(['/login'], { queryParams: { retour: state.url } });
};
