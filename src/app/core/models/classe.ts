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
