import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { LoginResponse } from '../../../core/models/user';
import { environment } from '../../../../environments/environment';

export interface EtatInstallation {
  /** Aucun compte n'existe encore : afficher l'écran de premier lancement */
  aInstaller: boolean;
  /** Version installable (base intégrée) */
  modeBureau: boolean;
  /** Serveur de l'école partagé par plusieurs postes */
  modeServeur: boolean;
  /** La première configuration peut se faire depuis ce poste (sur un serveur : seulement depuis le PC serveur) */
  installationIci: boolean;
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
