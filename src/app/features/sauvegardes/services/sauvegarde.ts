import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ListeSauvegardes, Sauvegarde } from '../../../core/models/sauvegarde';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class SauvegardeService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/sauvegardes`;

  liste(): Observable<ListeSauvegardes> {
    return this.http.get<ListeSauvegardes>(this.apiUrl);
  }

  sauvegarder(): Observable<Sauvegarde> {
    return this.http.post<Sauvegarde>(this.apiUrl, {});
  }

  restaurer(nom: string): Observable<{ sauvegardeAvant: string }> {
    return this.http.post<{ sauvegardeAvant: string }>(`${this.apiUrl}/${encodeURIComponent(nom)}/restaurer`, {});
  }

  importer(fichier: File): Observable<{ sauvegardeAvant: string }> {
    return this.http.post<{ sauvegardeAvant: string }>(`${this.apiUrl}/importer`, fichier,
      { headers: { 'Content-Type': 'application/octet-stream' } });
  }

  telecharger(nom: string): Observable<Blob> {
    return this.http.get(`${this.apiUrl}/${encodeURIComponent(nom)}`, { responseType: 'blob' });
  }
}
