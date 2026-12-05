import { Routes } from '@angular/router';

// features/matieres/matieres.routes.ts
// features/matieres/matieres.routes.ts
export const MATIERES_ROUTES: Routes = [
  { path: '', loadComponent: () => import('./pages/liste-matieres/liste-matieres').then(m => m.ListeMatieres) },
  // La création se fait sur la liste (nom + coefficient par classe)
  { path: 'nouvelle-matiere', redirectTo: '', pathMatch: 'full' },
  { path: 'affecter', loadComponent: () => import('./pages/affecter-matiere/affecter-matiere').then(m => m.AffecterMatiere) }
];
