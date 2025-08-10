/**
 * Modèle représentant un utilisateur du système
 */
export interface User {
  id: number;
  username: string;
  email: string;
  password?: string; // Optionnel car on ne stocke pas le mot de passe côté client après l'authentification
  role: 'administrateur' | 'client' | 'agent';
  nom: string;
  prenom: string;
  departementId: number | null;
  dateCreation?: Date;
  dateModification?: Date;
  telephone?: string;
  adresse?: string;
  avatar?: string;
}

/**
 * Modèle représentant un rôle utilisateur avec ses permissions
 */
export interface Role {
  id: number;
  nom: string;
  description: string;
  permissions: Permission[];
  nombreUtilisateurs: number;
  isSystem: boolean;
}

/**
 * Modèle représentant une permission dans le système
 */
export interface Permission {
  id: number;
  nom: string;
  libelle: string;  // Nom affiché à l'utilisateur
  description?: string;
  code: string;
  groupe: string;
}
