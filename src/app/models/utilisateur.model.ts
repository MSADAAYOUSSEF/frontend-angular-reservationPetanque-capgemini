export type Role = 'ROLE_USER' | 'ROLE_ADMIN';

export interface Utilisateur {
  id: number;
  nom: string;
  prenom: string;
  mail: string;
  username: string;
  role?: Role;
}

export interface CreateUserRequest {
  nom: string;
  prenom: string;
  mail: string;
  username: string;
  password: string;
}

export interface UpdateUserRequest {
  nom: string;
  prenom: string;
  username: string;
  mail: string;
  role: Role;
}
