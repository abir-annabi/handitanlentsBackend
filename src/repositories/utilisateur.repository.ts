import { and, eq } from "drizzle-orm";
import { db } from "../db";
import { candidatTable, entrepriseTable, utilisateurTable } from "../db/schema";
import { StatutUtilisateur } from "../types/enums";

export class UtilisateurRepository {
  async creer(donnees: typeof utilisateurTable.$inferInsert) {
    const [utilisateur] = await db.insert(utilisateurTable).values(donnees).returning();
    return utilisateur;
  }

  async trouverParEmail(email: string) {
    const [utilisateur] = await db.select().from(utilisateurTable).where(eq(utilisateurTable.email, email));
    return utilisateur ?? null;
  }

  async trouverParTokenActivation(token_activation: string) {
    const [utilisateur] = await db
      .select()
      .from(utilisateurTable)
      .where(eq(utilisateurTable.token_activation, token_activation));

    return utilisateur ?? null;
  }

  async mettreAJourStatut(id_utilisateur: string, statut: StatutUtilisateur, token_activation?: string | null) {
    const [utilisateur] = await db
      .update(utilisateurTable)
      .set({
        statut,
        token_activation,
        updated_at: new Date(),
      })
      .where(eq(utilisateurTable.id_utilisateur, id_utilisateur))
      .returning();

    return utilisateur ?? null;
  }

  async viderTokenActivation(id_utilisateur: string) {
    const [utilisateur] = await db
      .update(utilisateurTable)
      .set({
        statut: StatutUtilisateur.ACTIF,
        token_activation: null,
        updated_at: new Date(),
      })
      .where(eq(utilisateurTable.id_utilisateur, id_utilisateur))
      .returning();

    return utilisateur ?? null;
  }

  async listerDemandesEnAttente() {
    return db
      .select({
        utilisateur: utilisateurTable,
        candidat: candidatTable,
        entreprise: entrepriseTable,
      })
      .from(utilisateurTable)
      .leftJoin(candidatTable, eq(candidatTable.id_utilisateur, utilisateurTable.id_utilisateur))
      .leftJoin(entrepriseTable, eq(entrepriseTable.id_utilisateur, utilisateurTable.id_utilisateur))
      .where(eq(utilisateurTable.statut, StatutUtilisateur.EN_ATTENTE));
  }

  async emailExiste(email: string) {
    const utilisateur = await this.trouverParEmail(email);
    return Boolean(utilisateur);
  }

  async verifierStatut(id_utilisateur: string, statut: StatutUtilisateur) {
    const [utilisateur] = await db
      .select()
      .from(utilisateurTable)
      .where(and(eq(utilisateurTable.id_utilisateur, id_utilisateur), eq(utilisateurTable.statut, statut)));

    return utilisateur ?? null;
  }
}
