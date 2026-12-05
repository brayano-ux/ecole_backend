import { Routes } from '@angular/router';

export const FRAIS_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./pages/frais/frais').then(m => m.FraisScolarite) }
];
