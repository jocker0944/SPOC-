import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, ViewChild, inject, signal } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatChipsModule } from '@angular/material/chips';
import { MatBadgeModule } from '@angular/material/badge';
import { MatSortModule, Sort } from '@angular/material/sort';
import { MatDividerModule } from '@angular/material/divider';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { debounceTime, Subject, takeUntil } from 'rxjs';
import { TicketService } from '../../../core/services/ticket.service';
import { AuthService } from '../../../core/services/auth.service';
import { LoadingService } from '../../../core/services/loading.service';
import { RealTimeService } from '../../../core/services/real-time.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Priorite, Statut } from '../../../core/models/ticket.model';

interface Ticket {
  id: number;
  titre: string;
  description: string;
  statutId: number;
  prioriteId?: number;
  dateCreation: Date;
  dateMiseAJour?: Date;
  agentId?: number;
  departementId?: number;
}

@Component({
  selector: 'app-client-tickets',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatPaginatorModule,
    MatTableModule,
    MatTooltipModule,
    MatChipsModule,
    MatBadgeModule,
    MatSortModule,
    MatDividerModule,
    MatInputModule,
    MatFormFieldModule,
    ReactiveFormsModule,
    DatePipe
  ],
  template: `
    <div class="tickets-container">
      <div class="header-container">
        <div class="title-container">
          <h1 class="page-title">Mes Tickets</h1>
          <div class="title-underline"></div>
        </div>
        
        <div class="actions-container">
          <a class="action-btn action-btn-icon" routerLink="/client/tickets/new">
            <mat-icon>add</mat-icon>
            Nouveau ticket
          </a>
        </div>
      </div>
      
      <!-- Filtres de recherche -->
      <div class="search-container">
        <mat-form-field appearance="outline" class="search-field">
          <mat-label>Rechercher un ticket</mat-label>
          <input matInput [formControl]="searchControl" placeholder="Recherchez par titre ou ID...">
          <mat-icon matPrefix>search</mat-icon>
          <button *ngIf="searchControl.value" matSuffix mat-icon-button aria-label="Effacer" (click)="clearSearch()">
            <mat-icon>close</mat-icon>
          </button>
        </mat-form-field>
      </div>
      
      <!-- Tableau des tickets -->
      <div class="admin-card table-container">
        <table mat-table [dataSource]="tickets()" matSort (matSortChange)="sortData($event)" class="admin-table">
          
          <!-- ID Column -->
          <ng-container matColumnDef="id">
            <th mat-header-cell *matHeaderCellDef mat-sort-header> ID </th>
            <td mat-cell *matCellDef="let ticket"> #{{ ticket.id }} </td>
          </ng-container>
          
          <!-- Titre Column -->
          <ng-container matColumnDef="titre">
            <th mat-header-cell *matHeaderCellDef mat-sort-header> Titre </th>
            <td mat-cell *matCellDef="let ticket"> {{ ticket.titre }} </td>
          </ng-container>
          
          <!-- Statut Column -->
          <ng-container matColumnDef="statut">
            <th mat-header-cell *matHeaderCellDef mat-sort-header> Statut </th>
            <td mat-cell *matCellDef="let ticket">
              <span class="status-badge"
                    [ngClass]="{
                      'status-open': ticket.statutId === 1,
                      'status-pending': ticket.statutId === 2,
                      'status-in-progress': ticket.statutId === 3,
                      'status-resolved': ticket.statutId === 4,
                      'status-closed': ticket.statutId === 5
                    }"
                    [style.background-color]="getStatusColor(ticket.statutId)"
                    [style.color]="getContrastColor(getStatusColor(ticket.statutId))">
                {{ getStatusName(ticket.statutId) }}
              </span>
            </td>
          </ng-container>
          
          <!-- Priorité Column -->
          <ng-container matColumnDef="priorite">
            <th mat-header-cell *matHeaderCellDef mat-sort-header> Priorité </th>
            <td mat-cell *matCellDef="let ticket">
              <span class="priority-badge"
                    [ngClass]="{
                      'priority-low': ticket.prioriteId === 1,
                      'priority-medium': ticket.prioriteId === 2,
                      'priority-high': ticket.prioriteId === 3,
                      'priority-urgent': ticket.prioriteId === 4
                    }"
                    [style.background-color]="getPriorityColor(ticket.prioriteId)"
                    [style.color]="getContrastColor(getPriorityColor(ticket.prioriteId))">
                {{ getPriorityName(ticket.prioriteId) }}
              </span>
            </td>
          </ng-container>
          
          <!-- Date de création Column -->
          <ng-container matColumnDef="dateCreation">
            <th mat-header-cell *matHeaderCellDef mat-sort-header> Créé le </th>
            <td mat-cell *matCellDef="let ticket"> {{ ticket.dateCreation | date:'dd/MM/yyyy' }} </td>
          </ng-container>
          
          <!-- Dernière mise à jour Column -->
          <ng-container matColumnDef="dateMiseAJour">
            <th mat-header-cell *matHeaderCellDef mat-sort-header> Dernière mise à jour </th>
            <td mat-cell *matCellDef="let ticket"> {{ ticket.dateMiseAJour ? (ticket.dateMiseAJour | date:'dd/MM/yyyy') : '-' }} </td>
          </ng-container>
          
          <!-- Actions Column -->
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef class="actions-column"> Actions </th>
            <td mat-cell *matCellDef="let ticket" class="actions-column">
              <div class="ticket-actions">
                <!-- Bouton Voir détails avec event.stopPropagation pour éviter conflit avec ligne clickable -->
                <a mat-icon-button 
                   color="primary"
                   matTooltip="Voir détails"
                   [routerLink]="['/client/tickets', ticket.id]"
                   (click)="$event.stopPropagation()"
                   class="action-button view-button">
                  <mat-icon>visibility</mat-icon>
                </a>
                <!-- 
                BOUTON TEMPORAIREMENT MASQUÉ POUR LES CLIENTS
                <a mat-icon-button 
                   color="accent"
                   matTooltip="Modifier" 
                   [routerLink]="['/client/tickets/edit', ticket.id]"
                   (click)="$event.stopPropagation()"
                   class="action-button edit-button">
                  <mat-icon>edit</mat-icon>
                </a>
                -->
              </div>
            </td>
          </ng-container>
          
          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns;"
              class="ticket-row"
              [routerLink]="['/client/tickets', row.id]"></tr>
        </table>
        
        <!-- Indicateur de chargement -->
        <div *ngIf="loading()" class="loading-container">
          <div class="loading-indicator">
            <mat-icon class="loading-icon">hourglass_top</mat-icon>
            <p>Chargement des tickets en cours...</p>
          </div>
        </div>
        
        <!-- Message si aucun ticket -->
        <div *ngIf="tickets().length === 0 && !loading()" class="empty-message-container elegant">
          <div class="icon-container">
            <mat-icon>search_off</mat-icon>
          </div>
          <h3>Aucun ticket trouvé</h3>
          <p class="empty-message-subtitle">Vous n'avez pas encore créé de tickets ou aucun ticket ne correspond à vos critères de recherche.</p>
          <button mat-stroked-button color="primary" class="create-ticket-button" routerLink="/client/tickets/new">
            <mat-icon>add_circle_outline</mat-icon>
            Créer un nouveau ticket
          </button>
        </div>
        
        <!-- Pagination -->
        <mat-paginator
          [length]="totalItems()"
          [pageSize]="pageSize"
          [pageSizeOptions]="[5, 10, 25, 50]"
          (page)="onPageChange($event)"
          showFirstLastButtons
          aria-label="Sélectionner une page"
          *ngIf="tickets().length > 0">
        </mat-paginator>
      </div>
    </div>
  `,
  styles: [`
    .tickets-container {
      padding: 16px;
      max-width: 1280px;
      margin: 0 auto;
    }
    
    /* Amélioration de l'alignement du tableau */
    .mat-mdc-table {
      width: 100%;
      background: white;
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 2px 4px rgba(0,0,0,0.08);
    }
    
    /* Style pour les en-têtes du tableau */
    .mat-mdc-header-row {
      background-color: #f5f5f5;
      height: 56px;
    }
    
    .mat-mdc-header-cell {
      color: rgba(0, 0, 0, 0.87);
      font-size: 14px;
      font-weight: 500;
      padding: 0 16px;
      text-align: left;
    }
    
    /* Style pour les cellules du tableau */
    .mat-mdc-cell {
      padding: 0 16px;
      text-align: left;
      vertical-align: middle;
    }
    
    /* Alignement spécifique par colonne */
    .mat-column-id {
      width: 70px;
      text-align: center;
    }
    
    .mat-column-titre {
      min-width: 200px;
    }
    
    .mat-column-statut,
    .mat-column-priorite {
      width: 120px;
      text-align: center;
    }
    
    .mat-column-dateCreation,
    .mat-column-dateMiseAJour {
      width: 140px;
      text-align: center;
    }
    
    .mat-column-actions {
      width: 110px;
      text-align: center;
    }
    
    /* S'assurer que la colonne d'actions est bien alignée */
    th.actions-column,
    td.actions-column {
      text-align: center !important;
      justify-content: center;
      padding: 0 8px !important;
    }
    
    /* Règle le problème d'alignement visible dans la seconde image */
    th.mat-header-cell {
      text-transform: uppercase;
      font-weight: 500;
      letter-spacing: 0.5px;
      color: rgba(0, 0, 0, 0.7);
      padding: 0 16px !important;
    }
    
    /* Assure que les cellules de contenu sont alignées avec les en-têtes */
    td.mat-cell {
      padding: 12px 16px !important;
    }
    
    /* Style pour les badges de statut et priorité */
    .status-badge, .priority-badge {
      display: inline-block;
      padding: 6px 12px;
      border-radius: 16px;
      font-size: 12px;
      font-weight: 500;
      text-align: center;
      min-width: 80px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
      
    /* Styles pour les boutons d'action */
    .action-button {
      margin: 0 4px;
      transition: all 0.2s ease-in-out;
    }
    
    .action-button:hover {
      transform: scale(1.15);
      box-shadow: 0 3px 5px -1px rgba(0,0,0,.2), 0 6px 10px 0 rgba(0,0,0,.14), 0 1px 18px 0 rgba(0,0,0,.12);
    }
    
    .action-button.view-button:hover {
      color: #2196F3 !important;
    }
    
    .action-button.edit-button:hover {
      color: #FF9800 !important;
    }
    
    .ticket-actions {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 40px;
    }
    
    
    .header-container {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 24px;
    }
    
    .title-container {
      flex-grow: 1;
    }
    
    .page-title {
      margin: 0;
      padding: 0;
      line-height: 1.2;
      font-size: 1.85rem;
      font-weight: 600;
      color: #1a2b47;
    }
    
    .title-underline {
      display: block;
      width: 68px;
      height: 4px;
      background: linear-gradient(to right, #1a2b47, #25cdb0);
      margin-top: 5px;
    }
    
    .actions-container {
      display: flex;
      gap: 12px;
      margin-left: 16px;
    }
    
    .new-ticket-btn {
      background-color: #25cdb0;
      color: white;
      border: none;
      border-radius: 20px;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0 20px;
      height: 38px;
      font-weight: 500;
      box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
      transition: all 0.3s ease;
    }
    
    .new-ticket-btn:hover {
      background-color: #1fb69b;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.15);
    }
    
    .new-ticket-btn mat-icon {
      margin-right: 4px;
      font-size: 18px;
      height: 18px;
      width: 18px;
    }
    
    .search-container {
      display: flex;
      gap: 16px;
      margin-bottom: 16px;
    }
    
    .search-field {
      flex-grow: 1;
      max-width: 500px;
    }
    
    .admin-card {
      background: white;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
      overflow: hidden;
    }
    
    .table-container {
      position: relative;
    }
    
    .admin-table {
      width: 100%;
    }
    
    .ticket-row {
      cursor: pointer;
      transition: background-color 0.2s;
    }
    
    .ticket-row:hover {
      background-color: rgba(37, 205, 176, 0.05);
    }
    
    .actions-column {
      width: 100px;
      text-align: right;
    }
    
    .ticket-actions {
      display: flex;
      gap: 8px;
      justify-content: flex-end;
    }
    
    .status-badge, .priority-badge {
      display: inline-block;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .loading-container {
      display: flex;
      justify-content: center;
      padding: 40px 0;
    }
    
    .loading-indicator {
      display: flex;
      flex-direction: column;
      align-items: center;
      color: #637085;
    }
    
    .loading-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
      animation: spin 1.5s linear infinite;
      margin-bottom: 16px;
    }
    
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    
    .empty-message-container {
      padding: 40px;
      text-align: center;
    }
    
    .elegant .icon-container {
      background: linear-gradient(135deg, #f5f7fa, #e4e7eb);
      width: 64px;
      height: 64px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 16px;
    }
    
    .elegant .icon-container mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
      color: #adb5bd;
    }
    
    .elegant h3 {
      color: #495057;
      margin: 0;
      font-size: 1.25rem;
    }
    
    .empty-message-subtitle {
      color: #6c757d;
      margin: 8px 0 20px;
    }
    
    .create-ticket-button {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    
    @media (max-width: 768px) {
      .header-container {
        flex-direction: column;
        align-items: flex-start;
      }
      
      .actions-container {
        margin-left: 0;
        margin-top: 16px;
        width: 100%;
      }
      
      .create-ticket-btn {
        flex-grow: 1;
        justify-content: center;
      }
      
      .search-field {
        max-width: 100%;
      }
      
      .actions-column {
        width: 60px;
      }
    }
  `]
})
export class ClientTicketsComponent implements OnInit, OnDestroy {
  private ticketService = inject(TicketService);
  private loadingService = inject(LoadingService);
  private authService = inject(AuthService);
  private router = inject(Router);
  private realTimeService = inject(RealTimeService);
  private notificationService = inject(NotificationService);
  private destroy$ = new Subject<void>();
  
  // Contrôle de recherche
  searchControl = new FormControl('');
  
  // Colonnes à afficher dans le tableau
  displayedColumns: string[] = ['id', 'titre', 'statut', 'priorite', 'dateCreation', 'dateMiseAJour', 'actions'];
  
  // Données pour la pagination
  page = 0;
  pageSize = 10;
  
  // Signaux pour l'état du composant
  tickets = signal<Ticket[]>([]);
  totalItems = signal<number>(0);
  loading = signal<boolean>(false);
  
  // État des statuts et priorités
  statuts: Statut[] = [];
  priorites: Priorite[] = [];
  
  // Paramètres de tri actuels
  currentSort: Sort = { active: 'id', direction: 'desc' };
  
  ngOnInit(): void {
    this.loadStatuts();
    this.loadPriorites();
    
    // Écouter les changements dans la recherche
    this.searchControl.valueChanges
      .pipe(
        debounceTime(300),
        takeUntil(this.destroy$)
      )
      .subscribe(() => {
        this.page = 0; // Réinitialiser la pagination
        this.loadTickets();
      });
    
    this.loadTickets();
    
    // Récupérer l'ID de l'utilisateur connecté pour les notifications spécifiques
    const userId = this.authService.currentUser()?.id;
    
    if (userId) {
      // Rejoindre une room spécifique pour les tickets de cet utilisateur
      this.realTimeService.joinRoom(`client-tickets-${userId}`);
      
      // S'abonner également à la room générale des tickets pour les notifications globales
      this.realTimeService.joinRoom('tickets');
      
      // S'abonner aux événements de tickets en temps réel
      this.realTimeService.ticketEvents$
        .pipe(takeUntil(this.destroy$))
        .subscribe(event => {
          if (!event) return;
          
          console.log('Événement ticket reçu dans la liste client:', event);
          
          // Vérifier si le ticket concerne l'utilisateur courant
          const isRelevant = event.data.clientId === userId || event.userId === userId;
          
          if (isRelevant) {
            // Gestion des différents types d'événements
            if (event.action === 'create') {
              // Si un nouveau ticket est créé pour ce client, recharger la liste
              this.loadTickets();
              
              // Afficher une notification uniquement si l'utilisateur courant n'est pas l'auteur
              if (event.userId !== userId) {
                const role = this.formatUserRole(event.userRole);
                this.notificationService.info(`${role} a créé un nouveau ticket pour vous`);
              }
              
            } else if (event.action === 'update') {
              // Si un ticket existant est mis à jour, mettre à jour uniquement ce ticket dans la liste
              const updatedTicket = event.data;
              const currentTickets = this.tickets();
              const index = currentTickets.findIndex(t => t.id === updatedTicket.id);
              
              if (index !== -1) {
                // Mettre à jour le ticket dans la liste
                const newTickets = [...currentTickets];
                newTickets[index] = updatedTicket;
                this.tickets.set(newTickets);
                
                // Afficher une notification si l'utilisateur courant n'est pas l'auteur
                if (event.userId !== userId) {
                  const role = this.formatUserRole(event.userRole);
                  this.notificationService.info(`${role} a mis à jour un de vos tickets`);
                }
              }
              
            } else if (event.action === 'delete') {
              // Si un ticket est supprimé, le retirer de la liste
              const deletedTicketId = event.data.id;
              const currentTickets = this.tickets();
              const newTickets = currentTickets.filter(t => t.id !== deletedTicketId);
              
              if (newTickets.length !== currentTickets.length) {
                this.tickets.set(newTickets);
                
                // Afficher une notification
                if (event.userId !== userId) {
                  const role = this.formatUserRole(event.userRole);
                  this.notificationService.info(`${role} a supprimé un de vos tickets`);
                }
              }
            }
          }
        });
    }
  }
  
  ngOnDestroy(): void {
    // Récupérer l'ID de l'utilisateur connecté
    const userId = this.authService.currentUser()?.id;
    
    // Quitter les rooms
    if (userId) {
      this.realTimeService.leaveRoom(`client-tickets-${userId}`);
    }
    this.realTimeService.leaveRoom('tickets');
    
    // Se désabonner de toutes les souscriptions
    this.destroy$.next();
    this.destroy$.complete();
  }
  
  /**
   * Formate le rôle utilisateur pour l'affichage
   */
  private formatUserRole(role: string): string {
    switch (role) {
      case 'administrateur': return 'Un administrateur';
      case 'agent': return 'Un agent';
      // Rôle 'responsable' supprimé
      case 'client': return 'Un autre client';
      default: return 'Un utilisateur';
    }
  }
  
  loadTickets(): void {
    this.loading.set(true);
    
    // Récupérer l'ID de l'utilisateur connecté
    const userId = this.authService.currentUser()?.id;
    
    if (userId) {
      const searchTerm = this.searchControl.value || '';
      
      // Appeler le service pour récupérer les tickets du client avec pagination et recherche
      this.ticketService.getClientTickets(
        userId, 
        this.page, 
        this.pageSize, 
        searchTerm,
        this.currentSort.active,
        this.currentSort.direction
      )
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            this.tickets.set(response.tickets);
            this.totalItems.set(response.totalItems);
            this.loading.set(false);
          },
          error: (error) => {
            console.error('Erreur lors du chargement des tickets:', error);
            this.loading.set(false);
          }
        });
    } else {
      this.loading.set(false);
    }
  }
  
  loadStatuts(): void {
    this.ticketService.getStatuts()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (statuts) => {
          this.statuts = statuts;
        },
        error: (error) => {
          console.error('Erreur lors du chargement des statuts:', error);
        }
      });
  }
  
  loadPriorites(): void {
    this.ticketService.getPriorites()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (priorites) => {
          this.priorites = priorites;
        },
        error: (error) => {
          console.error('Erreur lors du chargement des priorités:', error);
        }
      });
  }
  
  onPageChange(event: PageEvent): void {
    this.page = event.pageIndex;
    this.pageSize = event.pageSize;
    this.loadTickets();
  }
  
  sortData(sort: Sort): void {
    this.currentSort = sort;
    this.loadTickets();
  }
  
  clearSearch(): void {
    this.searchControl.setValue('');
  }
  
  getStatusName(statutId: number): string {
    const statut = this.statuts.find(s => s.id === statutId);
    return statut ? statut.nom : 'Inconnu';
  }
  
  getStatusColor(statutId: number): string {
    const statut = this.statuts.find(s => s.id === statutId);
    return statut ? statut.couleur : '#ccc';
  }
  
  getPriorityName(prioriteId: number): string {
    const priorite = this.priorites.find(p => p.id === prioriteId);
    return priorite ? priorite.nom : 'Inconnue';
  }
  
  getPriorityColor(prioriteId: number): string {
    const priorite = this.priorites.find(p => p.id === prioriteId);
    return priorite ? priorite.couleur : '#ccc';
  }
  
  getContrastColor(hexColor: string): string {
    // Convertir le code hexadécimal en RGB
    const r = parseInt(hexColor.substring(1, 3), 16);
    const g = parseInt(hexColor.substring(3, 5), 16);
    const b = parseInt(hexColor.substring(5, 7), 16);
    
    // Calculer la luminosité (perçue)
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    
    // Retourner blanc ou noir selon la luminosité
    return luminance > 0.5 ? '#000000' : '#FFFFFF';
  }
}
