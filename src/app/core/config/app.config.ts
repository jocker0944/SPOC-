/**
 * Configuration globale de l'application
 */
export const APP_CONFIG = {
  // Informations de l'application
  APP_NAME: 'SPOC Technologies & Services',
  APP_VERSION: '1.0.0',
  APP_DESCRIPTION: 'Plateforme de helpdesk professionnelle',
  
  // Configuration des délais (en millisecondes)
  DELAYS: {
    API_SIMULATION: 800,
    TOAST_DURATION: 3000,
    LOADING_MIN_DURATION: 500,
    DEBOUNCE_TIME: 300,
  },
  
  // Configuration de l'interface utilisateur
  UI: {
    ITEMS_PER_PAGE: 10,
    MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
    SUPPORTED_FILE_TYPES: ['.pdf', '.doc', '.docx', '.jpg', '.jpeg', '.png'],
    MOBILE_BREAKPOINT: 768,
  },
  
  // Configuration des rôles
  ROLES: {
    ADMIN: 'administrateur',
    CLIENT: 'client',
    AGENT: 'agent',
    // RESPONSIBLE supprimé
  } as const,
  
  // Routes par rôle
  ROLE_ROUTES: {
    administrateur: '/admin',
    client: '/client',
    agent: '/agent',
    // responsable route supprimée
  } as const,
  
  // Configuration des statuts de tickets
  TICKET_STATUS: {
    OPEN: 'Ouvert',
    IN_PROGRESS: 'En cours',
    RESOLVED: 'Résolu',
    CLOSED: 'Fermé',
  } as const,
  
  // Configuration des priorités
  TICKET_PRIORITIES: {
    LOW: 'Faible',
    MEDIUM: 'Moyenne',
    HIGH: 'Élevée',
    CRITICAL: 'Critique',
  } as const,
  
  // Messages d'erreur communs
  ERROR_MESSAGES: {
    NETWORK_ERROR: 'Erreur de connexion. Veuillez réessayer.',
    UNAUTHORIZED: 'Vous n\'êtes pas autorisé à effectuer cette action.',
    NOT_FOUND: 'La ressource demandée n\'a pas été trouvée.',
    VALIDATION_ERROR: 'Veuillez vérifier les informations saisies.',
    GENERIC_ERROR: 'Une erreur inattendue s\'est produite.',
  } as const,
  
  // Configuration des validations
  VALIDATION: {
    PASSWORD_MIN_LENGTH: 8,
    USERNAME_MIN_LENGTH: 3,
    EMAIL_PATTERN: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    PHONE_PATTERN: /^(\+33|0)[1-9](\d{8})$/,
  } as const,
} as const;

/**
 * Types dérivés de la configuration
 */
export type UserRole = keyof typeof APP_CONFIG.ROLE_ROUTES;
export type TicketStatus = typeof APP_CONFIG.TICKET_STATUS[keyof typeof APP_CONFIG.TICKET_STATUS];
export type TicketPriority = typeof APP_CONFIG.TICKET_PRIORITIES[keyof typeof APP_CONFIG.TICKET_PRIORITIES];
