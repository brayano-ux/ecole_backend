export interface AffectationMatiere {
  id: number;
  classeId: number;
  classeNom: string;
  matiereId: number;
  matiereNom: string;
  coefficient: number;
  enseignantId?: number | null;
  enseignantNom?: string | null;
  competence?: string | null;
}

export interface AffectationMatiereRequest {
  classeId: number;
  matiereId: number;
  coefficient: number;
  enseignantId?: number | null;
  competence?: string | null;
}
