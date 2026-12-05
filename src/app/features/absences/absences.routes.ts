import { Routes } from '@angular/router';

export const ABSENCES_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./pages/absences/absences').then(m => m.Absences) }
];
