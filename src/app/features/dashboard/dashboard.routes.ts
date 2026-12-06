import { Routes } from '@angular/router';
import { DashboardComponent } from './pages/dashboard/dashboard';
import { adminGuard } from '../../core/guards/admin-guard';
import { directeurGuard } from '../../core/guards/directeur-guard';
import { secretaireGuard } from '../../core/guards/secretaire-guard';

export const DASHBOARD_ROUTES: Routes = [
  { path: '', component: DashboardComponent },

  // Scolarité : consultation pour tous, modifications refusées côté serveur pour les enseignants
  { path: 'eleves', loadChildren: () => import('../eleves/eleves.routes').then(m => m.ELEVES_ROUTES) },
  { path: 'inscriptions', loadChildren: () => import('../inscriptions/inscriptions.routes').then(m => m.INSCRIPTIONS_ROUTES) },
  { path: 'classes', loadChildren: () => import('../classes/classes.routes').then(m => m.CLASSES_ROUTES) },
  { path: 'enseignants', loadChildren: () => import('../enseignants/enseignants.routes').then(m => m.ENSEIGNANTS_ROUTES) },
  { path: 'matieres', loadChildren: () => import('../matieres/matieres.routes').then(m => m.MATIERES_ROUTES) },
  { path: 'notes', loadChildren: () => import('../notes/notes.routes').then(m => m.NOTES_ROUTES) },
  { path: 'absences', loadChildren: () => import('../absences/absences.routes').then(m => m.ABSENCES_ROUTES) },
  { path: 'bulletins', loadChildren: () => import('../bulletins/bulletins.routes').then(m => m.BULLETINS_ROUTES) },

  // Finances : jamais pour les enseignants
  { path: 'paiements', canActivate: [secretaireGuard], loadChildren: () => import('../paiements/paiements.routes').then(m => m.PAIEMENTS_ROUTES) },
  { path: 'frais', canActivate: [secretaireGuard], loadChildren: () => import('../frais/frais.routes').then(m => m.FRAIS_ROUTES) },
  { path: 'depenses', canActivate: [secretaireGuard], loadChildren: () => import('../depenses/depenses.routes').then(m => m.DEPENSES_ROUTES) },
  { path: 'recettes', canActivate: [secretaireGuard], loadChildren: () => import('../recettes/recettes.routes').then(m => m.RECETTES_ROUTES) },

  // Direction
  { path: 'annees', canActivate: [directeurGuard], loadChildren: () => import('../annees/annees.routes').then(m => m.ANNEES_ROUTES) },
  { path: 'etablissement', canActivate: [directeurGuard], loadChildren: () => import('../etablissement/etablissement.routes').then(m => m.ETABLISSEMENT_ROUTES) },

  // Administration
  { path: 'comptes', canActivate: [adminGuard], loadChildren: () => import('../utilisateurs/utilisateurs.routes').then(m => m.UTILISATEURS_ROUTES) },
  { path: 'sauvegardes', canActivate: [adminGuard], loadChildren: () => import('../sauvegardes/sauvegardes.routes').then(m => m.SAUVEGARDES_ROUTES) },

  // Compte personnel
  { path: 'profil', loadChildren: () => import('../parametres/parametres.routes').then(m => m.PARAMETRES_ROUTES) },

  { path: '**', redirectTo: '' }
];
