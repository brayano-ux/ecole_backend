import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Bulletin, BulletinInfos, CompletBulletinRequest, DecisionsRequest, LigneDecision } from '../../../core/models/bulletin';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class BulletinService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/bulletins`;

  getBulletin(eleveId: number, trimestre: string, anneeScolaire: string): Observable<Bulletin> {
    const params = { eleveId: eleveId.toString(), trimestre, anneeScolaire };
    return this.http.get<Bulletin>(this.apiUrl, { params });
  }
  genererPdfClasse(classeId: number, trimestre: string, anneeScolaire: string, modele = 'GENERAL'): Observable<Blob> {
    const params = { trimestre, anneeScolaire, modele };
    return this.http.get(`${this.apiUrl}/classe/${classeId}/pdf-lot`, { params, responseType: 'blob' });
  }
  genererPdf(request: CompletBulletinRequest): Observable<Blob> {
    return this.http.post(`${this.apiUrl}/generer-pdf`, request, { responseType: 'blob' });
  }
  getInfos(eleveId: number, trimestre: string, anneeScolaire: string): Observable<BulletinInfos> {
    return this.http.get<BulletinInfos>(`${this.apiUrl}/infos`, { params: { eleveId: eleveId.toString(), trimestre, anneeScolaire } });
  }
  enregistrerInfos(request: CompletBulletinRequest): Observable<BulletinInfos> {
    return this.http.put<BulletinInfos>(`${this.apiUrl}/infos`, request);
  }
  getDecisions(classeId: number, trimestre: string, anneeScolaire: string): Observable<LigneDecision[]> {
    return this.http.get<LigneDecision[]>(`${this.apiUrl}/decisions`, { params: { classeId: classeId.toString(), trimestre, anneeScolaire } });
  }
  enregistrerDecisions(request: DecisionsRequest): Observable<LigneDecision[]> {
    return this.http.put<LigneDecision[]>(`${this.apiUrl}/decisions`, request);
  }
}
