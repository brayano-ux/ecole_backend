export interface Inscription {
  id: number;
  eleveId: number;
  eleveNomComplet: string;
  classeId: number;
  classeNom: string;
  anneeScolaire: string;
  dateInscription: string;
  redoublant: boolean;
}

export interface InscriptionRequest {
  eleveId: number;
  classeId: number;
  anneeScolaire?: string;
  dateInscription?: string;
  redoublant: boolean;
}

export interface InscriptionLotRequest {
  classeId: number;
  anneeScolaire: string;
  eleves: { eleveId: number; redoublant: boolean }[];
}
