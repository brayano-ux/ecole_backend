import { AffectationMatiere } from './affectation';

export interface Matiere {
  id: number;
  nom: string;
  /** Coefficient de secours, utilisé seulement si la classe n'a pas de coefficient propre */
  coefficient: number;
  /** Coefficient (et enseignant) de la matière dans chaque classe où elle est enseignée */
  classes?: AffectationMatiere[];
  /** Groupe sur le bulletin */
  groupe?: GroupeMatiere;
}

export type GroupeMatiere =
  'GENERAL' | 'TECHNIQUE' | 'SCIENTIFIQUE' | 'PROFESSIONNEL' | 'COMPLEMENTAIRE' | 'DIVERS' | 'LITTERAIRE';

/** Choix proposés à l'enregistrement d'une matière (obligatoire), dans l'ordre du bulletin. */
export const GROUPES_MATIERE: { valeur: GroupeMatiere; libelle: string }[] = [
  { valeur: 'GENERAL', libelle: 'Enseignement général' },
  { valeur: 'LITTERAIRE', libelle: 'Matières littéraires' },
  { valeur: 'SCIENTIFIQUE', libelle: 'Matières scientifiques' },
  { valeur: 'TECHNIQUE', libelle: 'Enseignement technique' },
  { valeur: 'PROFESSIONNEL', libelle: 'Enseignement professionnel' },
  { valeur: 'COMPLEMENTAIRE', libelle: 'Matières complémentaires' },
  { valeur: 'DIVERS', libelle: 'Divers' }
];

export interface ClasseCoefficient {
  classeId: number;
  coefficient: number;
  enseignantId?: number | null;
  /** Compétence évaluée, imprimée sous la matière sur le bulletin */
  competence?: string | null;
}

export interface MatiereRequest {
  nom: string;
  coefficient?: number;
  /** Création : obligatoire. Modification : la liste complète des classes de la matière. */
  classes?: ClasseCoefficient[];
  groupe?: GroupeMatiere;
}
