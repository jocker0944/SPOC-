import { Component, OnInit, OnDestroy, inject, signal, ViewChild, AfterViewInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSortModule, MatSort } from '@angular/material/sort';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatTabsModule } from '@angular/material/tabs';
import { MatMenuModule } from '@angular/material/menu';
import { MatSelectModule } from '@angular/material/select';
import { Router, ActivatedRoute } from '@angular/router';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Subject, merge, takeUntil } from 'rxjs';
import { FormControl } from '@angular/forms';
import { TicketService } from '../../../core/services/ticket.service';
import { AuthService } from '../../../core/services/auth.service';
import { LoadingService } from '../../../core/services/loading.service';
import { RealTimeService } from '../../../core/services/real-time.service';
import { NotificationService } from '../../../core/services/notification.service';
import { MatDialogModule } from '@angular/material/dialog';
import { Ticket, Statut, Priorite } from '../../../core/models/ticket.model';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { PriorityBadgeComponent } from '../../../shared/components/priority-badge/priority-badge.component';
import { TicketsRefreshService } from '../../../core/services/tickets-refresh.service';

@Component({
  selector: 'app-agent-tickets',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatInputModule,
    MatFormFieldModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatTooltipModule,
    MatTabsModule,
    MatMenuModule,
    MatSelectModule,
    MatDialogModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    StatusBadgeComponent,
    PriorityBadgeComponent
  ],
  template: `
    <div class="tickets-container">
      <div class="header-container">
        <div>
          <h1 class="page-title">
            @switch (displayMode()) {
              @case ('assigned') { Mes tickets assignés }
              @case ('unassigned') { Tickets non assignés }
              @case ('filtered') { Tickets filtrés }
              @default { Gestion des tickets }
            }
          </h1>
          <div class="title-underline"></div>
        </div>
        <a routerLink="/agent/tickets/nouveau" class="action-btn action-btn-icon">
          <mat-icon>add</mat-icon>
          Nouveau ticket
        </a>
      </div>
      
      <mat-card class="tickets-card">
        <!-- Tab group remplacé par contenu direct -->
            <div class="tab-content">
              <div class="filters-row">
                <mat-form-field appearance="outline" class="search-field">
                  <mat-label>Rechercher</mat-label>
                  <input matInput [formControl]="searchControl" placeholder="Rechercher par titre, ID ou client">
                  <mat-icon matSuffix>search</mat-icon>
                </mat-form-field>
                
                <div class="filter-buttons">
                  <mat-form-field appearance="outline">
                    <mat-label>Statut</mat-label>
                    <mat-select [formControl]="statusFilterControl">
                      <mat-option value="">Tous</mat-option>
                      <mat-option value="open">
                        <div class="status-option">
                          <span class="status-dot open"></span>
                          Ouvert
                        </div>
                      </mat-option>
                      <mat-option value="assigned">
                        <div class="status-option">
                          <span class="status-dot assigned"></span>
                          Assigné
                        </div>
                      </mat-option>
                      <mat-option value="pending">
                        <div class="status-option">
                          <span class="status-dot pending"></span>
                          En attente
                        </div>
                      </mat-option>
                      <mat-option value="closed">
                        <div class="status-option">
                          <span class="status-dot closed"></span>
                          Fermé
                        </div>
                      </mat-option>
                    </mat-select>
                  </mat-form-field>
                  
                  <mat-form-field appearance="outline">
                    <mat-label>Priorité</mat-label>
                    <mat-select [formControl]="priorityFilterControl">
                      <mat-option value="">Toutes</mat-option>
                      <mat-option value="low">
                        <div class="priority-option">
                          <span class="priority-dot low"></span>
                          Basse
                        </div>
                      </mat-option>
                      <mat-option value="medium">
                        <div class="priority-option">
                          <span class="priority-dot medium"></span>
                          Moyenne
                        </div>
                      </mat-option>
                      <mat-option value="high">
                        <div class="priority-option">
                          <span class="priority-dot high"></span>
                          Haute
                        </div>
                      </mat-option>
                      <mat-option value="critical">
                        <div class="priority-option">
                          <span class="priority-dot critical"></span>
                          Critique
                        </div>
                      </mat-option>
                    </mat-select>
                  </mat-form-field>
                </div>
              </div>
              
              <div class="table-container">
                <table mat-table [dataSource]="assignedTickets()" matSort class="tickets-table">
                  <ng-container matColumnDef="id">
                    <th mat-header-cell *matHeaderCellDef mat-sort-header> ID </th>
                    <td mat-cell *matCellDef="let ticket"> #{{ ticket.id }} </td>
                  </ng-container>
                  
                  <ng-container matColumnDef="titre">
                    <th mat-header-cell *matHeaderCellDef mat-sort-header> Titre </th>
                    <td mat-cell *matCellDef="let ticket"> {{ ticket.titre }} </td>
                  </ng-container>
                  
                  <ng-container matColumnDef="client">
                    <th mat-header-cell *matHeaderCellDef mat-sort-header> Client </th>
                    <td mat-cell *matCellDef="let ticket"> {{ ticket.clientNom || 'Client ' + ticket.clientId }} </td>
                  </ng-container>
                  
                  <ng-container matColumnDef="status">
                    <th mat-header-cell *matHeaderCellDef mat-sort-header> Statut </th>
                    <td mat-cell *matCellDef="let ticket">
                      <app-status-badge [status]="getStatut(ticket.statutId)"></app-status-badge>
                    </td>
                  </ng-container>
                  
                  <ng-container matColumnDef="priority">
                    <th mat-header-cell *matHeaderCellDef mat-sort-header> Priorité </th>
                    <td mat-cell *matCellDef="let ticket">
                      <app-priority-badge [priority]="getPriorite(ticket.prioriteId)"></app-priority-badge>
                    </td>
                  </ng-container>
                  
                  <ng-container matColumnDef="dateModification">
                    <th mat-header-cell *matHeaderCellDef mat-sort-header> Dernière mise à jour </th>
                    <td mat-cell *matCellDef="let ticket"> {{ ticket.dateModification | date:'dd/MM/yyyy HH:mm' }} </td>
                  </ng-container>
                  
                  <ng-container matColumnDef="actions">
                    <th mat-header-cell *matHeaderCellDef> Actions </th>
                    <td mat-cell *matCellDef="let ticket">
                      <div class="actions-container">
                        <a [routerLink]="['/agent/tickets', ticket.id]" 
                          mat-icon-button 
                          color="primary" 
                          matTooltip="Voir le détail">
                          <mat-icon>visibility</mat-icon>
                        </a>
                        <a [routerLink]="['/agent/tickets', ticket.id, 'edit']" 
                          mat-icon-button 
                          color="accent" 
                          matTooltip="Modifier">
                          <mat-icon>edit</mat-icon>
                        </a>
                      </div>
                    </td>
                  </ng-container>
                  
                  <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
                  <tr mat-row *matRowDef="let row; columns: displayedColumns;" 
                      class="ticket-row"
                      (click)="$event.target === $event.currentTarget ? openTicketDetails(row) : null"></tr>
                  
                  <tr class="mat-row" *matNoDataRow>
                    <td class="mat-cell empty-table" colspan="7">
                      <mat-icon>info</mat-icon>
                      <span>Aucun ticket assigné trouvé avec ces critères.</span>
                    </td>
                  </tr>
                </table>
              </div>
              
              <mat-paginator 
                #assignedPaginator
                [length]="totalAssignedTickets()"
                [pageSize]="assignedPageSize()"
                [pageSizeOptions]="[10, 25, 50]"
                aria-label="Sélectionner la page des tickets assignés">
              </mat-paginator>
            </div>
      </mat-card>
    </div>
  `,
  styles: [`
    .tickets-container {
      padding: 20px;
      max-width: 1200px;
      margin: 0 auto;
    }
    
    .header-container {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }
    
    .new-ticket-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0 20px;
      height: 42px;
      border-radius: 24px;
      background-color: #fff;
      color: #333;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
      font-weight: 500;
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
      margin-bottom: 30px;
    }
    
    .tickets-card {
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    }
    
    .tab-content {
      padding: 20px;
    }
    
    .filters-row {
      display: flex;
      flex-wrap: wrap;
      gap: 16px;
      align-items: center;
      margin-bottom: 16px;
    }
    
    .search-field {
      flex: 1;
      min-width: 200px;
    }
    
    .filter-buttons {
      display: flex;
      gap: 16px;
      flex-wrap: wrap;
    }
    
    .filter-buttons mat-form-field {
      width: 150px;
    }
    
    .table-container {
      overflow-x: auto;
    }
    
    .tickets-table {
      width: 100%;
    }
    
    .status-chip, .priority-chip {
      display: inline-flex;
      align-items: center;
      padding: 4px 8px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 500;
    }
    
    .status-open {
      background-color: rgba(63, 81, 181, 0.15);
      color: #3f51b5;
    }
    
    .status-pending {
      background-color: rgba(251, 140, 0, 0.15);
      color: #fb8c00;
    }
    
    .status-closed {
      background-color: rgba(76, 175, 80, 0.15);
      color: #4caf50;
    }
    
    .priority-low {
      background-color: rgba(76, 175, 80, 0.15);
      color: #4caf50;
    }
    
    .priority-medium {
      background-color: rgba(251, 140, 0, 0.15);
      color: #fb8c00;
    }
    
    .priority-high {
      background-color: rgba(244, 67, 54, 0.15);
      color: #f44336;
    }
    
    .actions-container {
      display: flex;
      gap: 8px;
      justify-content: center;
      min-height: 40px;
    }
    
    /* Améliorer l'alignement de la colonne actions - pour tous les tableaux */
    .mat-column-actions {
      text-align: center !important;
      width: 120px;
    }
    
    th[mat-header-cell].mat-column-actions {
      text-align: center !important;
      padding: 0 8px !important;
    }
    
    /* Ces styles s'appliqueront globalement à toutes les tables de tickets */
    :host ::ng-deep table.mat-table .mat-column-actions {
      text-align: center !important;
      width: 120px;
    }
    
    :host ::ng-deep table.mat-table th[mat-header-cell].mat-column-actions {
      text-align: center !important;
      padding: 0 8px !important;
    }
    
    :host ::ng-deep .actions-container {
      display: flex;
      gap: 8px;
      justify-content: center;
      min-height: 40px;
    }
    
    .ticket-row {
      cursor: pointer;
      transition: background-color 0.2s;
    }
    
    .ticket-row:hover {
      background-color: rgba(0, 0, 0, 0.04);
    }

    .status-option {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .status-dot {
      display: inline-block;
      width: 10px;
      height: 10px;
      border-radius: 50%;
    }

    .status-dot.open {
      background-color: #4CAF50;
    }

    .status-dot.assigned {
      background-color: #00BCD4;
    }

    .status-dot.pending {
      background-color: #FFC107;
    }

    .status-dot.closed {
      background-color: #9E9E9E;
    }

    .priority-option {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .priority-dot {
      display: inline-block;
      width: 10px;
      height: 10px;
      border-radius: 50%;
    }

    .priority-dot.low {
      background-color: #00BCD4;
    }

    .priority-dot.medium {
      background-color: #FFC107;
    }

    .priority-dot.high {
      background-color: #FF9800;
    }

    .priority-dot.critical {
      background-color: #F44336;
    }
    
    .empty-table {
      text-align: center;
      padding: 32px 0;
      color: #637085;
      font-weight: 400;
    }
    
    .empty-table mat-icon {
      font-size: 24px;
      width: 24px;
      height: 24px;
      vertical-align: middle;
      margin-right: 8px;
    }
    
    /* Styles responsifs */
    @media (max-width: 768px) {
      .filters-row {
        flex-direction: column;
        align-items: stretch;
      }
      
      .filter-buttons {
        flex-direction: column;
      }
      
      .filter-buttons mat-form-field {
        width: 100%;
      }
    }
  `]
})
export class AgentTicketsComponent implements OnInit, OnDestroy, AfterViewInit {
  private ticketService = inject(TicketService);
  private authService = inject(AuthService);
  private loadingService = inject(LoadingService);
  private realTimeService = inject(RealTimeService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private ticketsRefreshService = inject(TicketsRefreshService);
  private destroy$ = new Subject<void>();
  
  // Listes pour les statuts et priorités
  statuts: Statut[] = [];
  priorites: Priorite[] = [];
  
  // Paginateurs
  @ViewChild('assignedPaginator') assignedPaginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;
  
  // Colonnes à afficher
  displayedColumns: string[] = ['id', 'titre', 'client', 'status', 'priority', 'dateModification', 'actions'];
  
  // Contrôles de filtrage
  searchControl = new FormControl('');
  statusFilterControl = new FormControl('');
  priorityFilterControl = new FormControl('');
  
  // Données des tickets
  assignedTickets = signal<Ticket[]>([]);
  totalAssignedTickets = signal<number>(0);
  assignedPageIndex = signal<number>(0);
  assignedPageSize = signal<number>(10);
  
  // Mode d'affichage des tickets
  displayMode = signal<'assigned' | 'unassigned' | 'filtered'>('assigned');
  
  ngOnInit(): void {
    this.loadingService.startLoading();
    this.setupFilterListeners();
    this.setupRealTimeSync();
    this.setupTicketsRefreshListener(); // Configurer l'écoute des événements de rafraîchissement
    
    // Charger les listes de références
    this.loadStatuts();
    this.loadPriorites();
    
    // Gérer les paramètres de requête pour le filtrage initial
    this.route.queryParams.pipe(
      takeUntil(this.destroy$)
    ).subscribe(params => {
      console.log('=== Paramètres de requête reçus ===', params);
      
      // Appliquer les filtres selon les paramètres de requête
      if (params['assigned'] === 'false') {
        console.log('=== Mode: Tickets non assignés ===');
        // Mode tickets non assignés
        this.displayMode.set('unassigned');
        this.showUnassignedTickets();
      } else if (params['status']) {
        console.log('=== Mode: Filtré par statut ===', params['status']);
        // Mode filtré par statut
        this.displayMode.set('filtered');
        this.statusFilterControl.setValue(params['status']);
        this.loadFilteredTickets(params['status']);
      } else {
        console.log('=== Mode: Tickets assignés (défaut) ===');
        // Mode tickets assignés (par défaut)
        this.displayMode.set('assigned');
        this.loadAssignedTickets();
      }
    });
  }
  
  ngAfterViewInit(): void {
    // Configurer les paginateurs
    this.assignedPaginator.page.pipe(
      takeUntil(this.destroy$)
    ).subscribe((page: PageEvent) => {
      this.assignedPageIndex.set(page.pageIndex);
      this.assignedPageSize.set(page.pageSize);
      
      // Recharger selon le mode actuel
      if (this.displayMode() === 'unassigned') {
        this.showUnassignedTickets();
      } else if (this.displayMode() === 'filtered') {
        // Réappliquer le filtre de statut actuel
        const currentStatus = this.statusFilterControl.value;
        if (currentStatus) {
          this.loadFilteredTickets(currentStatus);
        }
      } else {
        this.loadAssignedTickets();
      }
    });
    
    // Ne plus charger les données ici car c'est déjà fait dans ngOnInit
    // this.loadAssignedTickets(); <- SUPPRIMÉ
  }

  private unsubscribeFromAllRooms(): void {
    this.realTimeService.leaveRoom('tickets');
    
    const agentId = this.authService.currentUser()?.id;
    if (agentId) {
      this.realTimeService.leaveRoom(`agent-tickets-${agentId}`);
    }
  }

  /**
   * Charge la liste des statuts à partir du service de tickets
   */
  loadStatuts(): void {
    console.log('=== loadStatuts() appelée ===');
    this.ticketService.getStatuts()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (statuts) => {
          console.log('=== Statuts chargés ===', statuts);
          this.statuts = statuts;
        },
        error: (error) => {
          console.error('Erreur lors du chargement des statuts:', error);
        }
      });
  }

  /**
   * Charge la liste des priorités à partir du service de tickets
   */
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

  /**
   * Calcule la couleur de texte (blanc ou noir) optimale selon la couleur de fond
   * pour assurer un contraste lisible
   */
  getContrastColor(hexColor: string): string {
    if (!hexColor) return '#000000';
    
    // Convertir la couleur hex en RGB
    const r = parseInt(hexColor.slice(1, 3), 16);
    const g = parseInt(hexColor.slice(3, 5), 16);
    const b = parseInt(hexColor.slice(5, 7), 16);
    
    // Calculer la luminance (formule standard)
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    
    // Retourner noir ou blanc selon la luminance
    return luminance > 0.5 ? '#000000' : '#FFFFFF';
  }

  /**
   * Récupère un objet statut à partir de son ID
   */
  getStatut(statutId: number): Statut | undefined {
    console.log('=== getStatut() appelée ===');
    console.log('statutId recherché:', statutId);
    console.log('statuts disponibles:', this.statuts);
    const statut = this.statuts.find(statut => statut.id === statutId);
    console.log('statut trouvé:', statut);
    return statut;
  }

  /**
   * Récupère un objet priorité à partir de son ID
   */
  getPriorite(prioriteId: number): Priorite | undefined {
    return this.priorites.find(priorite => priorite.id === prioriteId);
  }

  ngOnDestroy(): void {
    // Se désabonner des rooms Socket.IO
    this.unsubscribeFromAllRooms();
    
    this.destroy$.next();
    this.destroy$.complete();
  }
  
  /**
   * Configure la synchronisation en temps réel pour les tickets
   */
  /**
   * Configure l'écoute des événements de rafraîchissement de tickets
   */
  setupTicketsRefreshListener(): void {
    // S'abonner aux événements de rafraîchissement
    this.ticketsRefreshService.ticketUpdated$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        // Recharger la liste des tickets lorsqu'un événement est émis
        console.log('Événement de rafraîchissement reçu, rechargement des tickets...');
        this.loadAssignedTickets();
      });
  }

  setupRealTimeSync(): void {
    // Récupérer l'ID de l'agent connecté
    const agentId = this.authService.currentUser()?.id;
    
    if (agentId) {
      // Rejoindre les rooms appropriées
      this.realTimeService.joinRoom(`agent-tickets-${agentId}`); // Pour les tickets assignés à cet agent
      this.realTimeService.joinRoom('tickets'); // Pour les notifications globales
      
      // S'abonner aux événements de tickets
      this.realTimeService.ticketEvents$
        .pipe(takeUntil(this.destroy$))
        .subscribe(event => {
          if (!event) return;
          
          console.log('Événement ticket reçu dans la liste agent:', event);
          
          // Déterminer si l'événement concerne un ticket assigné à l'agent
          const isAssigned = event.data.agentId === agentId;
          // Utiliser une propriété personnalisée ou utiliser une approche différente
          // puisque previousData n'est pas disponible dans l'interface RealtimeEvent
          const wasAssigned = (event as any).previousData?.agentId === agentId || false;
          
          // Gérer les différents types d'événements
          if (event.action === 'create') {
            // Si un nouveau ticket est créé et assigné à cet agent
            if (isAssigned) {
              this.loadAssignedTickets();
              this.showNotification(`Un nouveau ticket vous a été assigné`, event);
            }
            // Les tickets non assignés ne sont plus gérés
          } 
          else if (event.action === 'update') {
            // Si le ticket vient d'être assigné à l'agent (détecté par modification ou métadonnée spéciale)
            if (!wasAssigned && isAssigned) {
              this.loadAssignedTickets();
              this.showNotification(`Un ticket vous a été nouvellement assigné`, event);
            }
            // Si le ticket vient d'être désassigné de l'agent (détecté par modification ou métadonnée spéciale)
            else if (wasAssigned && !isAssigned) {
              this.loadAssignedTickets();
              this.showNotification(`Un ticket ne vous est plus assigné`, event);
            }
            // Si c'est une mise à jour d'un ticket déjà assigné
            else if (isAssigned) {
              // Mise à jour localement dans la liste
              const currentTickets = this.assignedTickets();
              const updatedTicket = event.data;
              const index = currentTickets.findIndex(t => t.id === updatedTicket.id);
              
              if (index !== -1) {
                const newTickets = [...currentTickets];
                newTickets[index] = updatedTicket;
                this.assignedTickets.set(newTickets);
                
                // Montrer notification seulement si l'agent n'est pas l'auteur
                if (event.userId !== agentId) {
                  this.showNotification(`Un de vos tickets a été mis à jour`, event);
                }
              }
            }
            // Les tickets non assignés ne sont plus gérés
          }
          // Gérer la suppression
          else if (event.action === 'delete') {
            // Si le ticket était assigné à l'agent (détecté par métadonnée ou contexte)
            if (wasAssigned) {
              const currentTickets = this.assignedTickets();
              const deletedTicketId = event.data.id;
              const newTickets = currentTickets.filter(t => t.id !== deletedTicketId);
              
              if (newTickets.length !== currentTickets.length) {
                this.assignedTickets.set(newTickets);
                this.showNotification(`Un de vos tickets a été supprimé`, event);
              }
            }
            // Les tickets non assignés ne sont plus gérés
          }
        });
    }
  }
  
  /**
   * Affiche une notification pour un événement de ticket
   */
  showNotification(message: string, event: any): void {
    // Formater le message avec des détails pertinents
    if (event && event.userRole && event.data && event.data.titre) {
      const role = this.formatUserRole(event.userRole);
      const formattedMessage = `${role} - ${message}: ${event.data.titre}`;
      
      // Utiliser le service de notification centralisé
      this.notificationService.info(formattedMessage);
    } else {
      // Notification simple sans détails
      this.notificationService.info(message);
    }
  }
  
  /**
   * Formate le rôle utilisateur pour l'affichage
   */
  formatUserRole(role: string): string {
    switch (role) {
      case 'administrateur': return 'Admin';
      case 'agent': return 'Agent';
      // Rôle 'responsable' supprimé
      case 'client': return 'Client';
      default: return 'Utilisateur';
    }
  }
  
  setupFilterListeners(): void {
    // Filtres pour les tickets assignés
    merge(
      this.searchControl.valueChanges,
      this.statusFilterControl.valueChanges,
      this.priorityFilterControl.valueChanges
    ).pipe(
      takeUntil(this.destroy$)
    ).subscribe(() => {
      this.assignedPaginator.pageIndex = 0;
      this.assignedPageIndex.set(0);
      this.loadAssignedTickets();
    });
  }
  

  
  loadAssignedTickets(): void {
    console.log('=== loadAssignedTickets() appelée ===');
    this.loadingService.startLoading();
    
    // Récupérer l'utilisateur depuis le signal
    const user = this.authService.currentUser();
    if (user) {
      const filters = {
        search: this.searchControl.value || '',
        status: this.statusFilterControl.value || '',
        priority: this.priorityFilterControl.value || ''
      };
      
      // Journalisation des filtres pour le débogage
      console.log('Application des filtres:', filters);
      
      // Appel au service avec la pagination et les filtres
      this.ticketService.getTicketsByAgent(
          user.id,
          this.assignedPageIndex(),
          this.assignedPageSize(),
          filters.search,    // Terme de recherche
          filters.status,    // Filtre de statut
          filters.priority   // Filtre de priorité
        ).pipe(
          takeUntil(this.destroy$)
        ).subscribe({
          next: (response) => {
            this.assignedTickets.set(response.tickets);
            this.totalAssignedTickets.set(response.total);
            this.loadingService.stopLoading();
            console.log('Tickets filtrés chargés:', response.tickets);
          },
          error: (error) => {
            console.error('Erreur lors du chargement des tickets assignés:', error);
            this.loadingService.stopLoading();
          }
        });
      }
  }
  

  
  assignToMe(ticket: Ticket): void {
    this.loadingService.startLoading();
    
    // Récupérer l'utilisateur depuis le signal
    const user = this.authService.currentUser();
    if (user) {
      this.ticketService.assignTicketToAgent(ticket.id, user.id).pipe(
          takeUntil(this.destroy$)
        ).subscribe({
          next: () => {
            // Recharger la liste après l'assignation
            this.loadAssignedTickets();
          },
          error: (error) => {
            console.error('Erreur lors de l\'assignation du ticket:', error);
            this.loadingService.stopLoading();
          }
        });
    }
  }
  
  /**
   * Redirige vers la page de création de nouveau ticket
   */
  createNewTicket(): void {
    this.router.navigate(['/agent/tickets/nouveau']);
  }
  
  /**
   * Ouvre la vue détaillée d'un ticket
   */
  openTicketDetails(ticket: Ticket): void {
    this.router.navigate(['/agent/tickets', ticket.id]);
  }
  
  /**
   * Affiche les tickets non assignés en chargeant tous les tickets et en filtrant
   */
  showUnassignedTickets(): void {
    console.log('=== showUnassignedTickets() appelée ===');
    this.loadingService.startLoading();
    
    // Charger tous les tickets non assignés
    this.ticketService.getUnassignedTickets(
      this.assignedPageIndex(),
      this.assignedPageSize()
    ).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response) => {
        console.log('=== Réponse getUnassignedTickets ===');
        console.log('Nombre de tickets non assignés reçus:', response.tickets.length);
        console.log('Total:', response.total);
        console.log('Tickets:', response.tickets);
        
        // Utiliser la même structure pour afficher les tickets non assignés
        this.assignedTickets.set(response.tickets);
        this.totalAssignedTickets.set(response.total);
        this.loadingService.stopLoading();
        console.log('=== Tickets non assignés chargés avec succès ===');
      },
      error: (error) => {
        console.error('Erreur lors du chargement des tickets non assignés:', error);
        this.loadingService.stopLoading();
      }
    });
  }
  
  /**
   * Charge les tickets filtrés par statut
   */
  loadFilteredTickets(status: string): void {
    console.log('=== loadFilteredTickets() appelée avec statut:', status);
    this.loadingService.startLoading();
    
    const user = this.authService.currentUser();
    if (user) {
      // Utiliser la méthode getTickets avec filtre de statut
      this.ticketService.getTickets(
        this.assignedPageIndex(),
        this.assignedPageSize(),
        '', // pas de recherche
        'dateCreation',
        'desc',
        { status: parseInt(status) }
      ).pipe(
        takeUntil(this.destroy$)
      ).subscribe({
        next: (response) => {
          console.log('=== Réponse getTickets avec filtre statut ===');
          console.log('Statut filtré:', status);
          console.log('Nombre de tickets reçus:', response.tickets.length);
          console.log('Total:', response.totalItems);
          console.log('Tickets:', response.tickets);
          
          this.assignedTickets.set(response.tickets);
          this.totalAssignedTickets.set(response.totalItems);
          this.loadingService.stopLoading();
          console.log('=== Tickets filtrés par statut chargés avec succès ===');
        },
        error: (error) => {
          console.error('Erreur lors du chargement des tickets filtrés:', error);
          this.loadingService.stopLoading();
        }
      });
    }
  }

}
