import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { LoginResponse, User } from '../../../core/models/user';
import { TokenService } from '../../../core/services/token';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class Auth {
  private http = inject(HttpClient);
  private router = inject(Router);
  private tokenService = inject(TokenService);
  private apiUrl = `${environment.apiUrl}/auth`;

  login(email: string, motDePasse: string, retour?: string | null): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, { email, motDePasse }).pipe(
      tap(response => {
        this.tokenService.setSession(response.token, response.user);
        const cible = retour && retour.startsWith('/dashboard') ? retour : '/dashboard';
        this.router.navigateByUrl(cible);
      })
    );
  }

  moi(): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/me`).pipe(
      tap(user => this.tokenService.updateUser(user))
    );
  }

  changerMotDePasse(ancienMotDePasse: string, nouveauMotDePasse: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/mot-de-passe`, { ancienMotDePasse, nouveauMotDePasse });
  }

  logout() {
    this.tokenService.clear();
    this.router.navigate(['/login']);
  }
}
