import { Injectable, signal } from '@angular/core';
import { Observable, of, delay, throwError, Subject } from 'rxjs';
import { Role, Permission, User } from '../models/user.model';

// Interface pour la création/modification d'un rôle
export interface RoleCreateUpdate {
  nom: string;
  description?: string;
  permissionsIds: number[];
}

// Interface pour la création/modification d'un utilisateur
export interface UserCreateUpdate {
  username: string;
  email: string;
  roleId?: number;
  nom: string;
  prenom: string;
  departementId?: number | null;
  telephone?: string;
}

@Injectable({
  providedIn: 'root'
})
export class UserService {
  // Subject pour notifier les modifications d'utilisateurs
  private _userUpdated = new Subject<void>();
  
  // Observable exposé publiquement pour les mises à jour
  readonly userUpdated$ = this._userUpdated.asObservable();
  
  private mockRoles: Role[] = [
    {
      id: 1,
      nom: 'Administrateur',
      description: 'Accès complet au système',
      permissions: [
        { id: 1, nom: 'view_all_tickets', libelle: 'Voir tous les tickets', description: 'Permet de voir tous les tickets', code: 'VIEW_ALL_TICKETS', groupe: 'Tickets' },
        { id: 2, nom: 'manage_users', libelle: 'Gérer les utilisateurs', description: 'Permet de gérer tous les utilisateurs', code: 'MANAGE_USERS', groupe: 'Administration' },
        { id: 3, nom: 'manage_settings', libelle: 'Gérer les paramètres', description: 'Permet de gérer les paramètres système', code: 'MANAGE_SETTINGS', groupe: 'Administration' }
      ],
      nombreUtilisateurs: 2,
      isSystem: true
    },
    {
      id: 2,
      nom: 'Agent',
      description: 'Accès pour traiter les tickets',
      permissions: [
        { id: 1, nom: 'view_all_tickets', libelle: 'Voir tous les tickets', description: 'Permet de voir tous les tickets', code: 'VIEW_ALL_TICKETS', groupe: 'Tickets' },
        { id: 4, nom: 'edit_tickets', libelle: 'Modifier tickets', description: 'Permet de modifier les tickets assignés', code: 'EDIT_ASSIGNED_TICKETS', groupe: 'Tickets' }
      ],
      nombreUtilisateurs: 5,
      isSystem: true
    },
    {
      id: 4,
      nom: 'Ancien responsable (désactivé)',
      description: 'Accès pour superviser les agents et les tickets',
      permissions: [
        { id: 1, nom: 'view_all_tickets', libelle: 'Voir tous les tickets', description: 'Permet de voir tous les tickets', code: 'VIEW_ALL_TICKETS', groupe: 'Tickets' },
        { id: 4, nom: 'edit_tickets', libelle: 'Modifier tickets', description: 'Permet de modifier les tickets assignés', code: 'EDIT_ASSIGNED_TICKETS', groupe: 'Tickets' },
        { id: 8, nom: 'assign_tickets', libelle: 'Assigner tickets', description: 'Permet d\'assigner des tickets à des agents', code: 'ASSIGN_TICKETS', groupe: 'Tickets' },
        { id: 10, nom: 'view_statistics', libelle: 'Voir statistiques', description: 'Permet de voir les statistiques du système', code: 'VIEW_STATISTICS', groupe: 'Rapports' }
      ],
      nombreUtilisateurs: 3,
      isSystem: true
    },
    {
      id: 3,
      nom: 'Client',
      description: 'Accès limité pour soumission et suivi des tickets',
      permissions: [
        { id: 13, nom: 'submit_ticket', libelle: 'Soumettre tickets', description: 'Permet de soumettre des tickets', code: 'SUBMIT_TICKET', groupe: 'Tickets' },
        { id: 14, nom: 'view_own_tickets', libelle: 'Voir ses tickets', description: 'Permet de voir ses propres tickets', code: 'VIEW_OWN_TICKETS', groupe: 'Tickets' }
      ],
      nombreUtilisateurs: 20,
      isSystem: true
    }
  ];

  private mockPermissions: Permission[] = [
    // Tableau de bord
    { id: 1, nom: 'manage_dashboard_stats', libelle: 'Gérer les chiffres et statistiques du tableau de bord', description: 'Permet d\'accéder et gérer les statistiques du tableau de bord', code: 'MANAGE_DASHBOARD_STATS', groupe: 'Tableau de bord' },
    { id: 2, nom: 'manage_dashboard_tickets', libelle: 'Gérer les demandes (tickets) dans le tableau de bord', description: 'Permet de gérer les tickets depuis le tableau de bord', code: 'MANAGE_DASHBOARD_TICKETS', groupe: 'Tableau de bord' },
    
    // Gestion de contenu
    { id: 3, nom: 'manage_quick_responses', libelle: 'Gérer les réponses rapides enregistrées', description: 'Permet de créer et modifier les réponses rapides', code: 'MANAGE_QUICK_RESPONSES', groupe: 'Contenu' },
    
    // Administration
    { id: 4, nom: 'manage_departments', libelle: 'Gérer les services ou départements côté administration', description: 'Permet de créer, modifier et supprimer des départements', code: 'MANAGE_DEPARTMENTS', groupe: 'Administration' },
    { id: 5, nom: 'manage_labels', libelle: 'Gérer les libellés dans l\'administration', description: 'Permet de gérer les étiquettes et catégories', code: 'MANAGE_LABELS', groupe: 'Administration' },
    { id: 6, nom: 'manage_ticket_status', libelle: 'Gérer les statuts des demandes', description: 'Permet de gérer les différents statuts de tickets', code: 'MANAGE_TICKET_STATUS', groupe: 'Administration' },
    { id: 7, nom: 'manage_priorities', libelle: 'Gérer les niveaux de priorité', description: 'Permet de définir et modifier les priorités des tickets', code: 'MANAGE_PRIORITIES', groupe: 'Administration' },
    { id: 8, nom: 'manage_user_roles', libelle: 'Gérer les rôles attribués aux utilisateurs', description: 'Permet d\'assigner des rôles aux utilisateurs', code: 'MANAGE_USER_ROLES', groupe: 'Administration' },
    { id: 9, nom: 'manage_roles', libelle: 'Gérer les rôles des utilisateurs', description: 'Permet de créer et modifier les rôles d\'utilisateurs', code: 'MANAGE_ROLES', groupe: 'Administration' },
    { id: 10, nom: 'manage_settings', libelle: 'Gérer les paramètres généraux de l\'administration', description: 'Permet d\'accéder et modifier les paramètres système', code: 'MANAGE_SETTINGS', groupe: 'Administration' },
    
    // Tickets
    { id: 11, nom: 'view_all_tickets', libelle: 'Voir tous les tickets', description: 'Permet de voir tous les tickets', code: 'VIEW_ALL_TICKETS', groupe: 'Tickets' },
    { id: 12, nom: 'edit_tickets', libelle: 'Modifier tickets', description: 'Permet de modifier les tickets assignés', code: 'EDIT_ASSIGNED_TICKETS', groupe: 'Tickets' },
    { id: 13, nom: 'submit_ticket', libelle: 'Soumettre tickets', description: 'Permet de soumettre des tickets', code: 'SUBMIT_TICKET', groupe: 'Tickets' },
    { id: 14, nom: 'view_own_tickets', libelle: 'Voir ses tickets', description: 'Permet de voir ses propres tickets', code: 'VIEW_OWN_TICKETS', groupe: 'Tickets' },
    { id: 15, nom: 'assign_tickets', libelle: 'Assigner tickets', description: 'Permet d\'assigner des tickets à des agents', code: 'ASSIGN_TICKETS', groupe: 'Tickets' }
  ];

  private mockUsers: User[] = [
    {
      id: 1,
      username: 'admin',
      email: 'admin@helpdesk.com',
      role: 'administrateur',
      nom: 'Admin',
      prenom: 'System',
      departementId: null,
      dateCreation: new Date('2023-01-01')
    },
    {
      id: 2,
      username: 'agent1',
      email: 'agent1@helpdesk.com',
      role: 'agent',
      nom: 'Dupont',
      prenom: 'Jean',
      departementId: 1,
      dateCreation: new Date('2023-01-02')
    },
    {
      id: 3,
      username: 'client1',
      email: 'client1@company.com',
      role: 'client',
      nom: 'Martin',
      prenom: 'Sophie',
      departementId: 2,
      dateCreation: new Date('2023-01-03')
    }
  ];

  constructor() { }


  /**
   * Récupère la liste de tous les rôles
   */
  getRoles(): Observable<Role[]> {
    return of(this.mockRoles).pipe(delay(500));
  }

  /**
   * Récupère un rôle par son ID
   * @param id Identifiant du rôle
   */
  getRole(id: number): Observable<Role | null> {
    const role = this.mockRoles.find(role => role.id === id);
    return of(role || null).pipe(delay(300));
  }

  /**
   * Récupère toutes les permissions disponibles dans le système
   */
  getPermissions(): Observable<Permission[]> {
    return of(this.mockPermissions).pipe(delay(300));
  }

  /**
   * Récupère tous les utilisateurs
   */
  getUsers(): Observable<User[]> {
    return of(this.mockUsers).pipe(delay(500));
  }

  /**
   * Crée un nouveau rôle
   * @param roleData Données du nouveau rôle
   */
  createRole(roleData: RoleCreateUpdate): Observable<Role> {
    // Vérifier si le nom est déjà utilisé
    const existingRole = this.mockRoles.find(role => 
      role.nom.toLowerCase() === roleData.nom.toLowerCase());
      
    if (existingRole) {
      return throwError(() => new Error('Un rôle avec ce nom existe déjà'));
    }
    
    // Créer le nouveau rôle
    const newRole: Role = {
      id: Math.max(...this.mockRoles.map(role => role.id)) + 1,
      nom: roleData.nom,
      description: roleData.description || '',
      permissions: this.mockPermissions.filter(p => 
        roleData.permissionsIds.includes(p.id)
      ),
      nombreUtilisateurs: 0,
      isSystem: false
    };
    
    this.mockRoles.push(newRole);
    return of(newRole).pipe(delay(500));
  }

  /**
   * Met à jour un rôle existant
   * @param id Identifiant du rôle à mettre à jour
   * @param roleData Nouvelles données du rôle
   */
  updateRole(id: number, roleData: RoleCreateUpdate): Observable<Role> {
    const roleIndex = this.mockRoles.findIndex(role => role.id === id);
    
    // Vérifier si le rôle existe
    if (roleIndex === -1) {
      return throwError(() => new Error('Rôle non trouvé'));
    }
    
    const role = this.mockRoles[roleIndex];
    
    // Vérifier si c'est un rôle système (restrictions spéciales)
    if (role.isSystem && roleData.nom !== role.nom) {
      return throwError(() => new Error('Impossible de modifier le nom d\'un rôle système'));
    }
    
    // Vérifier si le nouveau nom n'est pas déjà utilisé par un autre rôle
    const nameExists = this.mockRoles.some(r => 
      r.id !== id && 
      r.nom.toLowerCase() === roleData.nom.toLowerCase()
    );
    
    if (nameExists) {
      return throwError(() => new Error('Un rôle avec ce nom existe déjà'));
    }
    
    // Mettre à jour le rôle
    const updatedRole: Role = {
      ...role,
      nom: roleData.nom,
      description: roleData.description || role.description,
      permissions: this.mockPermissions.filter(p => 
        roleData.permissionsIds.includes(p.id)
      )
    };
    
    this.mockRoles[roleIndex] = updatedRole;
    return of(updatedRole).pipe(delay(500));
  }

  /**
   * Supprime un rôle par son ID
   * @param id Identifiant du rôle à supprimer
   */
  deleteRole(id: number): Observable<boolean> {
    const roleIndex = this.mockRoles.findIndex(role => role.id === id);
    
    // Vérifier si le rôle existe
    if (roleIndex === -1) {
      return throwError(() => new Error('Rôle non trouvé'));
    }
    
    // Vérifier si c'est un rôle système
    if (this.mockRoles[roleIndex].isSystem) {
      return throwError(() => new Error('Impossible de supprimer un rôle système'));
    }

    // Vérifier si le rôle est utilisé par des utilisateurs
    if (this.mockRoles[roleIndex].nombreUtilisateurs > 0) {
      return throwError(() => new Error(`Impossible de supprimer un rôle utilisé par ${this.mockRoles[roleIndex].nombreUtilisateurs} utilisateur(s)`));
    }
    
    this.mockRoles = this.mockRoles.filter(role => role.id !== id);
    this.mockUsers = this.mockUsers.filter(user => user.id !== id);
    
    // Notifier que les utilisateurs ont été modifiés
    this._userUpdated.next();
    
    return of(true).pipe(delay(500));
  }

  getUserById(id: number): Observable<User | undefined> {
    const user = this.mockUsers.find(user => user.id === id);
    return of(user).pipe(delay(500));
  }

  /**
   * Crée un nouvel utilisateur
   * @param userData Données de l'utilisateur
   */
  createUser(userData: UserCreateUpdate): Observable<User> {
    // Mapper roleId vers le bon type de rôle
    let roleValue: 'administrateur' | 'client' | 'agent' = 'client'; // Par défaut
    
    if (userData.roleId) {
      switch (userData.roleId) {
        case 1:
          roleValue = 'administrateur';
          break;
        case 2:
          roleValue = 'agent';
          break;
        case 3:
          roleValue = 'client';
          break;
        // case 4 (responsable) supprimé
      }
    }

    // Création de l'utilisateur avec le bon type de rôle
    const newUser: User = {
      id: Math.max(...this.mockUsers.map(u => u.id)) + 1,
      username: userData.username,
      email: userData.email,
      nom: userData.nom,
      prenom: userData.prenom,
      departementId: userData.departementId === undefined ? null : userData.departementId,
      telephone: userData.telephone,
      dateCreation: new Date(),
      role: roleValue
    };
    
    this.mockUsers.push(newUser);
    // Notifier que les utilisateurs ont été modifiés
    this._userUpdated.next();
    return of(newUser).pipe(delay(800));
  }

  /**
   * Met à jour un utilisateur existant
   * @param id Identifiant de l'utilisateur à mettre à jour
   * @param userData Nouvelles données de l'utilisateur
   */
  updateUser(id: number, userData: Partial<UserCreateUpdate>): Observable<User | undefined> {
    const index = this.mockUsers.findIndex(u => u.id === id);
    if (index !== -1) {
      // Mapper roleId vers le bon type de rôle si présent
      if (userData.roleId) {
        let roleValue: 'administrateur' | 'client' | 'agent' = 'client';
        
        switch (userData.roleId) {
          case 1:
            roleValue = 'administrateur';
            break;
          case 2:
            roleValue = 'agent';
            break;
          case 3:
            roleValue = 'client';
            break;
          case 4:
            // rôle responsable supprimé
            break;
        }
        
        // Remplacer roleId par la valeur du rôle
        const userDataWithRole = { ...userData, role: roleValue };
        delete (userDataWithRole as any).roleId;
        
        this.mockUsers[index] = { ...this.mockUsers[index], ...userDataWithRole };
      } else {
        this.mockUsers[index] = { ...this.mockUsers[index], ...userData };
      }
      
      return of(this.mockUsers[index]).pipe(delay(800));
    }
    return of(undefined).pipe(delay(800));
  }

  /**
   * Récupère la liste des agents disponibles
   * @returns Observable contenant la liste des utilisateurs avec le rôle 'agent'
   */
  getAgents(): Observable<User[]> {
    const agents = this.mockUsers.filter(user => user.role === 'agent');
    return of(agents).pipe(delay(500));
  }
}
