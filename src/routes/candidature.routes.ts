import { Router } from "express";
import { CandidatureController } from "../controllers/candidature.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { roleMiddleware } from "../middleware/role.middleware";
import { RoleUtilisateur } from "../types/enums";

const router = Router();
const candidatureController = new CandidatureController();

router.use(authMiddleware);

// Routes pour les candidats
router.post("/postuler", roleMiddleware([RoleUtilisateur.CANDIDAT]), candidatureController.postuler);
router.get("/mes-candidatures", roleMiddleware([RoleUtilisateur.CANDIDAT]), candidatureController.obtenirMesCandidatures);

// Routes pour les entreprises
router.get("/entreprise", roleMiddleware([RoleUtilisateur.ENTREPRISE]), candidatureController.obtenirCandidaturesEntreprise);
router.put("/:id/statut", roleMiddleware([RoleUtilisateur.ENTREPRISE]), candidatureController.modifierStatut);
router.post("/:id/shortlist", roleMiddleware([RoleUtilisateur.ENTREPRISE]), candidatureController.shortlister);
router.post("/:id/refuser", roleMiddleware([RoleUtilisateur.ENTREPRISE]), candidatureController.refuser);
router.post("/:id/accepter", roleMiddleware([RoleUtilisateur.ENTREPRISE]), candidatureController.accepter);
router.get("/statistiques", roleMiddleware([RoleUtilisateur.ENTREPRISE]), candidatureController.obtenirStatistiques);

export default router;