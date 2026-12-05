import { AffectationMatiere } from './affectation';

export interface Matiere {
  id: number;
  nom: string;
  /** Coefficient de secours, utilisé seulement si la classe n'a pas de coefficient propre */
  coefficient: number;
  /** Coefficient (et enseignant) de la matière dans chaque classe où elle est enseignée */
  classes?: AffectationMatiere[];
}

export interface ClasseCoefficient {
  classeId: number;
  coefficient: number;
  enseignantId?: number | null;
}

export interface MatiereRequest {
  nom: string;
  coefficient?: number;
  /** Création : obligatoire. Modification : la liste complète des classes de la matière. */
  classes?: ClasseCoefficient[];
}
