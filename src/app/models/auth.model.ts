export interface LoginRequest {
  mail: string;
  password: string;
}

export interface RegisterRequest {
  nom: string;
  prenom: string;
  mail: string;
  password: string;
}

export interface JwtResponse {
  token: string;
}
