export interface Coordonnees {
  latitude: string;
  longitude: string;
}

export interface Terrain {
  id?: number;
  quantite: number;
  nom: string;
  description?: string | null;
  coordonneesDto?: Coordonnees | null;
}

export interface UpdateTerrainRequest {
  nom: string;
  description?: string | null;
  coordonnees?: Coordonnees | null;
}
