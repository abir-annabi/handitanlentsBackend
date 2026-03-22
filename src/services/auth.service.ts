import { db } from "../db";
import { candidatTable, entrepriseTable, utilisateurTable } from "../db/schema";
import { ConnexionDto, InscriptionCandidatDto, InscriptionEntrepriseDto, ReponseAuthentificationDto } from "../dto/auth.dto";
import { UtilisateurRepository } from "../repositories/utilisateur.repository";
import { RoleUtilisateur, StatutUtilisateur, StatutValidationEntreprise } from "../types/enums";
import { ErreurApi } from "../utils/erreur-api";
import { comparerMotDePasse, genererJwt, hacherMotDePasse } from "../utils/securite";

export class AuthService {
  constructor(private readonly utilisateurRepository = new UtilisateurRepository()) {}

  async inscrireCandidat(donnees: InscriptionCandidatDto): Promise<ReponseAuthentificationDto> {
    const emailExiste = await this.utilisateurRepository.emailExiste(donnees.email);

    if (emailExiste) {
      throw new ErreurApi("Un compte avec cet email existe deja.", 409);
    }

    const mdpHache = await hacherMotDePasse(donnees.mdp);

    await db.transaction(async (transaction) => {
      const lignesUtilisateur = await transaction
        .insert(utilisateurTable)
        .values({
          nom: donnees.nom,
          email: donnees.email,
          mdp: mdpHache,
          telephone: donnees.telephone,
          addresse: donnees.addresse,
          role: RoleUtilisateur.CANDIDAT,
          statut: StatutUtilisateur.EN_ATTENTE,
          genre: donnees.genre,
        })
        .returning();

      const utilisateur = lignesUtilisateur[0];

      if (!utilisateur) {
        throw new ErreurApi("La creation du compte candidat a echoue.", 500);
      }

      await transaction.insert(candidatTable).values({
        id_utilisateur: utilisateur.id_utilisateur,
        type_handicap: donnees.type_handicap,
        num_carte_handicap: donnees.num_carte_handicap,
        date_expiration_carte_handicap: new Date(donnees.date_expiration_carte_handicap),
        niveau_academique: donnees.niveau_academique,
        description: donnees.description,
        secteur: donnees.secteur,
        type_licence: donnees.type_licence,
        preference_communication: donnees.preference_communication,
        age: donnees.age,
      });
    });

    return {
      message: "Votre demande d'inscription a ete envoyee et sera verifiee par un administrateur.",
    };
  }

  async inscrireEntreprise(donnees: InscriptionEntrepriseDto): Promise<ReponseAuthentificationDto> {
    const emailExiste = await this.utilisateurRepository.emailExiste(donnees.email);

    if (emailExiste) {
      throw new ErreurApi("Un compte avec cet email existe deja.", 409);
    }

    const mdpHache = await hacherMotDePasse(donnees.mdp);

    await db.transaction(async (transaction) => {
      const lignesUtilisateur = await transaction
        .insert(utilisateurTable)
        .values({
          nom: donnees.nom,
          email: donnees.email,
          mdp: mdpHache,
          telephone: donnees.telephone,
          addresse: donnees.addresse,
          role: RoleUtilisateur.ENTREPRISE,
          statut: StatutUtilisateur.EN_ATTENTE,
        })
        .returning();

      const utilisateur = lignesUtilisateur[0];

      if (!utilisateur) {
        throw new ErreurApi("La creation du compte entreprise a echoue.", 500);
      }

      await transaction.insert(entrepriseTable).values({
        id_utilisateur: utilisateur.id_utilisateur,
        nom_entreprise: donnees.nom_entreprise,
        patente: donnees.patente,
        rne: donnees.rne,
        statut_validation: StatutValidationEntreprise.INVALIDE,
        profil_publique: donnees.profil_publique,
        url_site: donnees.url_site || null,
        date_fondation: new Date(donnees.date_fondation),
        description: donnees.description,
        nbr_employe: donnees.nbr_employe,
        nbr_employe_handicape: donnees.nbr_employe_handicape,
      });
    });

    return {
      message: "Votre demande d'inscription a ete envoyee et sera verifiee par un administrateur.",
    };
  }

  async connecter(donnees: ConnexionDto): Promise<ReponseAuthentificationDto> {
    const utilisateur = await this.utilisateurRepository.trouverParEmail(donnees.email);

    if (!utilisateur) {
      throw new ErreurApi("Email ou mot de passe invalide.", 401);
    }

    const motDePasseValide = await comparerMotDePasse(donnees.mdp, utilisateur.mdp);

    if (!motDePasseValide) {
      throw new ErreurApi("Email ou mot de passe invalide.", 401);
    }

    if (utilisateur.statut === StatutUtilisateur.EN_ATTENTE) {
      throw new ErreurApi("Votre compte est en attente de validation par un administrateur.", 403);
    }

    if (utilisateur.statut === StatutUtilisateur.REFUSE) {
      throw new ErreurApi("Votre demande d'inscription a ete refusee.", 403);
    }

    if (utilisateur.statut === StatutUtilisateur.SUSPENDU) {
      throw new ErreurApi("Votre compte a ete suspendu.", 403);
    }

    if (utilisateur.statut === StatutUtilisateur.INACTIF) {
      throw new ErreurApi("Votre compte est inactif.", 403);
    }

    // ✅ CORRECTION : Accepter les comptes APPROUVE et ACTIF
    const estAutorise = utilisateur.statut === StatutUtilisateur.APPROUVE || 
                       utilisateur.statut === StatutUtilisateur.ACTIF;

    if (!estAutorise) {
      throw new ErreurApi("Votre compte n'est pas autorisé à se connecter.", 403);
    }

    const roleUtilisateur = utilisateur.role as RoleUtilisateur;
    const statutUtilisateur = utilisateur.statut as StatutUtilisateur;

    const token = genererJwt({
      id_utilisateur: utilisateur.id_utilisateur,
      email: utilisateur.email,
      role: roleUtilisateur,
    });

    return {
      message: "Connexion reussie.",
      token,
      utilisateur: {
        id_utilisateur: utilisateur.id_utilisateur,
        nom: utilisateur.nom,
        email: utilisateur.email,
        role: roleUtilisateur,
        statut: statutUtilisateur,
      },
    };
  }

  async activerCompte(token_activation: string) {
    const utilisateur = await this.utilisateurRepository.trouverParTokenActivation(token_activation);

    if (!utilisateur) {
      throw new ErreurApi("Le lien d'activation est invalide ou expire.", 404);
    }

    await this.utilisateurRepository.viderTokenActivation(utilisateur.id_utilisateur);

    return {
      message: "Votre compte a ete active avec succes.",
    };
  }
}
