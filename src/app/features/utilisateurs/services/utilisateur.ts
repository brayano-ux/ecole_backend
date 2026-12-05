import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User, CompteCreation, CompteModification } from '../../../core/models/user';
import { environment } from '../../../../environments/environment';

/** Comptes utilisateurs (réservé aux administrateurs). */
@Injectable({ providedIn: 'root' })
export class Utilisateur {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/comptes`;

  getAll(): Observable<User[]> {
    return this.http.get<User[]>(this.apiUrl);
  }

  create(compte: CompteCreation): Observable<User> {
    return this.http.post<User>(this.apiUrl, compte);
  }

  update(id: number, compte: CompteModification): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/${id}`, compte);
  }

  reinitialiserMotDePasse(id: number, motDePasse: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}/mot-de-passe`, { motDePasse });
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
