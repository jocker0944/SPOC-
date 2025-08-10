/**
 * Modèle représentant un ticket dans le système de helpdesk
 */
export interface Ticket {
  id: number;
  titre: string;
  description: string;
  dateCreation: Date;
  dateModification?: Date;
  dateCloture?: Date;
  statutId: number;
  prioriteId?: number;
  departementId: number;
  clientId: number;
  agentId?: number;
  etiquettes: number[];
  pieceJointes?: PieceJointe[];
  commentaires?: Commentaire[];
}

/**
 * Modèle représentant le statut d'un ticket
 */
export interface Statut {
  id: number;
  nom: string;
  description?: string;
  couleur: string;
  ordre: number;
  final: boolean;
}

/**
 * Modèle représentant la priorité d'un ticket
 */
export interface Priorite {
  id: number;
  nom: string;
  description?: string;
  couleur: string;
  niveau: number;
  icone: string;
}

/**
 * Modèle représentant un département/service
 */
export interface Departement {
  id: number;
  nom: string;
  description?: string;
  // responsableId supprimé
}

/**
 * Modèle représentant une étiquette pour catégoriser les tickets
 */
export interface Etiquette {
  id: number;
  nom: string;
  description?: string;
  couleur: string;
}

/**
 * Modèle représentant une pièce jointe associée à un ticket
 */
export interface PieceJointe {
  id: number;
  ticketId: number;
  nom: string;
  type: string;
  taille: number;
  url: string;
  dateAjout: Date;
  utilisateurId: number;
}

/**
 * Modèle représentant un commentaire sur un ticket
 */
export interface Commentaire {
  id: number;
  ticketId: number;
  contenu: string;
  dateCreation: Date;
  utilisateurId: number;
  utilisateurNom?: string; // Nom complet de l'utilisateur (prénom + nom)
  utilisateurRole?: string; // Rôle de l'utilisateur (client, agent, administrateur)
  pieceJointes?: PieceJointe[];
}

/**
 * Modèle représentant un modèle de réponse prédéfini
 */
export interface ModeleReponse {
  id: number;
  titre: string;
  contenu: string;
  dateCreation: Date;
  utilisateurId: number;
}

/**
 * Modèle représentant un agent du service client
 */
export interface Agent {
  id: number;
  nom: string;
  email: string;
  departementId: number;
  role: string;
}
