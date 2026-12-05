export interface Frais {
  id: number;
  anneeScolaire: string;
  niveau: string;
  montant: number;
}

export interface FraisRequest {
  anneeScolaire: string;
  niveau: string;
  montant: number;
}

export type StatutPaiement = 'A_JOUR' | 'EN_RETARD' | 'SANS_TARIF';

export interface SituationEleve {
  eleveId: number;
  eleveNomComplet: string;
  classeNom: string;
  niveau: string;
  attendu: number | null;
  paye: number;
  reste: number | null;
  statut: StatutPaiement;
}
