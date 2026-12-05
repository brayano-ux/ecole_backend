// core/services/token.ts
import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { User, Role } from '../models/user';

@Injectable({ providedIn: 'root' })
export class TokenService {
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);

  setSession(token: string, user: User) {
    if (!this.isBrowser) return;
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  }

  getToken(): string | null {
    if (!this.isBrowser) return null;
    return localStorage.getItem('token');
  }

  getUser(): User | null {
    if (!this.isBrowser) return null;
    const raw = localStorage.getItem('user');
    try {
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  updateUser(user: User) {
    if (!this.isBrowser) return;
    localStorage.setItem('user', JSON.stringify(user));
  }

  clear() {
    if (!this.isBrowser) return;
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }

  /** Vrai si un jeton existe et n'est pas expiré (lecture du champ exp du JWT). */
  isLoggedIn(): boolean {
    const token = this.getToken();
    if (!token) return false;
    const exp = this.expiration(token);
    if (exp !== null && exp * 1000 <= Date.now()) {
      this.clear();
      return false;
    }
    return true;
  }

  role(): Role | null {
    return this.getUser()?.role ?? null;
  }

  hasRole(...roles: Role[]): boolean {
    const r = this.role();
    return !!r && roles.includes(r);
  }

  private expiration(token: string): number | null {
    try {
      const payload = token.split('.')[1];
      const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'));
      const exp = JSON.parse(json).exp;
      return typeof exp === 'number' ? exp : null;
    } catch {
      return null;
    }
  }
}
