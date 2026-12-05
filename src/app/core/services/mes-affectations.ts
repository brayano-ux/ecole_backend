import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, map, switchMap, shareReplay } from 'rxjs';
import { environment } from '../../../environments/environment';
import { TokenService } from './token';
import { User } from '../models/user';
import { AffectationMatiere } from '../models/affectation';
import { Classe } from '../models/classe';

/**
 * Pour un compte ENSEIGNANT : les classes et matières qui lui sont attribuées.
 * null = pas de restriction (direction, secrétariat, administration).
 * Le serveur applique la même règle ; ceci évite seulement de proposer des choix refusés.
 */
@Injectable({ providedIn: 'root' })
export class MesAffectations {
  private http = inject(HttpClient);
  private token = inject(TokenService);
  private cache?: Observable<AffectationMatiere[] | null>;
  private cacheUtilisateur?: number;

  restrictions(): Observable<AffectationMatiere[] | null> {
    const user = this.token.getUser();
    if (!this.cache || this.cacheUtilisateur !== user?.id) {
      this.cacheUtilisateur = user?.id;
      const source: Observable<AffectationMatiere[] | null> = this.token.role() !== 'ENSEIGNANT'
        ? of(null)
        : this.http.get<User>(`${environment.apiUrl}/auth/me`).pipe(
            switchMap(moi => moi.enseignantId
              ? this.http.get<AffectationMatiere[]>(`${environment.apiUrl}/enseignants/${moi.enseignantId}/affectations`)
              : of([] as AffectationMatiere[]))
          );
      this.cache = source.pipe(shareReplay(1));
    }
    return this.cache;
  }

  /** Garde uniquement les classes où l'enseignant intervient. */
  filtrerClasses(classes: Classe[]): Observable<Classe[]> {
    return this.restrictions().pipe(
      map(r => r === null ? classes : classes.filter(c => r.some(a => a.classeId === c.id)))
    );
  }
}
