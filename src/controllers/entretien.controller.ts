import { Request, Response } from "express";
import { EntretienService } from "../services/entretien.service";
import { reponseSucces, reponseErreur } from "../utils/reponse";

export class EntretienController {
  private entretienService = new EntretienService();

  // POST /api/entretiens/planifier
  planifierEntretien = async (req: Request, res: Response) => {
    try {
      const idEntreprise = req.utilisateur.entreprise?.id;
      if (!idEntreprise) {
        return reponseErreur(res, 403, "Accès réservé aux entreprises");
      }

      const entretien = await this.entretienService.planifierEntretien(req.body, idEntreprise);
      return reponseSucces(res, entretien, "Entretien planifié avec succès", 201);
    } catch (error) {
      return reponseErreur(res, error.statusCode || 500, error.message);
    }
  };

  // GET /api/entretiens/entreprise
  obtenirEntretiensEntreprise = async (req: Request, res: Response) => {
    try {
      const idEntreprise = req.utilisateur.entreprise?.id;
      if (!idEntreprise) {
        return reponseErreur(res, 403, "Accès réservé aux entreprises");
      }

      const entretiens = await this.entretienService.obtenirEntretiensEntreprise(idEntreprise);
      return reponseSucces(res, entretiens, "Entretiens récupérés avec succès");
    } catch (error) {
      return reponseErreur(res, error.statusCode || 500, error.message);
    }
  };

  // GET /api/entretiens/candidat
  obtenirMesEntretiens = async (req: Request, res: Response) => {
    try {
      const idCandidat = req.utilisateur.candidat?.id;
      if (!idCandidat) {
        return reponseErreur(res, 403, "Accès réservé aux candidats");
      }

      const entretiens = await this.entretienService.obtenirEntretiensCandidat(idCandidat);
      return reponseSucces(res, entretiens, "Entretiens récupérés avec succès");
    } catch (error) {
      return reponseErreur(res, error.statusCode || 500, error.message);
    }
  };

  // PUT /api/entretiens/:id
  modifierEntretien = async (req: Request, res: Response) => {
    try {
      const idEntreprise = req.utilisateur.entreprise?.id;
      if (!idEntreprise) {
        return reponseErreur(res, 403, "Accès réservé aux entreprises");
      }

      const entretien = await this.entretienService.modifierEntretien(req.params.id, req.body, idEntreprise);
      return reponseSucces(res, entretien, "Entretien modifié avec succès");
    } catch (error) {
      return reponseErreur(res, error.statusCode || 500, error.message);
    }
  };

  // POST /api/entretiens/:id/annuler
  annulerEntretien = async (req: Request, res: Response) => {
    try {
      const idEntreprise = req.utilisateur.entreprise?.id;
      if (!idEntreprise) {
        return reponseErreur(res, 403, "Accès réservé aux entreprises");
      }

      const { motif } = req.body;
      const entretien = await this.entretienService.annulerEntretien(req.params.id, idEntreprise, motif);
      return reponseSucces(res, entretien, "Entretien annulé avec succès");
    } catch (error) {
      return reponseErreur(res, error.statusCode || 500, error.message);
    }
  };

  // POST /api/entretiens/:id/confirmer
  confirmerEntretien = async (req: Request, res: Response) => {
    try {
      const idCandidat = req.utilisateur.candidat?.id;
      if (!idCandidat) {
        return reponseErreur(res, 403, "Accès réservé aux candidats");
      }

      const entretien = await this.entretienService.confirmerEntretien(req.params.id, idCandidat);
      return reponseSucces(res, entretien, "Entretien confirmé avec succès");
    } catch (error) {
      return reponseErreur(res, error.statusCode || 500, error.message);
    }
  };

  // POST /api/entretiens/:id/terminer
  terminerEntretien = async (req: Request, res: Response) => {
    try {
      const idEntreprise = req.utilisateur.entreprise?.id;
      if (!idEntreprise) {
        return reponseErreur(res, 403, "Accès réservé aux entreprises");
      }

      const { notes } = req.body;
      const entretien = await this.entretienService.terminerEntretien(req.params.id, idEntreprise, notes);
      return reponseSucces(res, entretien, "Entretien terminé avec succès");
    } catch (error) {
      return reponseErreur(res, error.statusCode || 500, error.message);
    }
  };
}
