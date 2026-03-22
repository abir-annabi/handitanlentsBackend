import { ProfilRepository } from "../repositories/profil.repository";
import { ProfilAdminDto, ProfilCandidatDto, ProfilEntrepriseDto, ReponseProfilDto } from "../dto/profil.dto";
import { ErreurApi } from "../utils/erreur-api";
import { RoleUtilisateur } from "../types/enums";

export class ProfilService {
  constructor(private readonly profilRepository = new ProfilRepository()) {}

  // Candidat
  async obtenirProfilCandidat(id_utilisateur: string): Promise<ReponseProfilDto> {
    const profil = await this.profilRepository.obtenirProfilCandidat(id_utilisateur);

    if (!profil || !profil.utilisateur) {
      throw new ErreurApi("Profil candidat non trouvé.", 404);
    }

    if (profil.utilisateur.role !== RoleUtilisateur.CANDIDAT) {
      throw new ErreurApi("L'utilisateur n'est pas un candidat.", 403);
    }

    const donnees = {
      nom: profil.utilisateur.nom,
      email: profil.utilisateur.email,
      telephone: profil.utilisateur.telephone,
      addresse: profil.utilisateur.addresse,
      competences: profil.candidat?.competences || [],
      experience: profil.candidat?.experience || "",
      formation: profil.candidat?.formation || "",
      handicap: profil.candidat?.handicap || profil.candidat?.type_handicap || "",
      disponibilite: profil.candidat?.disponibilite || "",
      salaire_souhaite: profil.candidat?.salaire_souhaite || "",
      cv_url: profil.candidat?.cv_url || "",
      // Données existantes
      type_handicap: profil.candidat?.type_handicap,
      niveau_academique: profil.candidat?.niveau_academique,
      description: profil.candidat?.description,
      secteur: profil.candidat?.secteur,
      age: profil.candidat?.age,
    };

    return {
      message: "Profil récupéré avec succès",
      donnees,
    };
  }

  async mettreAJourProfilCandidat(id_utilisateur: string, donnees: ProfilCandidatDto): Promise<ReponseProfilDto> {
    const profilExistant = await this.profilRepository.obtenirProfilCandidat(id_utilisateur);

    if (!profilExistant || !profilExistant.utilisateur) {
      throw new ErreurApi("Profil candidat non trouvé.", 404);
    }

    if (profilExistant.utilisateur.role !== RoleUtilisateur.CANDIDAT) {
      throw new ErreurApi("L'utilisateur n'est pas un candidat.", 403);
    }

    const donneesUtilisateur = {
      nom: donnees.nom,
      telephone: donnees.telephone,
      addresse: donnees.addresse,
    };

    const donneesCandidat = {
      competences: donnees.competences,
      experience: donnees.experience,
      formation: donnees.formation,
      handicap: donnees.handicap,
      disponibilite: donnees.disponibilite,
      salaire_souhaite: donnees.salaire_souhaite,
      // Conserver les données existantes si non fournies
      type_handicap: donnees.type_handicap || profilExistant.candidat?.type_handicap,
      niveau_academique: donnees.niveau_academique || profilExistant.candidat?.niveau_academique,
      description: donnees.description || profilExistant.candidat?.description,
      secteur: donnees.secteur || profilExistant.candidat?.secteur,
      age: donnees.age || profilExistant.candidat?.age,
    };

    const resultat = await this.profilRepository.mettreAJourProfilCandidat(
      id_utilisateur,
      donneesUtilisateur,
      donneesCandidat
    );

    return {
      message: "Profil mis à jour avec succès",
      donnees: {
        id_utilisateur: resultat.utilisateur?.id_utilisateur,
        nom: resultat.utilisateur?.nom,
        email: resultat.utilisateur?.email,
      },
    };
  }

  // Entreprise
  async obtenirProfilEntreprise(id_utilisateur: string): Promise<ReponseProfilDto> {
    const profil = await this.profilRepository.obtenirProfilEntreprise(id_utilisateur);

    if (!profil || !profil.utilisateur) {
      throw new ErreurApi("Profil entreprise non trouvé.", 404);
    }

    if (profil.utilisateur.role !== RoleUtilisateur.ENTREPRISE) {
      throw new ErreurApi("L'utilisateur n'est pas une entreprise.", 403);
    }

    const donnees = {
      nom: profil.utilisateur.nom,
      email: profil.utilisateur.email,
      telephone: profil.utilisateur.telephone,
      addresse: profil.utilisateur.addresse,
      nom_entreprise: profil.entreprise?.nom_entreprise || "",
      secteur_activite: profil.entreprise?.secteur_activite || "",
      taille_entreprise: profil.entreprise?.taille_entreprise || "",
      siret: profil.entreprise?.siret || profil.entreprise?.rne || "",
      site_web: profil.entreprise?.site_web || profil.entreprise?.url_site || "",
      description: profil.entreprise?.description || "",
      politique_handicap: profil.entreprise?.politique_handicap || "",
      contact_rh_nom: profil.entreprise?.contact_rh_nom || "",
      contact_rh_email: profil.entreprise?.contact_rh_email || "",
      contact_rh_telephone: profil.entreprise?.contact_rh_telephone || "",
    };

    return {
      message: "Profil récupéré avec succès",
      donnees,
    };
  }

  async mettreAJourProfilEntreprise(id_utilisateur: string, donnees: ProfilEntrepriseDto): Promise<ReponseProfilDto> {
    const profilExistant = await this.profilRepository.obtenirProfilEntreprise(id_utilisateur);

    if (!profilExistant || !profilExistant.utilisateur) {
      throw new ErreurApi("Profil entreprise non trouvé.", 404);
    }

    if (profilExistant.utilisateur.role !== RoleUtilisateur.ENTREPRISE) {
      throw new ErreurApi("L'utilisateur n'est pas une entreprise.", 403);
    }

    const donneesUtilisateur = {
      nom: donnees.nom,
      telephone: donnees.telephone,
      addresse: donnees.addresse,
    };

    const donneesEntreprise = {
      secteur_activite: donnees.secteur_activite,
      taille_entreprise: donnees.taille_entreprise,
      siret: donnees.siret,
      site_web: donnees.site_web,
      politique_handicap: donnees.politique_handicap,
      contact_rh_nom: donnees.contact_rh_nom,
      contact_rh_email: donnees.contact_rh_email,
      contact_rh_telephone: donnees.contact_rh_telephone,
      // Conserver les données existantes si non fournies
      nom_entreprise: donnees.nom_entreprise || profilExistant.entreprise?.nom_entreprise,
      description: donnees.description || profilExistant.entreprise?.description,
    };

    const resultat = await this.profilRepository.mettreAJourProfilEntreprise(
      id_utilisateur,
      donneesUtilisateur,
      donneesEntreprise
    );

    return {
      message: "Profil mis à jour avec succès",
      donnees: {
        id_utilisateur: resultat.utilisateur?.id_utilisateur,
        nom: resultat.utilisateur?.nom,
        email: resultat.utilisateur?.email,
      },
    };
  }

  // Admin
  async obtenirProfilAdmin(id_utilisateur: string): Promise<ReponseProfilDto> {
    const profil = await this.profilRepository.obtenirProfilAdmin(id_utilisateur);

    if (!profil || !profil.utilisateur) {
      throw new ErreurApi("Profil admin non trouvé.", 404);
    }

    if (profil.utilisateur.role !== RoleUtilisateur.ADMIN) {
      throw new ErreurApi("L'utilisateur n'est pas un administrateur.", 403);
    }

    const donnees = {
      nom: profil.utilisateur.nom,
      email: profil.utilisateur.email,
      telephone: profil.utilisateur.telephone,
      addresse: profil.utilisateur.addresse,
      poste: profil.admin?.poste || "",
      departement: profil.admin?.departement || "",
      date_embauche: profil.admin?.date_embauche?.toString() || "",
      permissions: profil.admin?.permissions || ["Gestion des utilisateurs", "Validation des comptes"],
      notifications_email: profil.admin?.notifications_email ?? true,
      notifications_sms: profil.admin?.notifications_sms ?? false,
    };

    return {
      message: "Profil récupéré avec succès",
      donnees,
    };
  }

  async mettreAJourProfilAdmin(id_utilisateur: string, donnees: ProfilAdminDto): Promise<ReponseProfilDto> {
    const profilExistant = await this.profilRepository.obtenirProfilAdmin(id_utilisateur);

    if (!profilExistant || !profilExistant.utilisateur) {
      throw new ErreurApi("Profil admin non trouvé.", 404);
    }

    if (profilExistant.utilisateur.role !== RoleUtilisateur.ADMIN) {
      throw new ErreurApi("L'utilisateur n'est pas un administrateur.", 403);
    }

    const donneesUtilisateur = {
      nom: donnees.nom,
      telephone: donnees.telephone,
      addresse: donnees.addresse,
    };

    const donneesAdmin = {
      poste: donnees.poste,
      departement: donnees.departement,
      date_embauche: donnees.date_embauche ? new Date(donnees.date_embauche) : null,
      permissions: donnees.permissions,
      notifications_email: donnees.notifications_email,
      notifications_sms: donnees.notifications_sms,
    };

    const resultat = await this.profilRepository.mettreAJourProfilAdmin(
      id_utilisateur,
      donneesUtilisateur,
      donneesAdmin
    );

    return {
      message: "Profil mis à jour avec succès",
      donnees: {
        id_utilisateur: resultat.utilisateur?.id_utilisateur,
        nom: resultat.utilisateur?.nom,
        email: resultat.utilisateur?.email,
      },
    };
  }
}