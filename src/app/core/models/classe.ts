export interface Classe {
  id: number;
  nom: string;
  niveau: string;
  professeurPrincipalId?: number | null;
  professeurPrincipalNom?: string | null;
}

export interface ClasseRequest {
  nom: string;
  niveau: string;
  professeurPrincipalId?: number | null;
}

/** Niveaux du secondaire, dans l'ordre (le serveur corrige aussi les variantes « 6 eme », « 6e »...). */
export const NIVEAUX = ['6ème', '5ème', '4ème', '3ème', '2nde', '1ère', 'Tle'];
