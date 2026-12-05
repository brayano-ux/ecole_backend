import { roleGuard } from './role-guard';

/** Pages accessibles à tout le personnel, enseignants compris (notes, absences). */
export const enseignantGuard = roleGuard('ADMIN', 'DIRECTEUR', 'SECRETAIRE', 'ENSEIGNANT');
