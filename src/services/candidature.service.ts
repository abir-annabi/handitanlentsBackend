import { CandidatureRepository } from "../repositories/candidature.repository";
import { OffreEmploiRepository } from "../repositories/offre-emploi.repository";
import { NotificationService } from "./notification.service";
import { PostulerDto, ModifierStatutCandidatureDto, FiltreCandidatureDto } from "../dto/candidature.dto";
import { ErreurApi } from "../utils/erreur-api";

export class CandidatureService {
  private candidatureRepository = new CandidatureRepository();
  private offreRepository = new OffreEmploiRepository();
  private notificationService = new NotificationService();

  async postuler(idCandidat: string, donnees: PostulerDto) {
    try {
      // Vérifier que l'offre existe et est active
      const offre = await this.offreRepository.obtenirOffreParId(donnees.id_offre);
      if (!offre || offre.offre.statut !== "active") {
        throw new ErreurApi(400, "Cette offre n'est plus disponible");
      }

      // Vérifier les critères d'éligibilité
      await this.verifierEligibilite(idCandidat, donnees.id_offre);

      const candidature = await this.candidatureRepository.postuler(idCandidat, donnees);

      // Envoyer notification à l'entreprise
      await this.notificationService.notifierNouvelleCandidat(
        offre.entreprise.id_utilisateur,
        candidature.id,
        offre.offre.titre
      );

      return candidature;
    } catch (error) {
      if (error instanceof ErreurApi) throw error;
      throw new ErreurApi(500, `Erreur lors de la candidature: ${error.message}`);
    }
  }

  async obtenirCandidaturesCandidat(idCandidat: string) {
    try {
      return await this.candidatureRepository.obtenirCandidaturesCandidat(idCandidat);
    } catch (error) {
      throw new ErreurApi(500, `Erreur lors de la récupération des candidatures: ${error.message}`);
    }
  }

  async obtenirCandidaturesEntreprise(idEntreprise: string, filtres: FiltreCandidatureDto = {}) {
    try {
      return await this.candidatureRepository.obtenirCandidaturesEntreprise(idEntreprise, filtres);
    } catch (error) {
      throw new ErreurApi(500, `Erreur lors de la récupération des candidatures: ${error.message}`);
    }
  }

  async modifierStatutCandidature(id: string, idEntreprise: string, donnees: ModifierStatutCandidatureDto) {
    try {
      // Vérifier que la candidature appartient à l'entreprise
      const candidature = await this.candidatureRepository.obtenirCandidatureParId(id);
      if (!candidature) {
        throw new ErreurApi(404, "Candidature non trouvée");
      }

      // Vérifier les droits
      const offre = await this.offreRepository.obtenirOffreParId(candidature.candidature.id_offre);
      if (offre.offre.id_entreprise !== idEntreprise) {
        throw new ErreurApi(403, "Vous n'êtes pas autorisé à modifier cette candidature");
      }

      const candidatureModifiee = await this.candidatureRepository.modifierStatutCandidature(id, donnees);

      // Envoyer notification au candidat
      await this.notificationService.notifierChangementStatut(
        candidature.candidat.id_utilisateur,
        candidatureModifiee.statut,
        candidature.offre.titre
      );

      return candidatureModifiee;
    } catch (error) {
      if (error instanceof ErreurApi) throw error;
      throw new ErreurApi(500, `Erreur lors de la modification du statut: ${error.message}`);
    }
  }

  async shortlisterCandidat(id: string, idEntreprise: string) {
    return await this.modifierStatutCandidature(id, idEntreprise, {
      statut: "shortlisted"
    });
  }

  async refuserCandidat(id: string, idEntreprise: string, motifRefus?: string) {
    return await this.modifierStatutCandidature(id, idEntreprise, {
      statut: "rejected",
      motif_refus: motifRefus
    });
  }

  async accepterCandidat(id: string, idEntreprise: string) {
    return await this.modifierStatutCandidature(id, idEntreprise, {
      statut: "accepted"
    });
  }

  async obtenirStatistiquesEntreprise(idEntreprise: string) {
    try {
      return await this.candidatureRepository.obtenirStatistiquesEntreprise(idEntreprise);
    } catch (error) {
      throw new ErreurApi(500, `Erreur lors de la récupération des statistiques: ${error.message}`);
    }
  }

  private async verifierEligibilite(idCandidat: string, idOffre: string) {
    // TODO: Implémenter la vérification des critères d'éligibilité
    // Vérifier le profil complet du candidat
    // Vérifier les critères spécifiques de l'offre
    return true;
  }
}