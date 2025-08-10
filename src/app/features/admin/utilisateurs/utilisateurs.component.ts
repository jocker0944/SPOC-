import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

// Material imports
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { NotificationService } from '../../../core/services/notification.service';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';

// Services et modèles
import { LoadingService } from '../../../core/services/loading.service';
import { UserService } from 'src/app/core/services/user.service';
import { Observable, of, delay, catchError, finalize, tap } from 'rxjs';
import { User, Role } from '../../../core/models/user.model';

// Interface complémentaire pour étendre User avec des propriétés spécifiques à l'administration
export interface UtilisateurAdmin extends User {
  actif: boolean;
  roleId?: number;
  derniereConnexion?: Date;
}

@Component({
  selector: 'app-utilisateurs',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatCardModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatPaginatorModule,
    MatSortModule,
    MatDialogModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatChipsModule,
    MatDividerModule
  ],
  templateUrl: './utilisateurs.component.html',
  styleUrls: ['./utilisateurs.component.scss']
})
export class UtilisateursComponent implements OnInit {
  private loadingService = inject(LoadingService);
  private userService = inject(UserService);
  private notificationService = inject(NotificationService);
  private dialog = inject(MatDialog);

  // Signaux
  utilisateurs = signal<UtilisateurAdmin[]>([]);
  roles = signal<Role[]>([]);
  loading = signal<boolean>(false);
  error = signal<string | null>(null);
  dataLoaded = signal<boolean>(false); // Pour distinguer le chargement initial de l'absence réelle de données
  searchText = signal<string>('');

  // Configuration du tableau
  displayedColumns: string[] = ['id', 'nom', 'prenom', 'email', 'role', 'derniereConnexion', 'actif', 'actions'];
  filteredUtilisateurs = signal<UtilisateurAdmin[]>([]);

  // Données mock pour les utilisateurs (à conserver pour référence)
  mockUtilisateurs: UtilisateurAdmin[] = [
    {
      id: 1,
      nom: 'Martin',
      prenom: 'Thomas',
      username: 'tmartin',
      email: 'thomas.martin@spoc-tech.com',
      dateCreation: new Date('2023-01-15'),
      derniereConnexion: new Date('2023-07-01T14:30:00'),
      roleId: 1, // Admin
      departementId: 1, // Support technique
      actif: true,
      role: 'administrateur',
      password: '' // Obligatoire pour l'interface User, mais non utilisé ici
    },
    {
      id: 2,
      nom: 'Dubois',
      prenom: 'Marie',
      username: 'mdubois',
      email: 'marie.dubois@spoc-tech.com',
      dateCreation: new Date('2023-02-05'),
      derniereConnexion: new Date('2023-06-29T09:15:00'),
      roleId: 2, // Agent
      departementId: 2, // Service client
      actif: true,
      role: 'agent',
      password: ''
    },
    {
      id: 3,
      nom: 'Bernard',
      prenom: 'Sophie',
      username: 'sbernard',
      email: 'sophie.bernard@spoc-tech.com',
      dateCreation: new Date('2023-03-20'),
      derniereConnexion: new Date('2023-06-30T16:45:00'),
      roleId: 2, // Agent
      departementId: 1, // Support technique
      actif: true,
      role: 'agent',
      password: ''
    },
    {
      id: 4,
      nom: 'Petit',
      prenom: 'Jean',
      username: 'jpetit',
      email: 'jean.petit@spoc-tech.com',
      dateCreation: new Date('2023-04-10'),
      roleId: 2, // Agent (modifié de Responsable)
      departementId: 1,
      actif: false,
      role: 'agent',
      password: ''
    },
    {
      id: 5,
      nom: 'Richard',
      prenom: 'Claire',
      username: 'crichard',
      email: 'claire.richard@spoc-tech.com',
      dateCreation: new Date('2023-05-15'),
      derniereConnexion: new Date('2023-06-28T11:20:00'),
      roleId: 4, // Client
      departementId: null,
      actif: true,
      role: 'client',
      password: ''
    }
  ];

  // Données mock pour les rôles (à conserver pour référence)
  mockRoles: Role[] = [
    { id: 1, nom: 'Administrateur', description: 'Accès complet à toutes les fonctionnalités', permissions: [], nombreUtilisateurs: 1, isSystem: true },
    { id: 2, nom: 'Agent', description: 'Peut gérer les tickets et les clients', permissions: [], nombreUtilisateurs: 5, isSystem: true },
    // Rôle responsable supprimé
    { id: 4, nom: 'Client', description: 'Peut créer et consulter ses propres tickets', permissions: [], nombreUtilisateurs: 20, isSystem: true }
  ];

  ngOnInit(): void {
    // Charger d'abord les rôles, puis les utilisateurs
    this.loadRoles();
  }

  // Chargement des utilisateurs
  loadUtilisateurs(): void {
    this.loading.set(true);
    this.error.set(null);
    this.loadingService.startLoading();

    // Appel au service
    this.userService.getUsers().pipe(
      tap((users: User[]) => {
        // Convertir les utilisateurs en UtilisateurAdmin
        const adminUsers = users.map(user => {
          return {
            ...user,
            actif: true,  // par défaut
            roleId: this.getRoleIdFromRoleName(user.role)
          } as UtilisateurAdmin;
        });
        this.utilisateurs.set(adminUsers);
        this.applyFilter();
        this.dataLoaded.set(true); // Marquer les données comme chargées
      }),
      catchError((error: Error) => {
        this.error.set('Impossible de charger les utilisateurs.');
        console.error('Erreur lors du chargement des utilisateurs', error);
        this.dataLoaded.set(true); // Même en cas d'erreur, considérer comme chargé
        return of([] as User[]);
      }),
      finalize(() => {
        this.loading.set(false);
        this.loadingService.stopLoading();
      })
    ).subscribe();
  }

  // Chargement des rôles
  loadRoles(): void {
    // Appel au service
    this.userService.getRoles().pipe(
      tap((roles: Role[]) => {
        this.roles.set(roles);
        // Une fois les rôles chargés, charger les utilisateurs
        this.loadUtilisateurs();
      }),
      catchError((error: Error) => {
        console.error('Erreur lors du chargement des rôles', error);
        return of([] as Role[]);
      })
    ).subscribe();
  }

  // Filtrage des utilisateurs
  applyFilter(): void {
    const filterValue = this.searchText().toLowerCase();
    
    if (!filterValue) {
      this.filteredUtilisateurs.set(this.utilisateurs());
      return;
    }
    
    const filtered = this.utilisateurs().filter(user => 
      user.nom.toLowerCase().includes(filterValue) ||
      user.prenom.toLowerCase().includes(filterValue) ||
      user.email.toLowerCase().includes(filterValue) ||
      user.username.toLowerCase().includes(filterValue)
    );
    
    this.filteredUtilisateurs.set(filtered);
  }

  // Mise à jour du texte de recherche
  updateSearchText(event: Event): void {
    const value = (event.target as HTMLInputElement).value;
    this.searchText.set(value);
    this.applyFilter();
  }

  // Récupération du nom du rôle
  getRoleName(roleId: number): string {
    // Si les rôles ne sont pas chargés ou si roleId est indéfini
    if (!this.roles() || !roleId) {
      return 'Inconnu';
    }
    
    // Mapping direct des IDs vers les noms pour éviter les problèmes de chargement asynchrone
    switch(roleId) {
      case 1: return 'Administrateur';
      case 2: return 'Agent';
      case 3: return 'Client';
      // Rôle responsable supprimé
      default:
        // Recherche dans la liste des rôles si disponible
        const role = this.roles().find(r => r.id === roleId);
        return role ? role.nom : 'Inconnu';
    }
  }
  
  // Récupération de l'ID du rôle à partir du nom
  getRoleIdFromRoleName(roleName: string): number {
    const role = this.roles().find(r => r.nom.toLowerCase() === roleName.toLowerCase());
    return role ? role.id : 0;
  }

  // Activation/désactivation d'un utilisateur
  toggleUserStatus(user: UtilisateurAdmin): void {
    this.loading.set(true);
    
    // Clone de l'utilisateur pour modification
    const updatedUser = { ...user, actif: !user.actif };
    
    // Simulation d'un appel API pour mise à jour
    of(updatedUser).pipe(
      delay(800), // Délai simulé
      tap(() => {
        // Mise à jour de l'utilisateur dans la liste
        const updatedUsers = this.utilisateurs().map(u => 
          u.id === user.id ? updatedUser : u
        );
        this.utilisateurs.set(updatedUsers);
        this.applyFilter();
        
        // Notification
        const message = updatedUser.actif ? 
          `L'utilisateur ${user.prenom} ${user.nom} a été activé.` : 
          `L'utilisateur ${user.prenom} ${user.nom} a été désactivé.`;
        this.notificationService.info(message);
      }),
      catchError(error => {
        this.notificationService.error('Erreur lors de la mise à jour du statut de l\'utilisateur');
        return of(user);
      }),
      finalize(() => this.loading.set(false))
    ).subscribe();
  }

  // Suppression d'un utilisateur (à implémenter avec un dialogue de confirmation)
  deleteUser(user: UtilisateurAdmin): void {
    if (confirm(`Êtes-vous sûr de vouloir supprimer l'utilisateur ${user.prenom} ${user.nom} ?`)) {
      this.loading.set(true);
      
      // Simulation d'un appel API pour suppression
      of(true).pipe(
        delay(800), // Délai simulé
        tap(() => {
          // Mise à jour de la liste des utilisateurs
          const updatedUsers = this.utilisateurs().filter(u => u.id !== user.id);
          this.utilisateurs.set(updatedUsers);
          this.applyFilter();
          
          // Notification
          this.notificationService.success(`L'utilisateur ${user.prenom} ${user.nom} a été supprimé.`);
        }),
        catchError(error => {
          this.notificationService.error('Erreur lors de la suppression de l\'utilisateur');
          return of(false);
        }),
        finalize(() => this.loading.set(false))
      ).subscribe();
    }
  }
}
