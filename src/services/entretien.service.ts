import { EntretienRepository } from "../repositories/entretien.repository";
import { CandidatureRepository } from "../repositories/candidature.repository";
import { NotificationService } from "./notification.service";
import { PlanifierEntretienDto, ModifierEntretienDto } from "../dto/entretien.dto";
import { ErreurApi } from "../utils/erreur-api";

export class EntretienService {
  private entretienRepository = new EntretienRepository();
  private candidatureRepository = new CandidatureRepository();
  private notificationService = new NotificationService();

  async planifierEntretien(donnees: PlanifierEntretienDto, idEntreprise: string) {
    try {
      // Vérifier que la candidature existe et appartient à l'entreprise
      const candidature = await this.candidatureRepository.obtenirCandidatureParId(donnees.id_candidature);
      if (!candidature) {
        throw new ErreurApi(404, "Candidature non trouvée");
      }

      // Vérifier les droits
      if (candidature.entreprise.id !== idEntreprise) {
        throw new ErreurApi(403, "Vous n'êtes pas autorisé à planifier cet entretien");
      }

      // Vérifier que la date est dans le futur
      if (new Date(donnees.date_heure) <= new Date()) {
        throw new ErreurApi(400, "La date de l'entretien doit être dans le futur");
      }

      const entretien = await this.entretienRepository.planifierEntretien(donnees);

      // Mettre à jour le statut de la candidature
      await this.candidatureRepository.modifierStatutCandidature(donnees.id_candidature, {
        statut: "interview_scheduled"
      });

      // Envoyer notification au candidat
      await this.notificationService.notifierEntretienPlanifie(
        candidature.candidat.id_utilisateur,
        entretien.id,
        candidature.offre.titre,
        donnees.date_heure
      );

      return entretien;
    } catch (error) {
      if (error instanceof ErreurApi) throw error;
      throw new ErreurApi(500, `Erreur lors de la planification de l'entretien: ${error.message}`);
    }
  }

  async obtenirEntretiensEntreprise(idEntreprise: string) {
    try {
      return await this.entretienRepository.obtenirEntretiensEntreprise(idEntreprise);
    } catch (error) {
      throw new ErreurApi(500, `Erreur lors de la récupération des entretiens: ${error.message}`);
    }
  }

  async obtenirEntretiensCandidat(idCandidat: string) {
    try {
      return await this.entretienRepository.obtenirEntretiensCandidat(idCandidat);
    } catch (error) {
      throw new ErreurApi(500, `Erreur lors de la récupération des entretiens: ${error.message}`);
    }
  }

  async modifierEntretien(id: string, donnees: ModifierEntretienDto, idEntreprise: string) {
    try {
      // Vérifier que l'entretien existe et appartient à l'entreprise
      const entretien = await this.entretienRepository.obtenirEntretienParId(id);
      if (!entretien) {
        throw new ErreurApi(404, "Entretien non trouvé");
      }

      // Vérifier les droits (via l'offre de la candidature)
      if (entretien.entreprise.id !== idEntreprise) {
        throw new ErreurApi(403, "Vous n'êtes pas autorisé à modifier cet entretien");
      }

      const entretienModifie = await this.entretienRepository.modifierEntretien(id, donnees);

      // Si la date change, notifier le candidat
      if (donnees.date_heure) {
        await this.notificationService.notifierModificationEntretien(
          entretien.candidat.id_utilisateur,
          id,
          entretien.offre.titre,
          donnees.date_heure
        );
      }

      return entretienModifie;
    } catch (error) {
      if (error instanceof ErreurApi) throw error;
      throw new ErreurApi(500, `Erreur lors de la modification de l'entretien: ${error.message}`);
    }
  }

  async annulerEntretien(id: string, idEntreprise: string, motif?: string) {
    try {
      const entretien = await this.modifierEntretien(id, { statut: "annule", notes: motif }, idEntreprise);

      // Remettre le statut de la candidature à "shortlisted"
      await this.candidatureRepository.modifierStatutCandidature(entretien.id_candidature, {
        statut: "shortlisted"
      });

      return entretien;
    } catch (error) {
      if (error instanceof ErreurApi) throw error;
      throw new ErreurApi(500, `Erreur lors de l'annulation de l'entretien: ${error.message}`);
    }
  }

  async confirmerEntretien(id: string, idCandidat: string) {
    try {
      // Vérifier que l'entretien appartient au candidat
      const entretien = await this.entretienRepository.obtenirEntretienParId(id);
      if (!entretien || entretien.candidat.id !== idCandidat) {
        throw new ErreurApi(403, "Vous n'êtes pas autorisé à confirmer cet entretien");
      }

      return await this.entretienRepository.modifierEntretien(id, { statut: "confirme" });
    } catch (error) {
      if (error instanceof ErreurApi) throw error;
      throw new ErreurApi(500, `Erreur lors de la confirmation de l'entretien: ${error.message}`);
    }
  }

  async terminerEntretien(id: string, idEntreprise: string, notes?: string) {
    try {
      return await this.modifierEntretien(id, { 
        statut: "termine",
        notes: notes 
      }, idEntreprise);
    } catch (error) {
      if (error instanceof ErreurApi) throw error;
      throw new ErreurApi(500, `Erreur lors de la finalisation de l'entretien: ${error.message}`);
    }
  }
}