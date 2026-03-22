import { Router } from "express";
import { ProfilController } from "../controllers/profil.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { roleMiddleware } from "../middleware/role.middleware";
import { RoleUtilisateur } from "../types/enums";

const routeur = Router();
const controleur = new ProfilController();

// Routes candidat
routeur.get(
  "/candidats/profil/:id_utilisateur",
  authMiddleware,
  controleur.obtenirProfilCandidat
);

routeur.put(
  "/candidats/profil",
  authMiddleware,
  roleMiddleware([RoleUtilisateur.CANDIDAT]),
  controleur.mettreAJourProfilCandidat
);

// Routes entreprise
routeur.get(
  "/entreprises/profil/:id_utilisateur",
  authMiddleware,
  controleur.obtenirProfilEntreprise
);

routeur.put(
  "/entreprises/profil",
  authMiddleware,
  roleMiddleware([RoleUtilisateur.ENTREPRISE]),
  controleur.mettreAJourProfilEntreprise
);

// Routes admin
routeur.get(
  "/admin/profil/:id_utilisateur",
  authMiddleware,
  roleMiddleware([RoleUtilisateur.ADMIN]),
  controleur.obtenirProfilAdmin
);

routeur.put(
  "/admin/profil",
  authMiddleware,
  roleMiddleware([RoleUtilisateur.ADMIN]),
  controleur.mettreAJourProfilAdmin
);

export const profilRoutes = routeur;