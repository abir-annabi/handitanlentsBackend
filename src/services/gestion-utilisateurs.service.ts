import { GestionUtilisateursRepository } from "../repositories/gestion-utilisateurs.repository";
import { 
  ListeUtilisateursQueryDto, 
  CreerUtilisateurDto, 
  ModifierUtilisateurDto, 
  ChangerStatutDto,
  RechercheAvanceeDto,
  StatistiquesQueryDto,
  ExportQueryDto
} from "../dto/gestion-utilisateurs.dto";
import { ErreurApi } from "../utils/erreur-api";
import { hacherMotDePasse } from "../utils/securite";
import { RoleUtilisateur, StatutUtilisateur } from "../types/enums";
import crypto from "crypto";

export class GestionUtilisateursService {
  constructor(private readonly repository = new GestionUtilisateursRepository()) {}

  // Lister les utilisateurs avec pagination et filtres
  async listerUtilisateurs(query: ListeUtilisateursQueryDto) {
    const result = await this.repository.listerUtilisateurs(query);
    const statistiques = await this.repository.obtenirStatistiques();

    return {
      message: "Utilisateurs récupérés avec succès",
      donnees: {
        utilisateurs: result.utilisateurs.map(u => ({
          id_utilisateur: u.id_utilisateur,
          nom: u.nom,
          email: u.email,
          role: u.role,
          statut: u.statut,
          telephone: u.telephone,
          addresse: u.addresse,
          created_at: u.created_at.toISOString(),
          updated_at: u.updated_at.toISOString(),
        })),
        pagination: result.pagination,
        statistiques,
      },
    };
  }

  // Récupérer un utilisateur spécifique
  async obtenirUtilisateur(id_utilisateur: string) {
    const utilisateur = await this.repository.obtenirUtilisateurParId(id_utilisateur);

    if (!utilisateur) {
      throw new ErreurApi("Utilisateur non trouvé", 404);
    }

    return {
      message: "Utilisateur récupéré avec succès",
      donnees: {
        id_utilisateur: utilisateur.id_utilisateur,
        nom: utilisateur.nom,
        email: utilisateur.email,
        role: utilisateur.role,
        statut: utilisateur.statut,
        telephone: utilisateur.telephone,
        addresse: utilisateur.addresse,
        created_at: utilisateur.created_at.toISOString(),
        updated_at: utilisateur.updated_at.toISOString(),
        derniere_connexion: utilisateur.derniere_connexion?.toISOString(),
        profil_complete: utilisateur.profil_complete,
      },
    };
  }

  // Créer un nouvel utilisateur
  async creerUtilisateur(donnees: CreerUtilisateurDto, adminId: string) {
    // Vérifier si l'email existe déjà
    const utilisateursExistants = await this.repository.listerUtilisateurs({ recherche: donnees.email });
    const utilisateurExistant = utilisateursExistants.utilisateurs.find(u => u.email === donnees.email);
    
    if (utilisateurExistant) {
      throw new ErreurApi("Un utilisateur avec cet email existe déjà", 409);
    }

    // Valider le rôle
    if (!Object.values(RoleUtilisateur).includes(donnees.role as RoleUtilisateur)) {
      throw new ErreurApi("Rôle invalide", 400);
    }

    // Valider le statut
    const statut = donnees.statut || StatutUtilisateur.ACTIF;
    if (!Object.values(StatutUtilisateur).includes(statut as StatutUtilisateur)) {
      throw new ErreurApi("Statut invalide", 400);
    }

    // Hacher le mot de passe
    const mdpHache = await hacherMotDePasse(donnees.mot_de_passe);

    const nouvelUtilisateur = await this.repository.creerUtilisateur({
      nom: donnees.nom,
      email: donnees.email,
      mdp: mdpHache,
      role: donnees.role,
      statut,
      telephone: donnees.telephone,
      addresse: donnees.addresse,
    });

    if (!nouvelUtilisateur) {
      throw new ErreurApi("Erreur lors de la création de l'utilisateur", 500);
    }

    // Enregistrer l'action d'audit
    await this.repository.enregistrerActionAudit(
      adminId,
      nouvelUtilisateur.id_utilisateur,
      "creation",
      null,
      {
        nom: donnees.nom,
        email: donnees.email,
        role: donnees.role,
        statut,
      }
    );

    return {
      message: "Utilisateur créé avec succès",
      donnees: {
        id_utilisateur: nouvelUtilisateur.id_utilisateur,
        nom: nouvelUtilisateur.nom,
        email: nouvelUtilisateur.email,
        role: nouvelUtilisateur.role,
        statut: nouvelUtilisateur.statut,
      },
    };
  }

  // Modifier un utilisateur
  async modifierUtilisateur(id_utilisateur: string, donnees: ModifierUtilisateurDto, adminId: string) {
    const utilisateurExistant = await this.repository.obtenirUtilisateurParId(id_utilisateur);
    if (!utilisateurExistant) {
      throw new ErreurApi("Utilisateur non trouvé", 404);
    }

    // Empêcher un admin de modifier son propre rôle
    if (adminId === id_utilisateur && donnees.role && donnees.role !== utilisateurExistant.role) {
      throw new ErreurApi("Vous ne pouvez pas modifier votre propre rôle", 403);
    }

    // Valider le rôle si fourni
    if (donnees.role && !Object.values(RoleUtilisateur).includes(donnees.role as RoleUtilisateur)) {
      throw new ErreurApi("Rôle invalide", 400);
    }

    // Valider le statut si fourni
    if (donnees.statut && !Object.values(StatutUtilisateur).includes(donnees.statut as StatutUtilisateur)) {
      throw new ErreurApi("Statut invalide", 400);
    }

    const utilisateurModifie = await this.repository.modifierUtilisateur(id_utilisateur, donnees);

    if (!utilisateurModifie) {
      throw new ErreurApi("Erreur lors de la modification", 500);
    }

    // Enregistrer l'action d'audit
    await this.repository.enregistrerActionAudit(
      adminId,
      id_utilisateur,
      "modification",
      {
        nom: utilisateurExistant.nom,
        email: utilisateurExistant.email,
        role: utilisateurExistant.role,
        statut: utilisateurExistant.statut,
      },
      donnees
    );

    return {
      message: "Utilisateur modifié avec succès",
      donnees: {
        id_utilisateur: utilisateurModifie.id_utilisateur,
        nom: utilisateurModifie.nom,
        email: utilisateurModifie.email,
      },
    };
  }

  // Supprimer un utilisateur
  async supprimerUtilisateur(id_utilisateur: string, adminId: string) {
    // Empêcher un admin de se supprimer lui-même
    if (adminId === id_utilisateur) {
      throw new ErreurApi("Vous ne pouvez pas supprimer votre propre compte", 403);
    }

    const utilisateur = await this.repository.obtenirUtilisateurParId(id_utilisateur);
    if (!utilisateur) {
      throw new ErreurApi("Utilisateur non trouvé", 404);
    }

    const utilisateurSupprime = await this.repository.supprimerUtilisateur(id_utilisateur);

    if (!utilisateurSupprime) {
      throw new ErreurApi("Erreur lors de la suppression", 500);
    }

    // Enregistrer l'action d'audit
    await this.repository.enregistrerActionAudit(
      adminId,
      id_utilisateur,
      "suppression",
      {
        nom: utilisateur.nom,
        email: utilisateur.email,
        role: utilisateur.role,
        statut: utilisateur.statut,
      },
      null
    );

    return {
      message: "Utilisateur supprimé avec succès",
      donnees: {
        id_utilisateur,
        supprime_le: new Date().toISOString(),
      },
    };
  }

  // Changer le statut d'un utilisateur
  async changerStatut(id_utilisateur: string, donnees: ChangerStatutDto, adminId: string) {
    const utilisateur = await this.repository.obtenirUtilisateurParId(id_utilisateur);
    if (!utilisateur) {
      throw new ErreurApi("Utilisateur non trouvé", 404);
    }

    if (!Object.values(StatutUtilisateur).includes(donnees.statut as StatutUtilisateur)) {
      throw new ErreurApi("Statut invalide", 400);
    }

    const ancienStatut = utilisateur.statut;
    const utilisateurModifie = await this.repository.changerStatut(
      id_utilisateur,
      donnees.statut as StatutUtilisateur
    );

    if (!utilisateurModifie) {
      throw new ErreurApi("Erreur lors du changement de statut", 500);
    }

    // Enregistrer l'action d'audit
    await this.repository.enregistrerActionAudit(
      adminId,
      id_utilisateur,
      "changement_statut",
      { statut: ancienStatut },
      { statut: donnees.statut }
    );

    return {
      message: "Statut modifié avec succès",
      donnees: {
        id_utilisateur,
        ancien_statut: ancienStatut,
        nouveau_statut: donnees.statut,
        modifie_le: new Date().toISOString(),
      },
    };
  }

  // Réinitialiser le mot de passe
  async reinitialiserMotDePasse(id_utilisateur: string, adminId: string) {
    const utilisateur = await this.repository.obtenirUtilisateurParId(id_utilisateur);
    if (!utilisateur) {
      throw new ErreurApi("Utilisateur non trouvé", 404);
    }

    // Générer un mot de passe temporaire
    const nouveauMotDePasse = `Temp${crypto.randomBytes(4).toString('hex')}!`;
    const mdpHache = await hacherMotDePasse(nouveauMotDePasse);

    await this.repository.modifierUtilisateur(id_utilisateur, { mdp: mdpHache });

    // Enregistrer l'action d'audit
    await this.repository.enregistrerActionAudit(
      adminId,
      id_utilisateur,
      "reset_password",
      null,
      { nouveau_mot_de_passe_genere: true }
    );

    return {
      message: "Mot de passe réinitialisé avec succès",
      donnees: {
        id_utilisateur,
        nouveauMotDePasse,
        expire_le: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(), // 24h
      },
    };
  }

  // Recherche avancée
  async rechercheAvancee(criteres: RechercheAvanceeDto) {
    const result = await this.repository.rechercheAvancee(criteres);

    return {
      message: "Recherche effectuée avec succès",
      donnees: {
        utilisateurs: result.utilisateurs.map(u => ({
          id_utilisateur: u.id_utilisateur,
          nom: u.nom,
          email: u.email,
          role: u.role,
          statut: u.statut,
          telephone: u.telephone,
          addresse: u.addresse,
          created_at: u.created_at.toISOString(),
          updated_at: u.updated_at.toISOString(),
        })),
        pagination: result.pagination,
        criteres_appliques: criteres.criteres,
      },
    };
  }

  // Obtenir les statistiques détaillées
  async obtenirStatistiquesDetaillees(query: StatistiquesQueryDto) {
    const stats = await this.repository.obtenirStatistiquesDetaillees(
      query.periode,
      query.dateDebut,
      query.dateFin
    );

    return {
      message: "Statistiques récupérées avec succès",
      donnees: stats,
    };
  }

  // Obtenir l'historique des actions
  async obtenirHistoriqueActions(id_utilisateur: string) {
    const actions = await this.repository.obtenirHistoriqueActions(id_utilisateur);

    return {
      message: "Historique récupéré avec succès",
      donnees: {
        actions: actions.map(a => ({
          id_action: a.action.id_action,
          type_action: a.action.type_action,
          ancien_statut: (a.action.anciennes_valeurs as any)?.statut,
          nouveau_statut: (a.action.nouvelles_valeurs as any)?.statut,
          admin_id: a.action.admin_id,
          admin_nom: a.admin?.nom || "Admin supprimé",
          date_action: a.action.date_action.toISOString(),
          commentaire: a.action.commentaire,
        })),
      },
    };
  }

  // Exporter les utilisateurs
  async exporterUtilisateurs(query: ExportQueryDto) {
    const utilisateurs = await this.repository.exporterUtilisateurs(query);

    if (query.format === 'csv' || !query.format) {
      // Générer CSV
      const headers = ['id_utilisateur', 'nom', 'email', 'role', 'statut', 'telephone', 'created_at'];
      const csvContent = [
        headers.join(','),
        ...utilisateurs.map(u => [
          u.id_utilisateur,
          `"${u.nom}"`,
          `"${u.email}"`,
          u.role,
          u.statut,
          `"${u.telephone}"`,
          u.created_at.toISOString().split('T')[0],
        ].join(','))
      ].join('\n');

      return {
        content: csvContent,
        filename: `utilisateurs_${new Date().toISOString().split('T')[0]}.csv`,
        contentType: 'text/csv',
      };
    }

    // Pour XLSX, on retournerait les données pour traitement côté contrôleur
    return {
      data: utilisateurs,
      filename: `utilisateurs_${new Date().toISOString().split('T')[0]}.xlsx`,
      contentType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    };
  }
}