export type Role = 'ADMIN' | 'DIRECTEUR' | 'SECRETAIRE' | 'ENSEIGNANT';

export const ROLES: { value: Role; label: string }[] = [
  { value: 'ADMIN', label: 'Administrateur' },
  { value: 'DIRECTEUR', label: 'Directeur' },
  { value: 'SECRETAIRE', label: 'Secrétaire' },
  { value: 'ENSEIGNANT', label: 'Enseignant' }
];

export interface User {
  id: number;
  nom: string;
  email?: string;
  role: Role;
  /** Fiche enseignant reliée (comptes ENSEIGNANT) */
  enseignantId?: number | null;
  enseignantNom?: string | null;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export interface CompteCreation {
  nom: string;
  email: string;
  role: Role;
  enseignantId?: number | null;
  motDePasse: string;
}

export interface CompteModification {
  nom: string;
  email: string;
  role: Role;
  enseignantId?: number | null;
}
