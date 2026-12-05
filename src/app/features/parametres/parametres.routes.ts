import { Routes } from '@angular/router';

export const PARAMETRES_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./pages/parametres/parametres').then(m => m.Parametres) }
];
