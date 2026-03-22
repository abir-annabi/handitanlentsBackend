import { Request, Response, NextFunction } from "express";
import { AuthService } from "../services/auth.service";
import { reponseSucces } from "../utils/reponse";
import { ErreurApi } from "../utils/erreur-api";

const extraireParametre = (valeur: string | string[] | undefined): string | null => {
  if (typeof valeur === "string") {
    return valeur;
  }

  if (Array.isArray(valeur)) {
    return valeur[0] ?? null;
  }

  return null;
};

export class AuthController {
  constructor(private readonly authService = new AuthService()) {}

  inscriptionCandidat = async (requete: Request, reponse: Response, suivant: NextFunction) => {
    try {
      const resultat = await this.authService.inscrireCandidat(requete.body);
      return reponseSucces(reponse, 201, resultat.message);
    } catch (erreur) {
      return suivant(erreur);
    }
  };

  inscriptionEntreprise = async (requete: Request, reponse: Response, suivant: NextFunction) => {
    try {
      const resultat = await this.authService.inscrireEntreprise(requete.body);
      return reponseSucces(reponse, 201, resultat.message);
    } catch (erreur) {
      return suivant(erreur);
    }
  };

  connexion = async (requete: Request, reponse: Response, suivant: NextFunction) => {
    try {
      const resultat = await this.authService.connecter(requete.body);
      return reponseSucces(reponse, 200, resultat.message, {
        token: resultat.token,
        utilisateur: resultat.utilisateur,
      });
    } catch (erreur) {
      return suivant(erreur);
    }
  };

  activation = async (requete: Request, reponse: Response, suivant: NextFunction) => {
    try {
      const token = extraireParametre(requete.params.token);

      if (!token) {
        throw new ErreurApi("Le token d'activation est manquant.", 400);
      }

      const resultat = await this.authService.activerCompte(token);
      return reponseSucces(reponse, 200, resultat.message);
    } catch (erreur) {
      return suivant(erreur);
    }
  };
}
