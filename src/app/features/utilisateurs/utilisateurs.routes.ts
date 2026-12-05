import { Routes } from '@angular/router';

export const UTILISATEURS_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./pages/liste-utilisateurs/liste-utilisateurs').then(m => m.ListeUtilisateurs) }
];
