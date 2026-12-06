/** Informations de l'établissement imprimées sur les bulletins. */
export interface Etablissement {
  nomFr: string;
  nomEn: string;
  delegationRegionaleFr: string;
  delegationRegionaleEn: string;
  delegationDepartementaleFr: string;
  delegationDepartementaleEn: string;
  ville: string;
  telephone: string;
  boitePostale: string;
  chefNom: string;
  chefTitre: string;
  /** Moyenne minimale pour le tableau d'honneur, les encouragements, les félicitations */
  seuilTableauHonneur: number;
  seuilEncouragement: number;
  seuilFelicitations: number;
  /** Moyenne en dessous de laquelle l'élève reçoit un avertissement / un blâme (travail) */
  seuilAvertissement: number;
  seuilBlame: number;
  /** Data URL, ou null pour l'image fournie avec l'application */
  logo: string | null;
  cachet: string | null;
}
