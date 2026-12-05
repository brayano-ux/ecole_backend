import { roleGuard } from './role-guard';

/** Gestion des années scolaires et décisions de fin d'année. */
export const directeurGuard = roleGuard('ADMIN', 'DIRECTEUR');
