export interface LigneMatiere {
  matiere: string;
  note: number;
  coefficient: number;
  total: number;
  moyenneClasseMatiere: number;
  appreciation: string;
  enseignant: string;
}

export interface Bulletin {
  eleveId: number;
  eleveNomComplet: string;
  matricule: string;
  sexe: string;
  dateNaissance: string;
  lieuNaissance: string;
  classeNom: string;
  effectifClasse: number;
  redoublant: boolean;
  professeurPrincipal: string;
  trimestre: string;
  anneeScolaire: string;
  matieres: LigneMatiere[];
  totalPoints: number;
  totalCoefficients: number;
  moyenneGenerale: number;
  rang: number;
  moyennePlusForte: number;
  moyennePlusFaible: number;
  moyenneClasse: number;
}

export interface CompletBulletinRequest {
  eleveId: number;
  trimestre: string;
  anneeScolaire: string;
  /** null : reprendre les heures relevées dans le module Absences */
  absencesJustifiees: number | null;
  absencesNonJustifiees: number | null;
  retards: number;
  discipline: string;
  appreciationGenerale: string;
  decision: string;
}

export interface BulletinInfos {
  bulletinId: number | null;
  eleveId: number;
  trimestre: string;
  anneeScolaire: string;
  absencesJustifiees: number;
  absencesNonJustifiees: number;
  retards: number;
  discipline: string;
  appreciationGenerale: string;
  decision: string;
  heuresJustifieesRelevees: number;
  heuresNonJustifieesRelevees: number;
  enregistre: boolean;
}

export interface LigneDecision {
  eleveId: number;
  eleveNomComplet: string;
  moyenneGenerale: number | null;
  rang: number | null;
  redoublant: boolean;
  decision: string | null;
}

export interface DecisionsRequest {
  classeId: number;
  trimestre: string;
  anneeScolaire: string;
  decisions: { eleveId: number; decision: string }[];
}

export const DECISIONS_FIN_ANNEE = [
  'ADMIS(E) EN CLASSE SUPÉRIEURE',
  'REDOUBLE',
  'EXCLU(E)'
];
