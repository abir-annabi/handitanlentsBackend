import "dotenv/config";
import * as bcrypt from "bcrypt";
import { db } from "../src/db";
import { utilisateurTable } from "../src/db/schema";
import { RoleUtilisateur, StatutUtilisateur, GenreUtilisateur } from "../src/types/enums";

async function creerAdmin() {
  try {
    const email = "admin@handitalents.com";
    const motDePasse = "Admin123!"; // Changez ce mot de passe
    
    // Hasher le mot de passe
    const mdpHashe = await bcrypt.hash(motDePasse, 10);
    
    // Insérer l'admin dans la base de données
    const [admin] = await db
      .insert(utilisateurTable)
      .values({
        nom: "Administrateur",
        email: email,
        mdp: mdpHashe,
        telephone: "00000000",
        addresse: "Tunis",
        role: RoleUtilisateur.ADMIN,
        statut: StatutUtilisateur.ACTIF,
        genre: GenreUtilisateur.HOMME,
      })
      .returning();
    
    console.log("✅ Administrateur créé avec succès!");
    console.log("📧 Email:", email);
    console.log("🔑 Mot de passe:", motDePasse);
    console.log("⚠️  N'oubliez pas de changer le mot de passe après la première connexion!");
    
    process.exit(0);
  } catch (erreur: any) {
    if (erreur.code === "23505") {
      console.error("❌ Un utilisateur avec cet email existe déjà.");
    } else {
      console.error("❌ Erreur lors de la création de l'admin:", erreur.message);
    }
    process.exit(1);
  }
}

creerAdmin();
