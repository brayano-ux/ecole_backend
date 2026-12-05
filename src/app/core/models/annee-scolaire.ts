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
