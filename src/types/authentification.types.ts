import { RoleUtilisateur } from "./enums";

export interface JwtPayloadUtilisateur {
  id_utilisateur: string;
  email: string;
  role: RoleUtilisateur;
  candidat?: {
    id: string;
  };
  entreprise?: {
    id: string;
  };
  admin?: {
    id: string;
  };
}
