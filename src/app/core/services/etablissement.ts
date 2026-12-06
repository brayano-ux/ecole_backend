import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Etablissement } from '../models/etablissement';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class EtablissementService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/etablissement`;

  lire(): Observable<Etablissement> {
    return this.http.get<Etablissement>(this.apiUrl);
  }

  modifier(e: Etablissement): Observable<Etablissement> {
    return this.http.put<Etablissement>(this.apiUrl, e);
  }

  /** image : data URL, ou chaîne vide pour revenir à l'image par défaut */
  image(type: 'logo' | 'cachet', image: string): Observable<Etablissement> {
    return this.http.put<Etablissement>(`${this.apiUrl}/${type}`, { image });
  }
}
