import { NotificationRepository } from "../repositories/notification.repository";
import { CreerNotificationDto, MarquerLuDto } from "../dto/notification.dto";
import { ErreurApi } from "../utils/erreur-api";

export class NotificationService {
  private notificationRepository = new NotificationRepository();

  async creerNotification(donnees: CreerNotificationDto) {
    try {
      return await this.notificationRepository.creerNotification(donnees);
    } catch (error) {
      throw new ErreurApi(500, `Erreur lors de la création de la notification: ${error.message}`);
    }
  }

  async obtenirNotificationsUtilisateur(idUtilisateur: string, limit = 50) {
    try {
      const notifications = await this.notificationRepository.obtenirNotificationsUtilisateur(idUtilisateur, limit);
      
      // Parser les données JSON
      return notifications.map(notification => ({
        ...notification,
        data: notification.data ? JSON.parse(notification.data) : null
      }));
    } catch (error) {
      throw new ErreurApi(500, `Erreur lors de la récupération des notifications: ${error.message}`);
    }
  }

  async marquerCommeLu(idUtilisateur: string, notificationIds: string[]) {
    try {
      await this.notificationRepository.marquerCommeLu(idUtilisateur, notificationIds);
    } catch (error) {
      throw new ErreurApi(500, `Erreur lors du marquage des notifications: ${error.message}`);
    }
  }

  async marquerToutCommeLu(idUtilisateur: string) {
    try {
      await this.notificationRepository.marquerToutCommeLu(idUtilisateur);
    } catch (error) {
      throw new ErreurApi(500, `Erreur lors du marquage des notifications: ${error.message}`);
    }
  }

  async compterNotificationsNonLues(idUtilisateur: string) {
    try {
      return await this.notificationRepository.compterNotificationsNonLues(idUtilisateur);
    } catch (error) {
      throw new ErreurApi(500, `Erreur lors du comptage des notifications: ${error.message}`);
    }
  }

  // Méthodes spécialisées pour créer des notifications spécifiques
  async notifierChangementStatut(idUtilisateur: string, nouveauStatut: string, titreOffre: string) {
    const messages = {
      shortlisted: "Votre candidature a été présélectionnée",
      interview_scheduled: "Un entretien a été planifié pour votre candidature",
      rejected: "Votre candidature n'a pas été retenue",
      accepted: "Félicitations ! Votre candidature a été acceptée"
    };

    await this.creerNotification({
      id_utilisateur: idUtilisateur,
      type: "candidature_status_change",
      titre: "Mise à jour de candidature",
      message: `${messages[nouveauStatut]} pour l'offre "${titreOffre}"`,
      data: JSON.stringify({ statut: nouveauStatut, offre: titreOffre })
    });
  }

  async notifierEntretienPlanifie(idUtilisateur: string, idEntretien: string, titreOffre: string, dateHeure: Date) {
    await this.creerNotification({
      id_utilisateur: idUtilisateur,
      type: "interview_scheduled",
      titre: "Entretien planifié",
      message: `Un entretien a été planifié le ${dateHeure.toLocaleDateString()} à ${dateHeure.toLocaleTimeString()} pour l'offre "${titreOffre}"`,
      data: JSON.stringify({ 
        id_entretien: idEntretien, 
        offre: titreOffre, 
        date_heure: dateHeure 
      })
    });
  }

  async notifierModificationEntretien(idUtilisateur: string, idEntretien: string, titreOffre: string, nouvelleDateHeure: Date) {
    await this.creerNotification({
      id_utilisateur: idUtilisateur,
      type: "interview_scheduled",
      titre: "Entretien modifié",
      message: `Votre entretien pour l'offre "${titreOffre}" a été reprogrammé le ${nouvelleDateHeure.toLocaleDateString()} à ${nouvelleDateHeure.toLocaleTimeString()}`,
      data: JSON.stringify({ 
        id_entretien: idEntretien, 
        offre: titreOffre, 
        date_heure: nouvelleDateHeure 
      })
    });
  }

  async notifierNouvelleCandidat(idUtilisateur: string, idCandidature: string, titreOffre: string) {
    await this.creerNotification({
      id_utilisateur: idUtilisateur,
      type: "new_message",
      titre: "Nouvelle candidature",
      message: `Une nouvelle candidature a été reçue pour l'offre "${titreOffre}"`,
      data: JSON.stringify({ 
        id_candidature: idCandidature, 
        offre: titreOffre 
      })
    });
  }

  async notifierOffreFavoriteModifiee(idUtilisateur: string, titreOffre: string, modification: string) {
    await this.creerNotification({
      id_utilisateur: idUtilisateur,
      type: "offre_favorite_updated",
      titre: "Offre favorite mise à jour",
      message: `L'offre "${titreOffre}" dans vos favoris a été ${modification}`,
      data: JSON.stringify({ offre: titreOffre, modification })
    });
  }
}