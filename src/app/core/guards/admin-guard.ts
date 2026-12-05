import { roleGuard } from './role-guard';

/** Comptes et sauvegardes. */
export const adminGuard = roleGuard('ADMIN');
