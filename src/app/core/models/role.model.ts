export interface Permission {
  id: number;
  code: string;
  nom: string;
  description: string;
  module: string;
  actif: boolean;
  ordre?: number;
}

export interface Role {
  id: number;
  nom: string;
  description: string;
  code: string;
  actif: boolean;
  permissions: Permission[];
  dateCreation: Date;
  dateModification?: Date;
  creePar?: number;
  modifiePar?: number;
}

export interface RolePermission {
  roleId: number;
  permissionId: number;
  actif: boolean;
}

// Codes des permissions disponibles dans le système
export enum PermissionCode {
  // Tableau de bord
  DASHBOARD_STATS = 'dashboard.stats',
  DASHBOARD_TICKETS = 'dashboard.tickets',
  
  // Réponses rapides
  QUICK_RESPONSES = 'quick.responses',
  
  // Administration
  ADMIN_DEPARTMENTS = 'admin.departments',
  ADMIN_LABELS = 'admin.labels',
  ADMIN_STATUS = 'admin.status',
  ADMIN_PRIORITIES = 'admin.priorities',
  ADMIN_USER_ROLES = 'admin.user_roles',
  ADMIN_ROLES = 'admin.roles',
  ADMIN_SETTINGS = 'admin.settings'
}

// Permissions par défaut du système
export const DEFAULT_PERMISSIONS: Omit<Permission, 'id'>[] = [
  {
    code: PermissionCode.DASHBOARD_STATS,
    nom: 'Gérer les chiffres et statistiques du tableau de bord',
    description: 'Permet de visualiser et gérer les statistiques du tableau de bord',
    module: 'dashboard',
    actif: true,
    ordre: 1
  },
  {
    code: PermissionCode.DASHBOARD_TICKETS,
    nom: 'Gérer les demandes (tickets) dans le tableau de bord',
    description: 'Permet de gérer les tickets depuis le tableau de bord',
    module: 'dashboard',
    actif: true,
    ordre: 2
  },
  {
    code: PermissionCode.QUICK_RESPONSES,
    nom: 'Gérer les réponses rapides enregistrées',
    description: 'Permet de créer, modifier et supprimer les réponses rapides',
    module: 'responses',
    actif: true,
    ordre: 3
  },
  {
    code: PermissionCode.ADMIN_DEPARTMENTS,
    nom: 'Gérer les services ou départements côté administration',
    description: 'Permet de gérer les départements dans l\'administration',
    module: 'admin',
    actif: true,
    ordre: 4
  },
  {
    code: PermissionCode.ADMIN_LABELS,
    nom: 'Gérer les libellés dans l\'administration',
    description: 'Permet de gérer les étiquettes/libellés',
    module: 'admin',
    actif: true,
    ordre: 5
  },
  {
    code: PermissionCode.ADMIN_STATUS,
    nom: 'Gérer les statuts des demandes',
    description: 'Permet de gérer les statuts des tickets',
    module: 'admin',
    actif: true,
    ordre: 6
  },
  {
    code: PermissionCode.ADMIN_PRIORITIES,
    nom: 'Gérer les niveaux de priorité',
    description: 'Permet de gérer les priorités des tickets',
    module: 'admin',
    actif: true,
    ordre: 7
  },
  {
    code: PermissionCode.ADMIN_USER_ROLES,
    nom: 'Gérer les rôles attribués aux utilisateurs',
    description: 'Permet d\'attribuer des rôles aux utilisateurs',
    module: 'admin',
    actif: true,
    ordre: 8
  },
  {
    code: PermissionCode.ADMIN_ROLES,
    nom: 'Gérer les rôles des utilisateurs',
    description: 'Permet de créer, modifier et supprimer les rôles',
    module: 'admin',
    actif: true,
    ordre: 9
  },
  {
    code: PermissionCode.ADMIN_SETTINGS,
    nom: 'Gérer les paramètres généraux de l\'administration',
    description: 'Permet de modifier les paramètres du système',
    module: 'admin',
    actif: true,
    ordre: 10
  }
];
