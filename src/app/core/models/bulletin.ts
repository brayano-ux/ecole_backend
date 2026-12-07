export type Groupe = 'LITTERAIRE' | 'SCIENTIFIQUE' | 'PROFESSIONNEL' | 'COMPLEMENTAIRE';

/** Modèle du PDF : enseignement général ou technique */
export type ModeleBulletin = 'GENERAL' | 'TECHNIQUE';

export const MODELES_BULLETIN: { valeur: ModeleBulletin; libelle: string }[] = [
  { valeur: 'GENERAL', libelle: 'Enseignement général' },
  { valeur: 'TECHNIQUE', libelle: 'Enseignement technique' }
];

export interface LigneMatiere {
  matiere: string;
  groupe: Groupe;
  enseignant: string;
  competence: string | null;
  /** Valeur de chaque colonne de la période (séquence ou trimestre), null si non saisie */
  notesSequences: (number | null)[];
  /** Moyenne de la matière sur la période ; null si l'élève n'a pas de note (voir appreciation : « Absent ») */
  note: number | null;
  coefficient: number;
  total: number | null;
  rang: number | null;
  moyenneMin: number;
  moyenneMax: number;
  moyenneClasseMatiere: number;
  cote: string;
  observation: string;
  appreciation: string;
}

export interface SousTotal {
  groupe: Groupe;
  libelle: string;
  totalCoefficients: number;
  totalPoints: number;
  moyenne: number;
  rang: number;
  moyenneClasse: number | null;
  moyenneMin: number | null;
  moyenneMax: number | null;
}

export interface Merites {
  tableauHonneur: boolean;
  encouragements: boolean;
  felicitations: boolean;
  avertissementTravail: boolean;
  blameTravail: boolean;
}

export interface Rappel {
  libelle: string;
  moyenne: number | null;
  rang: number | null;
}

export interface Bulletin {
  eleveId: number;
  eleveNomComplet: string;
  matricule: string;
  sexe: string;
  dateNaissance: string;
  lieuNaissance: string;
  nomParent: string;
  telephoneParent: string;
  classeNom: string;
  effectifClasse: number;
  redoublant: boolean;
  professeurPrincipal: string;
  /** « Séquence N », « Trimestre N » ou « Annuel » */
  trimestre: string;
  titre: string;
  anneeScolaire: string;
  /** En-têtes des colonnes de notes (« Séq. 1 », « Trim. 2 »...) */
  colonnes: string[];
  sequences: string[];
  matieres: LigneMatiere[];
  groupes: SousTotal[];
  totalPoints: number;
  totalCoefficients: number;
  moyenneGenerale: number;
  rang: number | null;
  moyennePlusForte: number;
  moyennePlusFaible: number;
  moyenneClasse: number;
  tauxReussite: number;
  appreciationMoyenne: string;
  cote: string;
  observation: string;
  merites: Merites;
  rappels: Rappel[];
  nombreAdmis: number;
  groupesTechniques: SousTotal[];
  rappelsTrimestres: Rappel[];
  /** Photo de l'élève (data URL) */
  photo: string | null;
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
  exclusionJours: number;
  consignesHeures: number;
  avertissementConduite: boolean;
  blameConduite: boolean;
  exclusionDefinitive: boolean;
  modele?: ModeleBulletin;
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
  exclusionJours: number;
  consignesHeures: number;
  avertissementConduite: boolean;
  blameConduite: boolean;
  exclusionDefinitive: boolean;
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
