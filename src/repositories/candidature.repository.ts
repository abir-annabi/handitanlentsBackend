import { and, desc, eq, gte, lte, sql } from "drizzle-orm";
import { db } from "../db";
import { 
  candidatureTable, 
  candidatTable,
  offreEmploiTable,
  entrepriseTable,
  utilisateurTable 
} from "../db/schema";
import { PostulerDto, ModifierStatutCandidatureDto, FiltreCandidatureDto } from "../dto/candidature.dto";

export class CandidatureRepository {
  async postuler(idCandidat: string, donnees: PostulerDto) {
    // Vérifier si candidature existe déjà
    const candidatureExistante = await db
      .select()
      .from(candidatureTable)
      .where(
        and(
          eq(candidatureTable.id_candidat, idCandidat),
          eq(candidatureTable.id_offre, donnees.id_offre)
        )
      );

    if (candidatureExistante.length > 0) {
      throw new Error("Vous avez déjà postulé à cette offre");
    }

    const [candidature] = await db
      .insert(candidatureTable)
      .values({
        id_candidat: idCandidat,
        id_offre: donnees.id_offre,
        lettre_motivation: donnees.lettre_motivation,
        cv_url: donnees.cv_url,
      })
      .returning();

    return candidature;
  }

  async obtenirCandidaturesCandidat(idCandidat: string) {
    return await db
      .select({
        candidature: candidatureTable,
        offre: {
          titre: offreEmploiTable.titre,
          localisation: offreEmploiTable.localisation,
          type_poste: offreEmploiTable.type_poste,
        },
        entreprise: {
          nom: entrepriseTable.nom_entreprise,
        },
      })
      .from(candidatureTable)
      .innerJoin(offreEmploiTable, eq(candidatureTable.id_offre, offreEmploiTable.id))
      .innerJoin(entrepriseTable, eq(offreEmploiTable.id_entreprise, entrepriseTable.id))
      .where(eq(candidatureTable.id_candidat, idCandidat))
      .orderBy(desc(candidatureTable.date_postulation));
  }

  async obtenirCandidaturesEntreprise(idEntreprise: string, filtres: FiltreCandidatureDto = {}) {
    const { page = 1, limit = 10, ...autresFiltres } = filtres;
    const offset = (page - 1) * limit;

    let query = db
      .select({
        candidature: candidatureTable,
        candidat: {
          nom: utilisateurTable.nom,
          email: utilisateurTable.email,
          competences: candidatTable.competences,
          experience: candidatTable.experience,
          handicap: candidatTable.handicap,
          cv_url: candidatTable.cv_url,
        },
        offre: {
          titre: offreEmploiTable.titre,
        },
      })
      .from(candidatureTable)
      .innerJoin(candidatTable, eq(candidatureTable.id_candidat, candidatTable.id))
      .innerJoin(utilisateurTable, eq(candidatTable.id_utilisateur, utilisateurTable.id_utilisateur))
      .innerJoin(offreEmploiTable, eq(candidatureTable.id_offre, offreEmploiTable.id))
      .where(eq(offreEmploiTable.id_entreprise, idEntreprise))
      .orderBy(desc(candidatureTable.date_postulation))
      .limit(limit)
      .offset(offset);

    // Appliquer les filtres
    const conditions = [];
    
    if (autresFiltres.statut) {
      conditions.push(eq(candidatureTable.statut, autresFiltres.statut as any));
    }
    
    if (autresFiltres.score_min) {
      conditions.push(gte(candidatureTable.score_test, autresFiltres.score_min));
    }
    
    if (autresFiltres.score_max) {
      conditions.push(lte(candidatureTable.score_test, autresFiltres.score_max));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    return await query;
  }

  async modifierStatutCandidature(id: string, donnees: ModifierStatutCandidatureDto) {
    const [candidature] = await db
      .update(candidatureTable)
      .set({
        ...donnees,
        updated_at: new Date(),
      })
      .where(eq(candidatureTable.id, id))
      .returning();

    return candidature;
  }

  async obtenirCandidatureParId(id: string) {
    const [candidature] = await db
      .select({
        candidature: candidatureTable,
        candidat: {
          nom: utilisateurTable.nom,
          email: utilisateurTable.email,
          telephone: utilisateurTable.telephone,
          competences: candidatTable.competences,
          experience: candidatTable.experience,
          handicap: candidatTable.handicap,
          cv_url: candidatTable.cv_url,
        },
        offre: {
          titre: offreEmploiTable.titre,
          description: offreEmploiTable.description,
        },
        entreprise: {
          nom: entrepriseTable.nom_entreprise,
        },
      })
      .from(candidatureTable)
      .innerJoin(candidatTable, eq(candidatureTable.id_candidat, candidatTable.id))
      .innerJoin(utilisateurTable, eq(candidatTable.id_utilisateur, utilisateurTable.id_utilisateur))
      .innerJoin(offreEmploiTable, eq(candidatureTable.id_offre, offreEmploiTable.id))
      .innerJoin(entrepriseTable, eq(offreEmploiTable.id_entreprise, entrepriseTable.id))
      .where(eq(candidatureTable.id, id));

    return candidature;
  }

  async obtenirStatistiquesEntreprise(idEntreprise: string) {
    const stats = await db
      .select({
        statut: candidatureTable.statut,
        count: sql<number>`count(*)`,
      })
      .from(candidatureTable)
      .innerJoin(offreEmploiTable, eq(candidatureTable.id_offre, offreEmploiTable.id))
      .where(eq(offreEmploiTable.id_entreprise, idEntreprise))
      .groupBy(candidatureTable.statut);

    return stats;
  }
}