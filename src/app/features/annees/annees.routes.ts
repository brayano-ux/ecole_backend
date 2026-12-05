import { Routes } from '@angular/router';

export const ANNEES_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./pages/liste-annees/liste-annees').then(m => m.ListeAnnees) }
];
