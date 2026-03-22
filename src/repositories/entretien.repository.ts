import { desc, eq } from "drizzle-orm";
import { db } from "../db";
import { 
  entretienTable, 
  candidatureTable,
  candidatTable,
  offreEmploiTable,
  entrepriseTable,
  utilisateurTable 
} from "../db/schema";
import { PlanifierEntretienDto, ModifierEntretienDto } from "../dto/entretien.dto";

export class EntretienRepository {
  async planifierEntretien(donnees: PlanifierEntretienDto) {
    const [entretien] = await db
      .insert(entretienTable)
      .values(donnees)
      .returning();

    return entretien;
  }

  async obtenirEntretiensEntreprise(idEntreprise: string) {
    return await db
      .select({
        entretien: entretienTable,
        candidature: {
          id: candidatureTable.id,
          statut: candidatureTable.statut,
        },
        candidat: {
          nom: utilisateurTable.nom,
          email: utilisateurTable.email,
          telephone: utilisateurTable.telephone,
        },
        offre: {
          titre: offreEmploiTable.titre,
        },
      })
      .from(entretienTable)
      .innerJoin(candidatureTable, eq(entretienTable.id_candidature, candidatureTable.id))
      .innerJoin(candidatTable, eq(candidatureTable.id_candidat, candidatTable.id))
      .innerJoin(utilisateurTable, eq(candidatTable.id_utilisateur, utilisateurTable.id_utilisateur))
      .innerJoin(offreEmploiTable, eq(candidatureTable.id_offre, offreEmploiTable.id))
      .where(eq(offreEmploiTable.id_entreprise, idEntreprise))
      .orderBy(entretienTable.date_heure);
  }

  async obtenirEntretiensCandidat(idCandidat: string) {
    return await db
      .select({
        entretien: entretienTable,
        offre: {
          titre: offreEmploiTable.titre,
        },
        entreprise: {
          nom: entrepriseTable.nom_entreprise,
          contact_rh_nom: entrepriseTable.contact_rh_nom,
          contact_rh_email: entrepriseTable.contact_rh_email,
          contact_rh_telephone: entrepriseTable.contact_rh_telephone,
        },
      })
      .from(entretienTable)
      .innerJoin(candidatureTable, eq(entretienTable.id_candidature, candidatureTable.id))
      .innerJoin(offreEmploiTable, eq(candidatureTable.id_offre, offreEmploiTable.id))
      .innerJoin(entrepriseTable, eq(offreEmploiTable.id_entreprise, entrepriseTable.id))
      .where(eq(candidatureTable.id_candidat, idCandidat))
      .orderBy(entretienTable.date_heure);
  }

  async modifierEntretien(id: string, donnees: ModifierEntretienDto) {
    const [entretien] = await db
      .update(entretienTable)
      .set({
        ...donnees,
        updated_at: new Date(),
      })
      .where(eq(entretienTable.id, id))
      .returning();

    return entretien;
  }

  async obtenirEntretienParId(id: string) {
    const [entretien] = await db
      .select({
        entretien: entretienTable,
        candidature: {
          id: candidatureTable.id,
          statut: candidatureTable.statut,
        },
        candidat: {
          nom: utilisateurTable.nom,
          email: utilisateurTable.email,
          telephone: utilisateurTable.telephone,
        },
        offre: {
          titre: offreEmploiTable.titre,
        },
        entreprise: {
          nom: entrepriseTable.nom_entreprise,
        },
      })
      .from(entretienTable)
      .innerJoin(candidatureTable, eq(entretienTable.id_candidature, candidatureTable.id))
      .innerJoin(candidatTable, eq(candidatureTable.id_candidat, candidatTable.id))
      .innerJoin(utilisateurTable, eq(candidatTable.id_utilisateur, utilisateurTable.id_utilisateur))
      .innerJoin(offreEmploiTable, eq(candidatureTable.id_offre, offreEmploiTable.id))
      .innerJoin(entrepriseTable, eq(offreEmploiTable.id_entreprise, entrepriseTable.id))
      .where(eq(entretienTable.id, id));

    return entretien;
  }

  async supprimerEntretien(id: string) {
    await db.delete(entretienTable).where(eq(entretienTable.id, id));
  }
}