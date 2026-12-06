export interface Sauvegarde {
  nom: string;
  taille: number;
  date: string;
}

export interface ListeSauvegardes {
  dossier: string;
  sauvegardes: Sauvegarde[];
  /** Version installable : restauration et import possibles depuis l'application */
  restaurationPossible: boolean;
}
