import { Router } from "express";
import { AuthController } from "../controllers/auth.controller";

const routeur = Router();
const controleur = new AuthController();

routeur.post("/inscription/candidat", controleur.inscriptionCandidat);
routeur.post("/inscription/entreprise", controleur.inscriptionEntreprise);
routeur.post("/connexion", controleur.connexion);
routeur.get("/activer/:token", controleur.activation);

export const authRoutes = routeur;
