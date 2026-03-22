import { FavorisRepository } from "../repositories/favoris.repository";
import { OffreEmploiRepository } from "../repositories/offre-emploi.repository";
import { ErreurApi } from "../utils/erreur-api";

export class FavorisService {
  private favorisRepository = new FavorisRepository();
  private offreRepository = new OffreEmploiRepository();

  async ajouterFavori(idCandidat: string, idOffre: string) {
    try {
      // Vérifier que l'offre existe
      const offre = await this.offreRepository.obtenirOffreParId(idOffre);
      if (!offre) {
        throw new ErreurApi(404, "Offre d'emploi non trouvée");
      }

      return await this.favorisRepository.ajouterFavori(idCandidat, idOffre);
    } catch (error) {
      if (error instanceof ErreurApi) throw error;
      throw new ErreurApi(500, `Erreur lors de l'ajout aux favoris: ${error.message}`);
    }
  }

  async retirerFavori(idCandidat: string, idOffre: string) {
    try {
      await this.favorisRepository.retirerFavori(idCandidat, idOffre);
    } catch (error) {
      throw new ErreurApi(500, `Erreur lors de la suppression des favoris: ${error.message}`);
    }
  }

  async obtenirFavorisCandidat(idCandidat: string) {
    try {
      return await this.favorisRepository.obtenirFavorisCandidat(idCandidat);
    } catch (error) {
      throw new ErreurApi(500, `Erreur lors de la récupération des favoris: ${error.message}`);
    }
  }

  async verifierFavori(idCandidat: string, idOffre: string) {
    try {
      return await this.favorisRepository.verifierFavori(idCandidat, idOffre);
    } catch (error) {
      throw new ErreurApi(500, `Erreur lors de la vérification des favoris: ${error.message}`);
    }
  }
}