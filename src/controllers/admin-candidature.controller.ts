import { Request, Response } from "express";
import { CandidatureRepository } from "../repositories/candidature.repository";
import { OffreEmploiRepository } from "../repositories/offre-emploi.repository";
import { EntretienRepository } from "../repositories/entretien.repository";
import { reponseSucces, reponseErreur } from "../utils/reponse";
import { sql, eq, ne, gte } from "drizzle-orm";
import { db } from "../db";
import { 
  candidatureTable, 
  candidatTable, 
  offreEmploiTable, 
  entrepriseTable, 
  utilisateurTable 
} from "../db/schema";

export class AdminCandidatureController {
  private candidatureRepository = new CandidatureRepository();
  private offreRepository = new OffreEmploiRepository();
  private entretienRepository = new EntretienRepository();

  // GET /api/admin/candidatures/toutes
  obtenirToutesCandidatures = async (req: Request, res: Response) => {
    try {
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;
      
      // Récupérer toutes les candidatures avec détails
      const candidatures = await db.query.candidatureTable.findMany({
        with: {
          candidat: {
            with: {
              utilisateur: true
            }
          },
          offre: {
            with: {
              entreprise: {
                with: {
                  utilisateur: true
                }
              }
            }
          }
        },
        limit,
        offset: (page - 1) * limit,
        orderBy: (candidature, { desc }) => [desc(candidature.date_postulation)]
      });

      return reponseSucces(res, candidatures, "Candidatures récupérées avec succès");
    } catch (error) {
      return reponseErreur(res, 500, `Erreur lors de la récupération des candidatures: ${error.message}`);
    }
  };

  // GET /api/admin/candidatures/statistiques-globales
  obtenirStatistiquesGlobales = async (req: Request, res: Response) => {
    try {
      // Statistiques par statut
      const statsParStatut = await db
        .select({
          statut: candidatureTable.statut,
          count: sql<number>`count(*)`
        })
        .from(candidatureTable)
        .groupBy(candidatureTable.statut);

      // Taux de recrutement
      const totalCandidatures = await db
        .select({ count: sql<number>`count(*)` })
        .from(candidatureTable);

      const candidaturesAcceptees = await db
        .select({ count: sql<number>`count(*)` })
        .from(candidatureTable)
        .where(eq(candidatureTable.statut, "accepted"));

      const tauxRecrutement = totalCandidatures[0].count > 0 
        ? (candidaturesAcceptees[0].count / totalCandidatures[0].count) * 100 
        : 0;

      // Temps moyen de traitement
      const tempsMoyenTraitement = await db
        .select({
          moyenne: sql<number>`AVG(EXTRACT(EPOCH FROM (updated_at - date_postulation)) / 86400)`
        })
        .from(candidatureTable)
        .where(ne(candidatureTable.statut, "pending"));

      // Entreprises les plus actives
      const entreprisesActives = await db
        .select({
          entreprise_nom: entrepriseTable.nom_entreprise,
          nombre_offres: sql<number>`count(DISTINCT ${offreEmploiTable.id})`,
          nombre_candidatures: sql<number>`count(${candidatureTable.id})`
        })
        .from(entrepriseTable)
        .leftJoin(offreEmploiTable, eq(offreEmploiTable.id_entreprise, entrepriseTable.id))
        .leftJoin(candidatureTable, eq(candidatureTable.id_offre, offreEmploiTable.id))
        .groupBy(entrepriseTable.id, entrepriseTable.nom_entreprise)
        .orderBy(sql`count(${candidatureTable.id}) DESC`)
        .limit(10);

      const statistiques = {
        stats_par_statut: statsParStatut,
        taux_recrutement: Math.round(tauxRecrutement * 100) / 100,
        temps_moyen_traitement_jours: Math.round((tempsMoyenTraitement[0]?.moyenne || 0) * 100) / 100,
        total_candidatures: totalCandidatures[0].count,
        entreprises_actives: entreprisesActives
      };

      return reponseSucces(res, statistiques, "Statistiques récupérées avec succès");
    } catch (error) {
      return reponseErreur(res, 500, `Erreur lors de la récupération des statistiques: ${error.message}`);
    }
  };

  // PUT /api/admin/candidatures/:id/override-statut
  modifierStatutAdmin = async (req: Request, res: Response) => {
    try {
      const { statut, motif_admin } = req.body;
      
      const candidature = await this.candidatureRepository.modifierStatutCandidature(req.params.id, {
        statut,
        notes_entreprise: motif_admin ? `[ADMIN OVERRIDE] ${motif_admin}` : undefined
      });

      return reponseSucces(res, candidature, "Statut modifié par l'administrateur");
    } catch (error) {
      return reponseErreur(res, error.statusCode || 500, error.message);
    }
  };

  // POST /api/admin/candidatures/:id/bloquer
  bloquerCandidature = async (req: Request, res: Response) => {
    try {
      const { motif } = req.body;
      
      const candidature = await this.candidatureRepository.modifierStatutCandidature(req.params.id, {
        statut: "rejected",
        motif_refus: `[BLOQUÉ PAR ADMIN] ${motif}`
      });

      return reponseSucces(res, candidature, "Candidature bloquée par l'administrateur");
    } catch (error) {
      return reponseErreur(res, error.statusCode || 500, error.message);
    }
  };

  // GET /api/admin/workflow-recrutement
  obtenirWorkflowRecrutement = async (req: Request, res: Response) => {
    try {
      const periode = req.query.periode as string || "30"; // derniers 30 jours par défaut
      const dateDebut = new Date();
      dateDebut.setDate(dateDebut.getDate() - parseInt(periode));

      // Flux de candidatures par étape
      const fluxCandidatures = await db
        .select({
          date: sql<string>`DATE(date_postulation)`,
          nouvelles: sql<number>`count(*)`,
          shortlistees: sql<number>`count(CASE WHEN statut = 'shortlisted' THEN 1 END)`,
          entretiens: sql<number>`count(CASE WHEN statut = 'interview_scheduled' THEN 1 END)`,
          acceptees: sql<number>`count(CASE WHEN statut = 'accepted' THEN 1 END)`,
          refusees: sql<number>`count(CASE WHEN statut = 'rejected' THEN 1 END)`
        })
        .from(candidatureTable)
        .where(gte(candidatureTable.date_postulation, dateDebut))
        .groupBy(sql`DATE(date_postulation)`)
        .orderBy(sql`DATE(date_postulation)`);

      return reponseSucces(res, fluxCandidatures, "Workflow de recrutement récupéré");
    } catch (error) {
      return reponseErreur(res, 500, `Erreur lors de la récupération du workflow: ${error.message}`);
    }
  };

  // GET /api/admin/detection-abus
  detecterAbus = async (req: Request, res: Response) => {
    try {
      // Candidats avec trop de candidatures récentes
      const candidatsActifs = await db
        .select({
          candidat_id: candidatureTable.id_candidat,
          candidat_nom: utilisateurTable.nom,
          candidat_email: utilisateurTable.email,
          nombre_candidatures: sql<number>`count(*)`,
          derniere_candidature: sql<Date>`max(date_postulation)`
        })
        .from(candidatureTable)
        .innerJoin(candidatTable, eq(candidatureTable.id_candidat, candidatTable.id))
        .innerJoin(utilisateurTable, eq(candidatTable.id_utilisateur, utilisateurTable.id_utilisateur))
        .where(gte(candidatureTable.date_postulation, sql`NOW() - INTERVAL '7 days'`))
        .groupBy(candidatureTable.id_candidat, utilisateurTable.nom, utilisateurTable.email)
        .having(sql`count(*) > 20`) // Plus de 20 candidatures en 7 jours
        .orderBy(sql`count(*) DESC`);

      // Entreprises avec taux de refus anormalement élevé
      const entreprisesSuspectes = await db
        .select({
          entreprise_id: offreEmploiTable.id_entreprise,
          entreprise_nom: entrepriseTable.nom_entreprise,
          total_candidatures: sql<number>`count(${candidatureTable.id})`,
          candidatures_refusees: sql<number>`count(CASE WHEN ${candidatureTable.statut} = 'rejected' THEN 1 END)`,
          taux_refus: sql<number>`(count(CASE WHEN ${candidatureTable.statut} = 'rejected' THEN 1 END) * 100.0 / count(${candidatureTable.id}))`
        })
        .from(offreEmploiTable)
        .innerJoin(entrepriseTable, eq(offreEmploiTable.id_entreprise, entrepriseTable.id))
        .innerJoin(candidatureTable, eq(candidatureTable.id_offre, offreEmploiTable.id))
        .groupBy(offreEmploiTable.id_entreprise, entrepriseTable.nom_entreprise)
        .having(sql`count(${candidatureTable.id}) > 10 AND (count(CASE WHEN ${candidatureTable.statut} = 'rejected' THEN 1 END) * 100.0 / count(${candidatureTable.id})) > 90`)
        .orderBy(sql`(count(CASE WHEN ${candidatureTable.statut} = 'rejected' THEN 1 END) * 100.0 / count(${candidatureTable.id})) DESC`);

      const abus = {
        candidats_hyperactifs: candidatsActifs,
        entreprises_taux_refus_eleve: entreprisesSuspectes
      };

      return reponseSucces(res, abus, "Détection d'abus effectuée");
    } catch (error) {
      return reponseErreur(res, 500, `Erreur lors de la détection d'abus: ${error.message}`);
    }
  };
}
