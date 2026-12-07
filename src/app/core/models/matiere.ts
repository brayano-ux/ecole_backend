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

export type GroupeMatiere = 'LITTERAIRE' | 'SCIENTIFIQUE' | 'PROFESSIONNEL' | 'COMPLEMENTAIRE';

export const GROUPES_MATIERE: { valeur: GroupeMatiere; libelle: string }[] = [
  { valeur: 'LITTERAIRE', libelle: 'Matières littéraires' },
  { valeur: 'SCIENTIFIQUE', libelle: 'Matières scientifiques' },
  { valeur: 'PROFESSIONNEL', libelle: 'Matières professionnelles (technique)' },
  { valeur: 'COMPLEMENTAIRE', libelle: 'Matières complémentaires' }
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
