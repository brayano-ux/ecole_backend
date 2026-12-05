import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, shareReplay } from 'rxjs';
import { AnneeScolaire, AnneeScolaireRequest } from '../models/annee-scolaire';
import { environment } from '../../../environments/environment';

/** Années scolaires. liste() et courante() sont mises en cache ; recharger() après une modification. */
@Injectable({ providedIn: 'root' })
export class AnneeService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/annees`;
  private liste$?: Observable<AnneeScolaire[]>;
  private courante$?: Observable<AnneeScolaire>;

  liste(): Observable<AnneeScolaire[]> {
    return this.liste$ ??= this.http.get<AnneeScolaire[]>(this.apiUrl).pipe(shareReplay(1));
  }

  courante(): Observable<AnneeScolaire> {
    return this.courante$ ??= this.http.get<AnneeScolaire>(`${this.apiUrl}/courante`).pipe(shareReplay(1));
  }

  recharger() {
    this.liste$ = undefined;
    this.courante$ = undefined;
  }

  create(annee: AnneeScolaireRequest): Observable<AnneeScolaire> {
    return this.http.post<AnneeScolaire>(this.apiUrl, annee);
  }

  update(id: number, annee: AnneeScolaireRequest): Observable<AnneeScolaire> {
    return this.http.put<AnneeScolaire>(`${this.apiUrl}/${id}`, annee);
  }

  activer(id: number): Observable<AnneeScolaire> {
    return this.http.put<AnneeScolaire>(`${this.apiUrl}/${id}/activer`, {});
  }

  passage(): Observable<AnneeScolaire> {
    return this.http.post<AnneeScolaire>(`${this.apiUrl}/passage`, {});
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
