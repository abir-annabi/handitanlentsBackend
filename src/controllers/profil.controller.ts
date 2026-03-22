import { Request, Response, NextFunction } from "express";
import { ProfilService } from "../services/profil.service";
import { reponseSucces } from "../utils/reponse";
import { ErreurApi } from "../utils/erreur-api";

export class ProfilController {
  constructor(private readonly profilService = new ProfilService()) {}

  // Candidat
  obtenirProfilCandidat = async (requete: Request, reponse: Response, suivant: NextFunction) => {
    try {
      const id_utilisateur = requete.params.id_utilisateur as string;
      const utilisateurConnecte = requete.utilisateur;

      if (!id_utilisateur) {
        throw new ErreurApi("ID utilisateur manquant.", 400);
      }

      // Vérifier que l'utilisateur peut accéder à ce profil
      if (utilisateurConnecte?.id_utilisateur !== id_utilisateur && utilisateurConnecte?.role !== "admin") {
        throw new ErreurApi("Accès non autorisé à ce profil.", 403);
      }

      const resultat = await this.profilService.obtenirProfilCandidat(id_utilisateur);
      return reponseSucces(reponse, 200, resultat.message, resultat.donnees);
    } catch (erreur) {
      return suivant(erreur);
    }
  };

  mettreAJourProfilCandidat = async (requete: Request, reponse: Response, suivant: NextFunction) => {
    try {
      const utilisateurConnecte = requete.utilisateur;

      if (!utilisateurConnecte) {
        throw new ErreurApi("Utilisateur non authentifié.", 401);
      }

      const resultat = await this.profilService.mettreAJourProfilCandidat(
        utilisateurConnecte.id_utilisateur,
        requete.body
      );
      return reponseSucces(reponse, 200, resultat.message, resultat.donnees);
    } catch (erreur) {
      return suivant(erreur);
    }
  };

  // Entreprise
  obtenirProfilEntreprise = async (requete: Request, reponse: Response, suivant: NextFunction) => {
    try {
      const id_utilisateur = requete.params.id_utilisateur as string;
      const utilisateurConnecte = requete.utilisateur;

      if (!id_utilisateur) {
        throw new ErreurApi("ID utilisateur manquant.", 400);
      }

      // Vérifier que l'utilisateur peut accéder à ce profil
      if (utilisateurConnecte?.id_utilisateur !== id_utilisateur && utilisateurConnecte?.role !== "admin") {
        throw new ErreurApi("Accès non autorisé à ce profil.", 403);
      }

      const resultat = await this.profilService.obtenirProfilEntreprise(id_utilisateur);
      return reponseSucces(reponse, 200, resultat.message, resultat.donnees);
    } catch (erreur) {
      return suivant(erreur);
    }
  };

  mettreAJourProfilEntreprise = async (requete: Request, reponse: Response, suivant: NextFunction) => {
    try {
      const utilisateurConnecte = requete.utilisateur;

      if (!utilisateurConnecte) {
        throw new ErreurApi("Utilisateur non authentifié.", 401);
      }

      const resultat = await this.profilService.mettreAJourProfilEntreprise(
        utilisateurConnecte.id_utilisateur,
        requete.body
      );
      return reponseSucces(reponse, 200, resultat.message, resultat.donnees);
    } catch (erreur) {
      return suivant(erreur);
    }
  };

  // Admin
  obtenirProfilAdmin = async (requete: Request, reponse: Response, suivant: NextFunction) => {
    try {
      const id_utilisateur = requete.params.id_utilisateur as string;
      const utilisateurConnecte = requete.utilisateur;

      if (!id_utilisateur) {
        throw new ErreurApi("ID utilisateur manquant.", 400);
      }

      // Vérifier que l'utilisateur peut accéder à ce profil
      if (utilisateurConnecte?.id_utilisateur !== id_utilisateur && utilisateurConnecte?.role !== "admin") {
        throw new ErreurApi("Accès non autorisé à ce profil.", 403);
      }

      const resultat = await this.profilService.obtenirProfilAdmin(id_utilisateur);
      return reponseSucces(reponse, 200, resultat.message, resultat.donnees);
    } catch (erreur) {
      return suivant(erreur);
    }
  };

  mettreAJourProfilAdmin = async (requete: Request, reponse: Response, suivant: NextFunction) => {
    try {
      const utilisateurConnecte = requete.utilisateur;

      if (!utilisateurConnecte) {
        throw new ErreurApi("Utilisateur non authentifié.", 401);
      }

      const resultat = await this.profilService.mettreAJourProfilAdmin(
        utilisateurConnecte.id_utilisateur,
        requete.body
      );
      return reponseSucces(reponse, 200, resultat.message, resultat.donnees);
    } catch (erreur) {
      return suivant(erreur);
    }
  };
}
