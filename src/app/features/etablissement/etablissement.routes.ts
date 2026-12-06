import { Routes } from '@angular/router';

export const ETABLISSEMENT_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./pages/infos-etablissement/infos-etablissement').then(m => m.InfosEtablissement) }
];
