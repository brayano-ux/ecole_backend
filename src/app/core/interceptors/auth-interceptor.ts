import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { TokenService } from '../services/token';

/**
 * Ajoute le jeton à chaque requête. Sur un 401 (session expirée ou compte supprimé),
 * vide la session et renvoie à la page de connexion.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const tokenService = inject(TokenService);
  const router = inject(Router);
  const token = tokenService.getToken();

  if (token) {
    req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }

  return next(req).pipe(
    catchError((err: unknown) => {
      const estConnexion = req.url.endsWith('/auth/login');
      if (err instanceof HttpErrorResponse && err.status === 401 && !estConnexion) {
        tokenService.clear();
        router.navigate(['/login'], { queryParams: { expire: 1 } });
      }
      return throwError(() => err);
    })
  );
};
