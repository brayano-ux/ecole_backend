import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Absence, AbsenceModification, AppelRequest, LigneAppel } from '../../../core/models/absence';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AbsenceService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/absences`;

  getAll(filtres: { anneeScolaire?: string; classeId?: number; eleveId?: number; du?: string; au?: string } = {}): Observable<Absence[]> {
    const params: Record<string, string> = {};
    for (const [k, v] of Object.entries(filtres)) {
      if (v !== undefined && v !== null && v !== '' && v !== 0) params[k] = String(v);
    }
    return this.http.get<Absence[]>(this.apiUrl, { params });
  }

  feuilleAppel(classeId: number, date: string): Observable<LigneAppel[]> {
    return this.http.get<LigneAppel[]>(`${this.apiUrl}/appel`, { params: { classeId: classeId.toString(), date } });
  }

  enregistrerAppel(appel: AppelRequest): Observable<Absence[]> {
    return this.http.post<Absence[]>(`${this.apiUrl}/appel`, appel);
  }

  update(id: number, absence: AbsenceModification): Observable<Absence> {
    return this.http.put<Absence>(`${this.apiUrl}/${id}`, absence);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
