import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Frais, FraisRequest, SituationEleve } from '../../../core/models/frais';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class FraisService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/frais`;

  getAll(anneeScolaire: string): Observable<Frais[]> {
    return this.http.get<Frais[]>(this.apiUrl, { params: { anneeScolaire } });
  }

  enregistrer(frais: FraisRequest): Observable<Frais> {
    return this.http.put<Frais>(this.apiUrl, frais);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  situation(anneeScolaire: string): Observable<SituationEleve[]> {
    return this.http.get<SituationEleve[]>(`${this.apiUrl}/situation`, { params: { anneeScolaire } });
  }
}
