import { Request, Response } from "express";
import { FavorisService } from "../services/favoris.service";
import { reponseSucces, reponseErreur } from "../utils/reponse";

export class FavorisController {
  private favorisService = new FavorisService();

  // POST /api/favoris/:idOffre
  ajouterFavori = async (req: Request, res: Response) => {
    try {
      const idCandidat = req.utilisateur.candidat?.id;
      if (!idCandidat) {
        return reponseErreur(res, 403, "Accès réservé aux candidats");
      }

      const favori = await this.favorisService.ajouterFavori(idCandidat, req.params.idOffre);
      return reponseSucces(res, favori, "Offre ajoutée aux favoris", 201);
    } catch (error) {
      return reponseErreur(res, error.statusCode || 500, error.message);
    }
  };

  // DELETE /api/favoris/:idOffre
  retirerFavori = async (req: Request, res: Response) => {
    try {
      const idCandidat = req.utilisateur.candidat?.id;
      if (!idCandidat) {
        return reponseErreur(res, 403, "Accès réservé aux candidats");
      }

      await this.favorisService.retirerFavori(idCandidat, req.params.idOffre);
      return reponseSucces(res, null, "Offre retirée des favoris");
    } catch (error) {
      return reponseErreur(res, error.statusCode || 500, error.message);
    }
  };

  // GET /api/favoris
  obtenirMesFavoris = async (req: Request, res: Response) => {
    try {
      const idCandidat = req.utilisateur.candidat?.id;
      if (!idCandidat) {
        return reponseErreur(res, 403, "Accès réservé aux candidats");
      }

      const favoris = await this.favorisService.obtenirFavorisCandidat(idCandidat);
      return reponseSucces(res, favoris, "Favoris récupérés avec succès");
    } catch (error) {
      return reponseErreur(res, error.statusCode || 500, error.message);
    }
  };

  // GET /api/favoris/:idOffre/verifier
  verifierFavori = async (req: Request, res: Response) => {
    try {
      const idCandidat = req.utilisateur.candidat?.id;
      if (!idCandidat) {
        return reponseErreur(res, 403, "Accès réservé aux candidats");
      }

      const estFavori = await this.favorisService.verifierFavori(idCandidat, req.params.idOffre);
      return reponseSucces(res, { est_favori: estFavori }, "Vérification effectuée");
    } catch (error) {
      return reponseErreur(res, error.statusCode || 500, error.message);
    }
  };
}
