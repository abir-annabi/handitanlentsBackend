// DTOs pour les profils utilisateurs

export interface ProfilCandidatDto {
  nom: string;
  email: string;
  telephone: string;
  addresse: string;
  competences?: string[];
  experience?: string;
  formation?: string;
  handicap?: string;
  disponibilite?: string;
  salaire_souhaite?: string;
  // Champs existants du candidat
  type_handicap?: string;
  num_carte_handicap?: string;
  date_expiration_carte_handicap?: string;
  niveau_academique?: string;
  description?: string;
  secteur?: string;
  type_licence?: string;
  preference_communication?: string;
  age?: number;
}

export interface ProfilEntrepriseDto {
  nom: string;
  email: string;
  telephone: string;
  addresse: string;
  nom_entreprise?: string;
  secteur_activite?: string;
  taille_entreprise?: string;
  siret?: string;
  site_web?: string;
  description?: string;
  politique_handicap?: string;
  contact_rh_nom?: string;
  contact_rh_email?: string;
  contact_rh_telephone?: string;
  // Champs existants de l'entreprise
  patente?: string;
  rne?: string;
  url_site?: string;
  date_fondation?: string;
  nbr_employe?: number;
  nbr_employe_handicape?: number;
}

export interface ProfilAdminDto {
  nom: string;
  email: string;
  telephone: string;
  addresse: string;
  poste?: string;
  departement?: string;
  date_embauche?: string;
  permissions?: string[];
  notifications_email?: boolean;
  notifications_sms?: boolean;
}

export interface ReponseProfilDto {
  message: string;
  donnees?: any;
}