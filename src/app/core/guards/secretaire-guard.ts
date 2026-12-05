import { roleGuard } from './role-guard';

/** Scolarité et finances : tout sauf les enseignants. */
export const secretaireGuard = roleGuard('ADMIN', 'DIRECTEUR', 'SECRETAIRE');
