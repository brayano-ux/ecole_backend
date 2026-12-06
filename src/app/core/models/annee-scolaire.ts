export interface AnneeScolaire {
  id: number;
  libelle: string;
  dateDebut: string;
  finTrimestre1: string;
  finTrimestre2: string;
  dateFin: string;
  courante: boolean;
}

export type AnneeScolaireRequest = Omit<AnneeScolaire, 'id' | 'courante'>;

export const TRIMESTRES = ['Trimestre 1', 'Trimestre 2', 'Trimestre 3'];

/** Séquences de chaque trimestre (un trimestre = deux séquences). */
export const SEQUENCES_PAR_TRIMESTRE: Record<string, string[]> = {
  'Trimestre 1': ['Séquence 1', 'Séquence 2'],
  'Trimestre 2': ['Séquence 3', 'Séquence 4'],
  'Trimestre 3': ['Séquence 5', 'Séquence 6']
};
