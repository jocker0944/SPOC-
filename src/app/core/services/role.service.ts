import { Injectable, signal } from '@angular/core';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { delay, map } from 'rxjs/operators';
import { Role, Permission, DEFAULT_PERMISSIONS, PermissionCode } from '../models/role.model';

@Injectable({
  providedIn: 'root'
})
export class RoleService {
  private rolesSubject = new BehaviorSubject<Role[]>([]);
  private permissionsSubject = new BehaviorSubject<Permission[]>([]);
  
  // Signals pour une utilisation réactive
  roles = signal<Role[]>([]);
  permissions = signal<Permission[]>([]);
  
  // ID auto-incrémenté pour les nouveaux rôles
  private lastRoleId = 4;
  private lastPermissionId = 10;

  // Données initiales pour simuler une API
  private initialPermissions: Permission[] = DEFAULT_PERMISSIONS.map((perm, index) => ({
    id: index + 1,
    ...perm
  }));

  // Clé pour le localStorage
  private readonly STORAGE_KEY = 'spoc_roles_data';

  private initialRoles: Role[] = [
    {
      id: 1,
      nom: 'Administrateur',
      description: 'Accès complet à toutes les fonctionnalités du système',
      code: 'admin',
      actif: true,
      permissions: this.initialPermissions, // Admin a toutes les permissions
      dateCreation: new Date('2024-01-01'),
      creePar: 1
    },
    // Rôle responsable supprimé
    {
      id: 3,
      nom: 'Agent',
      description: 'Accès limité aux tickets et fonctionnalités de base',
      code: 'agent',
      actif: true,
      permissions: [
        this.initialPermissions[0], // dashboard.stats
        this.initialPermissions[1], // dashboard.tickets
        this.initialPermissions[2]  // quick.responses
      ],
      dateCreation: new Date('2024-01-01'),
      creePar: 1
    },
    {
      id: 4,
      nom: 'Client',
      description: 'Accès aux fonctionnalités client uniquement',
      code: 'client',
      actif: true,
      permissions: [
        this.initialPermissions[1] // dashboard.tickets seulement
      ],
      dateCreation: new Date('2024-01-01'),
      creePar: 1
    }
  ];

  constructor() {
    console.log('🚀 RoleService initialisé - NOUVEAU SYSTÈME');
    console.log('📍 Vérification localStorage...');
    this.loadInitialData();
  }

  private loadInitialData(): void {
    // Charger depuis localStorage ou utiliser les données initiales
    const savedRoles = this.loadFromStorage();
    const rolesToUse = savedRoles.length > 0 ? savedRoles : this.initialRoles;
    
    this.permissionsSubject.next(this.initialPermissions);
    this.permissions.set(this.initialPermissions);
    
    this.rolesSubject.next(rolesToUse);
    this.roles.set(rolesToUse);
    
    console.log('📋 Rôles chargés:', rolesToUse);
    console.log('💾 Données localStorage disponibles:', savedRoles.length > 0);
  }

  /**
   * Charge les rôles depuis le localStorage
   */
  private loadFromStorage(): Role[] {
    try {
      const savedData = localStorage.getItem(this.STORAGE_KEY);
      if (savedData) {
        const roles = JSON.parse(savedData) as Role[];
        // Convertir les dates string en objets Date
        roles.forEach(role => {
          role.dateCreation = new Date(role.dateCreation);
          if (role.dateModification) {
            role.dateModification = new Date(role.dateModification);
          }
        });
        console.log('Rôles chargés depuis localStorage:', roles);
        return roles;
      }
    } catch (error) {
      console.error('Erreur lors du chargement depuis localStorage:', error);
    }
    return [];
  }

  /**
   * Sauvegarde les rôles dans le localStorage
   */
  private saveToStorage(roles: Role[]): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(roles));
      console.log('Rôles sauvegardés dans localStorage:', roles);
    } catch (error) {
      console.error('Erreur lors de la sauvegarde dans localStorage:', error);
    }
  }

  /**
   * Récupère tous les rôles
   */
  getRoles(): Observable<Role[]> {
    return this.rolesSubject.asObservable().pipe(delay(500));
  }

  /**
   * Récupère toutes les permissions
   */
  getPermissions(): Observable<Permission[]> {
    return this.permissionsSubject.asObservable().pipe(delay(300));
  }

  /**
   * Force l'actualisation de la liste des rôles
   */
  refreshRoles(): void {
    console.log('🔄 Actualisation forcée de la liste des rôles');
    const currentRoles = this.loadFromStorage();
    const rolesToUse = currentRoles.length > 0 ? currentRoles : this.initialRoles;
    
    this.rolesSubject.next(rolesToUse);
    this.roles.set(rolesToUse);
    
    console.log('✅ Liste des rôles actualisée:', rolesToUse.length, 'rôles');
  }

  /**
   * Récupère un rôle par son ID
   */
  getRoleById(id: number): Observable<Role | null> {
    return this.rolesSubject.asObservable().pipe(
      map(roles => roles.find(role => role.id === id) || null),
      delay(300)
    );
  }

  /**
   * Crée un nouveau rôle
   */
  createRole(roleData: Omit<Role, 'id' | 'dateCreation' | 'dateModification'>): Observable<Role> {
    const newRole: Role = {
      ...roleData,
      id: ++this.lastRoleId,
      dateCreation: new Date(),
      creePar: 1 // TODO: Récupérer l'ID de l'utilisateur connecté
    };

    const currentRoles = this.rolesSubject.getValue();
    const updatedRoles = [...currentRoles, newRole];
    
    this.rolesSubject.next(updatedRoles);
    this.roles.set(updatedRoles);
    
    this.saveToStorage(updatedRoles);

    return of(newRole).pipe(delay(800));
  }

  /**
   * Met à jour un rôle existant
   */
  updateRole(id: number, roleData: Partial<Role>): Observable<Role> {
    const currentRoles = this.rolesSubject.getValue();
    const roleIndex = currentRoles.findIndex(role => role.id === id);
    
    if (roleIndex === -1) {
      throw new Error(`Rôle avec l'ID ${id} non trouvé`);
    }

    const updatedRole: Role = {
      ...currentRoles[roleIndex],
      ...roleData,
      id, // S'assurer que l'ID ne change pas
      dateModification: new Date(),
      modifiePar: 1 // TODO: Récupérer l'ID de l'utilisateur connecté
    };

    const updatedRoles = [...currentRoles];
    updatedRoles[roleIndex] = updatedRole;
    
    this.rolesSubject.next(updatedRoles);
    this.roles.set(updatedRoles);
    
    this.saveToStorage(updatedRoles);

    return of(updatedRole).pipe(delay(800));
  }

  /**
   * Supprime un rôle
   */
  deleteRole(id: number): Observable<boolean> {
    const currentRoles = this.rolesSubject.getValue();
    const updatedRoles = currentRoles.filter(role => role.id !== id);
    
    this.rolesSubject.next(updatedRoles);
    this.roles.set(updatedRoles);
    
    this.saveToStorage(updatedRoles);

    return of(true).pipe(delay(500));
  }

  /**
   * Met à jour les permissions d'un rôle
   */
  updateRolePermissions(roleId: number, permissionIds: number[]): Observable<Role> {
    const currentRoles = this.rolesSubject.getValue();
    const currentPermissions = this.permissionsSubject.getValue();
    const roleIndex = currentRoles.findIndex(role => role.id === roleId);
    
    if (roleIndex === -1) {
      throw new Error(`Rôle avec l'ID ${roleId} non trouvé`);
    }

    const selectedPermissions = currentPermissions.filter(perm => 
      permissionIds.includes(perm.id)
    );

    const updatedRole: Role = {
      ...currentRoles[roleIndex],
      permissions: selectedPermissions,
      dateModification: new Date(),
      modifiePar: 1 // TODO: Récupérer l'ID de l'utilisateur connecté
    };

    const updatedRoles = [...currentRoles];
    updatedRoles[roleIndex] = updatedRole;
    
    this.rolesSubject.next(updatedRoles);
    this.roles.set(updatedRoles);
    
    this.saveToStorage(updatedRoles);

    return of(updatedRole).pipe(delay(800));
  }

  /**
   * Vérifie si un utilisateur a une permission spécifique
   */
  hasPermission(userRole: string, permissionCode: string): boolean {
    const currentRoles = this.rolesSubject.getValue();
    const role = currentRoles.find(r => r.code === userRole && r.actif);
    
    if (!role) return false;
    
    return role.permissions.some(perm => 
      perm.code === permissionCode && perm.actif
    );
  }

  /**
   * Récupère les permissions d'un rôle spécifique
   */
  getRolePermissions(roleCode: string): Permission[] {
    const currentRoles = this.rolesSubject.getValue();
    const role = currentRoles.find(r => r.code === roleCode && r.actif);
    
    return role ? role.permissions.filter(perm => perm.actif) : [];
  }

  /**
   * Active ou désactive un rôle
   */
  toggleRoleStatus(id: number): Observable<Role> {
    const currentRoles = this.rolesSubject.getValue();
    const roleIndex = currentRoles.findIndex(role => role.id === id);
    
    if (roleIndex === -1) {
      throw new Error(`Rôle avec l'ID ${id} non trouvé`);
    }

    const updatedRole: Role = {
      ...currentRoles[roleIndex],
      actif: !currentRoles[roleIndex].actif,
      dateModification: new Date(),
      modifiePar: 1
    };

    const updatedRoles = [...currentRoles];
    updatedRoles[roleIndex] = updatedRole;
    
    this.rolesSubject.next(updatedRoles);
    this.roles.set(updatedRoles);
    
    this.saveToStorage(updatedRoles);

    return of(updatedRole).pipe(delay(500));
  }
}
