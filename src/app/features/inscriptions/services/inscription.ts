import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Inscription, InscriptionLotRequest, InscriptionRequest } from '../../../core/models/inscription';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class InscriptionService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/inscriptions`;

  getAll(anneeScolaire?: string): Observable<Inscription[]> {
    const params: Record<string, string> = anneeScolaire ? { anneeScolaire } : {};
    return this.http.get<Inscription[]>(this.apiUrl, { params });
  }
  update(id: number, inscription: InscriptionRequest): Observable<Inscription> {
    return this.http.put<Inscription>(`${this.apiUrl}/${id}`, inscription);
  }
  inscrireLot(lot: InscriptionLotRequest): Observable<Inscription[]> {
    return this.http.post<Inscription[]>(`${this.apiUrl}/lot`, lot);
  }

  create(inscription: InscriptionRequest): Observable<Inscription> {
    return this.http.post<Inscription>(this.apiUrl, inscription);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
