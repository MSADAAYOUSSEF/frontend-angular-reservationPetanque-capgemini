import { Utilisateur } from './utilisateur.model';
import { Terrain } from './terrain.model';

export interface Reservation {
  id: number;
  utilisateurDto: Utilisateur;
  terrainDto: Terrain;
  reservation: number;
  date_debut: string;
  date_fin: string;
}

export interface CreateReservationRequest {
  terrainId: number;
  utilisateurId: number;
  reservation: number;
  dateDebut: string;
  dateFin: string;
}
