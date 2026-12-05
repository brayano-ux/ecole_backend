export interface Absence {
  id: number;
  eleveId: number;
  eleveNomComplet: string;
  classeNom: string;
  date: string;
  heures: number;
  justifiee: boolean;
  motif: string | null;
  anneeScolaire: string;
}

export interface LigneAppel {
  eleveId: number;
  eleveNomComplet: string;
  absent: boolean;
  heures: number | null;
  justifiee: boolean | null;
  motif: string | null;
}

export interface AppelRequest {
  classeId: number;
  date: string;
  absents: { eleveId: number; heures: number; justifiee: boolean; motif: string }[];
}

export interface AbsenceModification {
  heures: number;
  justifiee: boolean;
  motif: string;
}
