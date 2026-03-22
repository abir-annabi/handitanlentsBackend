import { Router } from "express";
import { AdminCandidatureController } from "../controllers/admin-candidature.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { roleMiddleware } from "../middleware/role.middleware";
import { RoleUtilisateur } from "../types/enums";

const router = Router();
const adminCandidatureController = new AdminCandidatureController();

router.use(authMiddleware);
router.use(roleMiddleware([RoleUtilisateur.ADMIN]));

// Supervision des candidatures
router.get("/candidatures/toutes", adminCandidatureController.obtenirToutesCandidatures);
router.get("/candidatures/statistiques-globales", adminCandidatureController.obtenirStatistiquesGlobales);
router.put("/candidatures/:id/override-statut", adminCandidatureController.modifierStatutAdmin);
router.post("/candidatures/:id/bloquer", adminCandidatureController.bloquerCandidature);

// Monitoring du workflow
router.get("/workflow-recrutement", adminCandidatureController.obtenirWorkflowRecrutement);

// Sécurité et conformité
router.get("/detection-abus", adminCandidatureController.detecterAbus);

export default router;