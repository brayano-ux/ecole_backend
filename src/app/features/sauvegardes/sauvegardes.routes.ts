import { Routes } from '@angular/router';

export const SAUVEGARDES_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./pages/sauvegardes/sauvegardes').then(m => m.Sauvegardes) }
];
