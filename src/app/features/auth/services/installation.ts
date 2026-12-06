import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LoginResponse } from '../../../core/models/user';
import { environment } from '../../../../environments/environment';

export interface EtatInstallation {
  /** Aucun compte n'existe encore : afficher l'écran de premier lancement */
  aInstaller: boolean;
  /** Version installable (un poste, une base) */
  modeBureau: boolean;
}

export interface InstallationRequest {
  nomEtablissement: string;
  nomEtablissementEn: string;
  ville: string;
  telephone: string;
  nom: string;
  email: string;
  motDePasse: string;
}

@Injectable({ providedIn: 'root' })
export class InstallationService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/installation`;

  etat(): Observable<EtatInstallation> {
    return this.http.get<EtatInstallation>(this.apiUrl);
  }

  installer(r: InstallationRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(this.apiUrl, r);
  }
}
