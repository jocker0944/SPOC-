import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { HotToastService } from '@ngneat/hot-toast';
import { RoleService } from '../../../core/services/role.service';
import { Role, Permission } from '../../../core/models/role.model';

@Component({
  selector: 'app-roles',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatTableModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    MatChipsModule,
    MatTooltipModule,
    MatSlideToggleModule
  ],
  templateUrl: './roles.component.html',
  styleUrls: ['./roles.component.scss']
})
export class RolesComponent implements OnInit {
  private roleService = inject(RoleService);
  private router = inject(Router);
  private toast = inject(HotToastService);

  // Signaux pour la réactivité
  roles = signal<Role[]>([]);
  loading = signal<boolean>(true);
  
  // Colonnes du tableau
  displayedColumns: string[] = ['nom', 'description', 'permissions', 'actif', 'actions'];

  // Computed pour les statistiques
  totalRoles = computed(() => this.roles().length);
  activeRoles = computed(() => this.roles().filter(role => role.actif).length);
  inactiveRoles = computed(() => this.roles().filter(role => !role.actif).length);

  ngOnInit(): void {
    this.loadRoles();
  }

  /**
   * Charge la liste des rôles
   */
  loadRoles(): void {
    this.loading.set(true);
    this.roleService.getRoles().subscribe({
      next: (roles) => {
        this.roles.set(roles);
        this.loading.set(false);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des rôles:', error);
        this.toast.error('Erreur lors du chargement des rôles');
        this.loading.set(false);
      }
    });
  }

  /**
   * Active ou désactive un rôle
   */
  toggleRoleStatus(role: Role): void {
    // Empêcher la désactivation du rôle admin
    if (role.code === 'admin' && role.actif) {
      this.toast.warning('Le rôle Administrateur ne peut pas être désactivé');
      return;
    }

    this.roleService.toggleRoleStatus(role.id).subscribe({
      next: (updatedRole) => {
        const currentRoles = this.roles();
        const roleIndex = currentRoles.findIndex(r => r.id === role.id);
        if (roleIndex !== -1) {
          const updatedRoles = [...currentRoles];
          updatedRoles[roleIndex] = updatedRole;
          this.roles.set(updatedRoles);
        }
        
        const status = updatedRole.actif ? 'activé' : 'désactivé';
        this.toast.success(`Rôle ${status} avec succès`);
      },
      error: (error) => {
        console.error('Erreur lors de la modification du statut:', error);
        this.toast.error('Erreur lors de la modification du statut');
      }
    });
  }

  /**
   * Supprime un rôle
   */
  deleteRole(role: Role): void {
    // Empêcher la suppression des rôles système
    if (['admin', 'agent', 'client'].includes(role.code)) {
      this.toast.warning('Les rôles système ne peuvent pas être supprimés');
      return;
    }

    if (confirm(`Êtes-vous sûr de vouloir supprimer le rôle "${role.nom}" ?`)) {
      this.roleService.deleteRole(role.id).subscribe({
        next: () => {
          const currentRoles = this.roles();
          const updatedRoles = currentRoles.filter(r => r.id !== role.id);
          this.roles.set(updatedRoles);
          
          this.toast.success('Rôle supprimé avec succès');
        },
        error: (error) => {
          console.error('Erreur lors de la suppression:', error);
          this.toast.error('Erreur lors de la suppression du rôle');
        }
      });
    }
  }

  /**
   * Retourne les permissions d'un rôle sous forme de chaîne
   */
  getPermissionNames(permissions: Permission[]): string {
    return permissions
      .filter(perm => perm.actif)
      .map(perm => perm.nom)
      .join(', ');
  }

  /**
   * Retourne le nombre de permissions actives d'un rôle
   */
  getActivePermissionsCount(permissions: Permission[]): number {
    return permissions.filter(perm => perm.actif).length;
  }

  /**
   * Vérifie si un rôle peut être modifié
   */
  canEditRole(role: Role): boolean {
    // L'admin peut modifier tous les rôles
    // Les rôles systèmes ne peuvent être modifiés
    return true; // Pour l'instant, on autorise tout
  }

  /**
   * Vérifie si un rôle peut être supprimé
   */
  canDeleteRole(role: Role): boolean {
    return !['admin', 'agent', 'client'].includes(role.code);
  }

  /**
   * Navigue vers la page de création d'un nouveau rôle
   */
  createRole(): void {
    this.router.navigate(['/admin/roles/new']);
  }

  /**
   * Calcule le nombre moyen de permissions par rôle
   */
  getAveragePermissions(): number {
    const allRoles = this.roles();
    if (allRoles.length === 0) return 0;
    
    const totalPermissions = allRoles.reduce((sum, role) => {
      return sum + this.getActivePermissionsCount(role.permissions);
    }, 0);
    
    return Math.round(totalPermissions / allRoles.length);
  }
}
