import { Component, OnInit, inject, signal, OnDestroy } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterModule, ActivatedRoute, Params } from '@angular/router';
import { MatTableModule } from '@angular/material/table';
import { MatSortModule } from '@angular/material/sort';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatMenuModule } from '@angular/material/menu';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { NotificationService } from '../../../core/services/notification.service';
import { TicketService } from '../../../core/services/ticket.service';
import { RealTimeService } from '../../../core/services/real-time.service';
import { Ticket, Statut, Priorite, Etiquette, Departement } from '../../../core/models/ticket.model';
import { LoadingService } from '../../../core/services/loading.service';

@Component({
  selector: 'app-tickets',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatTableModule,
    MatSortModule,
    MatPaginatorModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatMenuModule,
    MatTooltipModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    FormsModule
  ],
  template: `
    <div class="tickets-container">
      <div class="header">
        <div class="title-container">
          <h1 class="page-title">Gestion des tickets</h1>
          <div class="title-underline"></div>
        </div>
        <a class="action-btn action-btn-icon" routerLink="/admin/tickets/new">
          <mat-icon>add</mat-icon>
          Nouveau ticket
        </a>
      </div>

      <!-- Filtres -->
      <div class="filters-container admin-card">
        <div class="filter-group">
          <mat-form-field appearance="outline" class="search-field">
            <mat-label>Recherche</mat-label>
            <input matInput [(ngModel)]="searchTerm" placeholder="Rechercher un ticket..." (keyup)="applyFilters()">
            <button *ngIf="searchTerm" matSuffix mat-icon-button aria-label="Effacer" (click)="searchTerm=''; applyFilters()">
              <mat-icon>close</mat-icon>
            </button>
            <mat-icon *ngIf="!searchTerm" matSuffix class="search-icon">search</mat-icon>
          </mat-form-field>
        </div>
        
        <div class="filter-group">
          <mat-form-field appearance="outline">
            <mat-label>Statut</mat-label>
            <mat-select [(ngModel)]="selectedStatus" class="filter-select" (selectionChange)="applyFilters()">
              <mat-option [value]="null">Tous</mat-option>
              <mat-option *ngFor="let statut of statuts()" [value]="statut.id">
                <div class="select-option">
                  <span class="status-badge-dot" [style.background-color]="statut.couleur"></span>
                  {{ statut.nom }}
                </div>
              </mat-option>
            </mat-select>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Priorité</mat-label>
            <mat-select [(ngModel)]="selectedPriority" class="filter-select" (selectionChange)="applyFilters()">
              <mat-option [value]="null">Toutes</mat-option>
              <mat-option *ngFor="let priorite of priorites()" [value]="priorite.id">
                <div class="select-option">
                  <span class="priority-badge-dot" [style.background-color]="priorite.couleur"></span>
                  {{ priorite.nom }}
                </div>
              </mat-option>
            </mat-select>
          </mat-form-field>
        </div>
      </div>

      <!-- Tableau des tickets -->
      <div class="table-container">
        <!-- Indicateur de chargement -->
        <div *ngIf="loading()" class="loading-indicator">
          <mat-icon>hourglass_top</mat-icon>
          <p>Chargement des tickets en cours...</p>
        </div>
        
        <table mat-table [dataSource]="tickets()" class="tickets-table recent-tickets-table mat-elevation-z1" *ngIf="!loading()">
          
          <!-- ID Column -->
          <ng-container matColumnDef="id">
            <th mat-header-cell *matHeaderCellDef>ID</th>
            <td mat-cell *matCellDef="let ticket" class="ticket-id"><strong>#{{ ticket.id }}</strong></td>
          </ng-container>

          <!-- Titre Column -->
          <ng-container matColumnDef="titre">
            <th mat-header-cell *matHeaderCellDef>TITRE</th>
            <td mat-cell *matCellDef="let ticket" class="ticket-title">{{ ticket.titre }}</td>
          </ng-container>

          <!-- Statut Column -->
          <ng-container matColumnDef="statut">
            <th mat-header-cell *matHeaderCellDef>STATUT</th>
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
            <th mat-header-cell *matHeaderCellDef>PRIORITÉ</th>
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

          <!-- Date Column -->
          <ng-container matColumnDef="date">
            <th mat-header-cell *matHeaderCellDef>CRÉÉ LE</th>
            <td mat-cell *matCellDef="let ticket">{{ ticket.dateCreation | date:'dd/MM/yyyy' }}</td>
          </ng-container>

          <!-- Département Column -->
          <ng-container matColumnDef="departement">
            <th mat-header-cell *matHeaderCellDef>DÉPARTEMENT</th>
            <td mat-cell *matCellDef="let ticket">{{ getDepartementName(ticket.departementId) }}</td>
          </ng-container>

          <!-- Assigné à Column -->
          <ng-container matColumnDef="assigneA">
            <th mat-header-cell *matHeaderCellDef>ASSIGNÉ À</th>
            <td mat-cell *matCellDef="let ticket">
              <span *ngIf="ticket.agentId">{{ getAgentName(ticket.agentId) }}</span>
              <span *ngIf="!ticket.agentId" class="non-assigne">Non assigné</span>
            </td>
          </ng-container>

          <!-- Actions Column -->
          <ng-container matColumnDef="actions">
            <th mat-header-cell *matHeaderCellDef>ACTIONS</th>
            <td mat-cell *matCellDef="let ticket" class="actions-cell">
              <a [routerLink]="['/admin/tickets', ticket.id]" class="action-icon" matTooltip="Voir détails" (click)="$event.stopPropagation()">
                <mat-icon>visibility</mat-icon>
              </a>
              <a [routerLink]="['/admin/tickets', ticket.id, 'edit']" class="action-icon" matTooltip="Modifier" (click)="$event.stopPropagation()">
                <mat-icon>edit</mat-icon>
              </a>
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns; let even = even" [ngClass]="{'even-row': even}" class="ticket-row" [routerLink]="['/admin/tickets', row.id]"></tr>
        </table>
        
        <!-- Message quand aucun ticket (après chargement) -->
        <div *ngIf="tickets().length === 0 && !loading()" class="no-results-message">
          <div class="empty-message-container elegant">
            <div class="icon-container">
              <mat-icon>search_off</mat-icon>
            </div>
            <h3>Aucun ticket trouvé</h3>
            <p class="empty-message-subtitle">Aucun ticket ne correspond à vos critères de recherche actuels.</p>
            <button mat-stroked-button class="reset-filters-button" (click)="resetFilters()">
              <mat-icon>filter_alt_off</mat-icon>
              Réinitialiser les filtres
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .tickets-container {
      padding: 24px;
    }
    
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 24px;
      padding-bottom: 8px;
      border-bottom: 1px solid rgba(26, 43, 71, 0.1);
    }
    
    .title-container {
      display: flex;
      flex-direction: column;
    }
    
    .page-title {
      font-size: 1.85rem;
      font-weight: 600;
      color: #1a2b47;
      margin: 0;
      padding: 0;
      line-height: 1.2;
    }
    
    .title-underline {
      display: block;
      width: 68px;
      height: 4px;
      background: linear-gradient(to right, #1a2b47, #25cdb0); /* Dégradé SPOC */
      margin-top: 5px;
      margin-bottom: 30px;
    }
    
    .title-underline .progress-bar {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: #1a2b47;
      animation: progress 2s infinite;
    }
    
    @keyframes progress {
      0% {
        transform: translateX(-100%);
      }
      100% {
        transform: translateX(100%);
      }
    }
    
    .page-title {
      margin: 0;
      font-size: 24px;
      font-weight: 600;
      color: #1a2b47;
    }
    
    .filters-container {
      display: flex;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 24px;
      padding: 20px;
      align-items: flex-start;
      border-radius: 12px;
    }
    
    .filter-group {
      display: flex;
      gap: 16px;
      flex-wrap: wrap;
      align-items: center;
    }
    
    .search-field {
      width: 280px;
    }
    
    .search-icon {
      color: #1a2b47;
    }
    
    mat-form-field {
      width: 200px;
    }
    
    .filter-actions {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }
    
    .select-option {
      display: flex;
      align-items: center;
    }
    
    .status-badge-dot, .priority-badge-dot {
      display: inline-block;
      width: 12px;
      height: 12px;
      border-radius: 50%;
      margin-right: 8px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }
    
    .tickets-table-section {
      margin-top: 20px;
    }
    
    .table-container {
      overflow-x: auto;
      border-radius: 10px;
      background-color: white;
      box-shadow: 0 3px 12px rgba(26, 43, 71, 0.08);
      overflow: hidden;
      margin: 24px 0;
      max-height: calc(100vh - 300px);
    }
    
    .tickets-table {
      width: 100%;
      border-collapse: collapse;
      border-radius: 8px;
      overflow: hidden;
    }
    
    /* Style des lignes alternées pour effet zebra */
    .tickets-table tr.mat-row:nth-child(even) {
      background-color: rgba(26, 43, 71, 0.03);
    }
    
    /* Style au survol des lignes */
    .tickets-table tr.mat-row:hover {
      background-color: rgba(26, 43, 71, 0.06);
    }
    
    /* Styles pour les en-têtes de colonne */
    .tickets-table th.mat-header-cell {
      background-color: #f5f7fa;
      color: #1a2942;
      font-weight: 600;
      font-size: 13px;
      padding: 16px 12px;
      border-bottom: 2px solid rgba(26, 43, 71, 0.08);
      text-transform: uppercase;
      letter-spacing: 0.5px;
      white-space: nowrap;
    }
    
    /* Styles pour les cellules */
    .tickets-table td.mat-cell {
      padding: 14px 12px;
      font-size: 14px;
      color: #495057;
      border-bottom: 1px solid #f0f0f5;
      vertical-align: middle;
    }
    
    /* Effet hover sur les lignes */
    .tickets-table tr.mat-row:hover {
      background-color: rgba(26, 43, 71, 0.03);
      transition: background-color 0.2s ease;
    }

    .ticket-row {
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .ticket-row:hover {
      background-color: rgba(37, 205, 176, 0.05);
      box-shadow: 0 3px 8px rgba(0, 0, 0, 0.05);
      transform: translateY(-1px);
    }

    .even-row {
      background-color: #f9fbfd;
    }

    .status-badge, .priority-badge {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 4px 10px;
      border-radius: 100px;
      font-size: 12px;
      font-weight: 600;
      text-align: center;
      line-height: 1;
      min-width: 90px;
      box-shadow: 0 1px 2px rgba(0,0,0,0.05);
    }

    .status-badge:hover, .priority-badge:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
    }

    .status-open {
      background-color: #17a2b8; /* Bleu (Nouveau) */
    }
    
    .status-in-progress {
      background-color: #FF9800; /* Orange (En cours) */
    }
    
    .status-pending {
      background-color: #ffc107; /* Jaune (En attente) */
      color: #333; /* Texte foncé pour meilleure lisibilité sur fond jaune */
    }
    
    .status-resolved {
      background-color: #28a745; /* Vert (Résolu) */
    }
    
    .status-closed {
      background-color: #555; /* Gris foncé (Fermé) */
    }
    
    .priority-low {
      background-color: #4bc27a;
    }
    
    .priority-medium {
      background-color: #ff9800;
    }
    
    .priority-high {
      background-color: #dc3545;
    }
    
    .priority-urgent {
      background-color: #9c27b0;
    }
    
    .ticket-actions {
      display: flex;
      gap: 8px;
      justify-content: flex-end;
    }
    
    .action-button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background-color: rgba(26, 43, 71, 0.05);
      transition: all 0.2s ease;
      cursor: pointer;
      margin: 0;
      line-height: 1;
      border: none;
      min-width: 36px;
      padding: 0;
    }
    
    .action-button:hover {
      background-color: rgba(26, 43, 71, 0.07);
      transform: translateY(-1px);
      box-shadow: 0 2px 5px rgba(26, 43, 71, 0.15);
    }
    
    .actions-cell {
      white-space: nowrap;
      text-align: center;
    }
    
    .action-icon {
      display: inline-block;
      margin: 0 8px;
      cursor: pointer;
      text-decoration: none;
      color: #495057;
    }
    
    .action-icon mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
      vertical-align: middle;
    }
    
    .action-icon:hover {
      color: #0056b3;
    }
    
    .ticket-link {
      color: var(--primary-color);
      text-decoration: none;
    }
    
    .ticket-link:hover {
      text-decoration: underline;
    }
    
    .titre-cell {
      max-width: 300px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    
    .non-assigne {
      color: var(--text-secondary);
      font-style: italic;
    }
    
    .no-data-message {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 16px;
      background-color: #f9f9fc;
      border-radius: 8px;
      box-shadow: 0 2px 6px rgba(26, 43, 71, 0.05);
      margin: 24px 0;
      text-align: center;
      min-height: 200px;
    }
    
    .no-data-message mat-icon {
      font-size: 64px;
      width: 64px;
      height: 64px;
      margin-bottom: 20px;
      color: #1a2b47;
      opacity: 0.5;
    }
    
    /* Styles pour l'indicateur de chargement */
    .loading-indicator {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 30px;
      text-align: center;
    }
    
    .loading-indicator mat-icon {
      font-size: 48px;
      height: 48px;
      width: 48px;
      color: #1a2b47;
      opacity: 0.7;
      margin-bottom: 16px;
      animation: spin 2s infinite linear;
    }
    .title-underline {
      display: block;
      width: 68px;
      height: 4px;
      background: linear-gradient(to right, #1a2b47, #25cdb0);
      margin-top: 5px;
      margin-bottom: 30px;
    }
    
    .loading-indicator p {
      color: #6c757d;
      font-size: 16px;
    }
    
    @keyframes spin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }
    
    /* Styles élégants pour le message vide */
    .empty-message-container.elegant {
      background-color: #f9f9fc;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
      padding: 32px;
      max-width: 500px;
      margin: 32px auto;
      transition: all 0.3s ease;
    }
    
    .empty-message-container.elegant:hover {
      box-shadow: 0 8px 16px rgba(0, 0, 0, 0.08);
      transform: translateY(-2px);
    }
    
    .icon-container {
      background: linear-gradient(45deg, #e6eef8, #f5f7fa);
      border-radius: 50%;
      width: 80px;
      height: 80px;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 20px;
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.05);
    }
    
    .icon-container mat-icon {
      font-size: 36px;
      height: 36px;
      width: 36px;
      color: #1a2b47;
    }
    
    .empty-message-container.elegant h3 {
      font-size: 24px;
      margin-bottom: 12px;
      color: #1a2b47;
      font-weight: 500;
    }
    
    .empty-message-container.elegant .empty-message-subtitle {
      color: #6c757d;
      margin-bottom: 24px;
      line-height: 1.5;
    }
    
    .empty-message-container.elegant .reset-filters-button {
      border: 1px solid #1a2b47;
      color: #1a2b47;
      padding: 6px 16px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 0 auto;
      transition: all 0.2s ease;
    }
    
    .empty-message-container.elegant .reset-filters-button:hover {
      background-color: rgba(26, 43, 71, 0.05);
    }
    
    .empty-message-container.elegant .reset-filters-button mat-icon {
      font-size: 18px;
      height: 18px;
      width: 18px;
    }
    
    .no-data-message h3 {
      font-size: 20px;
      font-weight: 500;
      color: #1a2942;
      margin: 0 0 8px 0;
    }
    
    .no-data-message p {
      color: #637381;
      margin: 0 0 24px 0;
      max-width: 400px;
      line-height: 1.5;
    }
    
    .no-data-message button {
      min-width: 180px;
    }
    
    /* Styles responsifs */
    @media (max-width: 768px) {
      .filters-container {
        flex-direction: column;
      }
      
      mat-form-field {
        width: 100%;
      }
      
      .filters-container button {
        width: 100%;
      }
      
      .header {
        flex-direction: column;
        align-items: flex-start;
        gap: 16px;
      }
      
      .header button {
        width: 100%;
      }
    }
  `]
})
export class TicketsComponent implements OnInit, OnDestroy {
  // Subject pour gérer la destruction des souscriptions
  private destroy$ = new Subject<void>();
  // Signals pour stocker les données réactives
  tickets = signal<Ticket[]>([]);
  statuts = signal<Statut[]>([]);
  priorites = signal<Priorite[]>([]);
  etiquettes = signal<Etiquette[]>([]);
  departements = signal<Departement[]>([]);
  loading = signal<boolean>(true); // Signal pour l'état de chargement du tableau
  totalItems = signal<number>(0); // Signal pour le nombre total d'éléments
  displayedColumns = ['id', 'titre', 'statut', 'priorite', 'departement', 'assigneA', 'date', 'actions'];
  
  // Filtres
  searchTerm: string = '';
  selectedStatus: number | null = null;
  selectedPriority: number | null = null;
  
  constructor(
    private ticketService: TicketService,
    private loadingService: LoadingService,
    private notificationService: NotificationService,
    private route: ActivatedRoute,
    private realTimeService: RealTimeService
  ) {}
  

  
  ngOnInit(): void {
    this.loadFilters();
    
    // Surveiller les changements de paramètres d'URL pour recharger les tickets
    this.route.queryParams.subscribe((params: Params) => {
      const statusParam = params['status'];
      const priorityParam = params['priority'];
      const assignedParam = params['assigned'];
      const refreshParam = params['refresh'];
      
      // Construire l'objet de filtres
      const filters: any = {};
      
      if (statusParam !== undefined) {
        filters.status = +statusParam; // Conversion en nombre
      }
      
      if (priorityParam !== undefined) {
        filters.priority = +priorityParam; // Conversion en nombre
      }
      
      if (assignedParam !== undefined) {
        // Conversion de la chaîne en booléen
        filters.assigned = assignedParam === 'true';
      }
      
      // Charger les tickets avec les filtres
      this.loadTickets(filters);
    });
    
    // S'abonner à la room des tickets pour recevoir les notifications globales
    this.realTimeService.joinRoom('tickets');
    
    // S'abonner aux événements de tickets en temps réel
    this.realTimeService.ticketEvents$
      .pipe(takeUntil(this.destroy$))
      .subscribe(event => {
        if (!event) return;
        
        console.log('Événement ticket reçu dans la liste:', event);
        
        const currentFilters = this.getCurrentFilters();
        
        // Gestion des différents types d'événements
        if (event.action === 'create') {
          // Si un nouveau ticket est créé, on recharge la liste complète
          // pour s'assurer d'avoir toutes les informations associées
          this.loadTickets(currentFilters);
          
          // Afficher une notification
          const role = this.formatUserRole(event.userRole);
          this.notificationService.info(`${role} a créé un nouveau ticket`);
          
        } else if (event.action === 'update') {
          // Si un ticket existant est mis à jour, on met à jour uniquement ce ticket dans la liste
          const updatedTicket = event.data;
          const currentTickets = this.tickets();
          const index = currentTickets.findIndex(t => t.id === updatedTicket.id);
          
          if (index !== -1) {
            // Mettre à jour le ticket dans la liste
            const newTickets = [...currentTickets];
            newTickets[index] = updatedTicket;
            this.tickets.set(newTickets);
            
            // Afficher une notification
            const role = this.formatUserRole(event.userRole);
            this.notificationService.info(`${role} a mis à jour un ticket`);
          }
          
        } else if (event.action === 'delete') {
          // Si un ticket est supprimé, on le retire de la liste
          const deletedTicketId = event.data.id;
          const currentTickets = this.tickets();
          const newTickets = currentTickets.filter(t => t.id !== deletedTicketId);
          
          if (newTickets.length !== currentTickets.length) {
            this.tickets.set(newTickets);
            
            // Afficher une notification
            const role = this.formatUserRole(event.userRole);
            this.notificationService.info(`${role} a supprimé un ticket`);
          }
        }
      });
  }
  
  /**
   * Charge la liste des tickets
   */
  loadTickets(filters?: {status?: number; priority?: number; search?: string}): void {
    this.loadingService.startLoading();
    this.loading.set(true); // Mettre le signal loading à true
    
    // Extraire le terme de recherche des filtres s'il existe
    const searchTerm = filters?.search || undefined;
    
    // Supprimer search des filtres car ce n'est pas un filtre standard pour le service
    if (filters && 'search' in filters) {
      const { search, ...restFilters } = filters;
      filters = restFilters;
    }
    
    // Appeler getTickets avec les paramètres appropriés pour la pagination et le tri
    this.ticketService.getTickets(
      0,  // page
      1000, // pageSize (grand nombre pour obtenir tous les tickets)
      searchTerm, // searchTerm
      'id', // sortField
      'asc', // sortDirection
      filters // filtres optionnels
    ).subscribe({
      next: (response) => {
        this.tickets.set(response.tickets);
        this.totalItems.set(response.totalItems);
        this.loadingService.stopLoading();
        this.loading.set(false); // Mettre le signal loading à false une fois les données reçues
      },
      error: (error) => {
        this.notificationService.error('Erreur lors du chargement des tickets');
        this.loadingService.stopLoading();
        this.loading.set(false); // Mettre le signal loading à false en cas d'erreur
      }
    });
  }
  
  /**
   * Charge les données pour les filtres
   */
  loadFilters(): void {
    // Abonnement continu aux statuts pour toujours avoir les données à jour
    this.ticketService.statuts$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: Statut[]) => {
          console.log('TicketsComponent - Statuts mis à jour:', data);
          this.statuts.set(data);
        },
        error: () => this.notificationService.error('Erreur lors du chargement des statuts')
      });
    
    // Abonnement continu aux priorités pour toujours avoir les données à jour
    this.ticketService.priorites$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: Priorite[]) => {
          console.log('TicketsComponent - Priorités mises à jour:', data);
          this.priorites.set(data);
        },
        error: () => this.notificationService.error('Erreur lors du chargement des priorités')
      });
    
    // Charger les étiquettes
    this.ticketService.getEtiquettes().subscribe({
      next: (data) => this.etiquettes.set(data),
      error: () => this.notificationService.error('Erreur lors du chargement des étiquettes')
    });
  }
  
  /**
   * Applique les filtres sélectionnés
   */
  applyFilters(): void {
    const filters: {status?: number; priority?: number; search?: string} = {};
    
    // Ajouter le terme de recherche s'il existe
    if (this.searchTerm && this.searchTerm.trim() !== '') {
      filters['search'] = this.searchTerm.trim();
    }
    
    if (this.selectedStatus !== null) {
      filters.status = this.selectedStatus;
    }
    
    if (this.selectedPriority !== null) {
      filters.priority = this.selectedPriority;
    }
    
    console.log('Filtres appliqués:', filters);
    
    // Utilisation de loadTickets avec les filtres spécifiés
    this.loadTickets(filters);
  }
  
  /**
   * Réinitialise tous les filtres
   */
  resetFilters(): void {
    this.searchTerm = '';
    this.selectedStatus = null;
    this.selectedPriority = null;
    this.loadFilters();
    this.loadTickets();
  }
  
  /**
   * Nettoie les souscriptions à la destruction du composant
   */
  ngOnDestroy(): void {
    // Quitter la room des tickets
    this.realTimeService.leaveRoom('tickets');
    
    // Se désabonner de toutes les souscriptions
    this.destroy$.next();
    this.destroy$.complete();
  }
  
  /**
   * Récupère les filtres actuellement appliqués
   */
  private getCurrentFilters(): {status?: number; priority?: number} {
    const filters: {status?: number; priority?: number} = {};
    
    if (this.selectedStatus !== null) {
      filters.status = this.selectedStatus;
    }
    
    if (this.selectedPriority !== null) {
      filters.priority = this.selectedPriority;
    }
    
    return filters;
  }
  
  /**
   * Formate le rôle utilisateur pour l'affichage
   */
  private formatUserRole(role: string): string {
    switch (role) {
      case 'administrateur': return 'Un administrateur';
      case 'agent': return 'Un agent';
      // cas responsable supprimé
      case 'client': return 'Un client';
      default: return 'Un utilisateur';
    }
  }
  
  /**
   * Obtient le nom du statut à partir de son ID
   */
  getStatusName(id: number): string {
    const status = this.statuts().find(s => s.id === id);
    return status ? status.nom : 'Inconnu';
  }
  
  /**
   * Obtient la couleur du statut à partir de son ID
   */
  getStatusColor(id: number): string {
    const status = this.statuts().find(s => s.id === id);
    return status ? status.couleur : '#cccccc';
  }

  /**
   * Obtient la couleur de la priorité à partir de son ID
   */
  getPriorityColor(id: number): string {
    const priority = this.priorites().find(p => p.id === id);
    return priority ? priority.couleur : '#cccccc';
  }

  /**
   * Calcule la couleur de texte optimale (noir ou blanc) pour un fond donné
   * pour garantir une bonne lisibilité (contraste)
   */
  getContrastColor(hexColor: string): string {
    // Retire le # si présent
    hexColor = hexColor.replace('#', '');
    
    // Convertit le code hexadécimal en RGB
    const r = parseInt(hexColor.substr(0, 2), 16);
    const g = parseInt(hexColor.substr(2, 2), 16);
    const b = parseInt(hexColor.substr(4, 2), 16);
    
    // Calcule la luminosité perçue (formule standard)
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    
    // Retourne du blanc pour les couleurs sombres et du noir pour les claires
    return luminance > 0.5 ? '#000000' : '#ffffff';
  }
  
  /**
   * Obtient le nom de la priorité à partir de son ID
   */
  getPriorityName(id: number): string {
    const priority = this.priorites().find(p => p.id === id);
    return priority ? priority.nom : 'Inconnue';
  }

  /**
   * Obtient le nom du département à partir de son ID
   */
  getDepartementName(id?: number): string {
    if (!id) return 'Non défini';
    return this.ticketService.getDepartementName(id);
  }

  /**
   * Obtient le nom de l'agent à partir de son ID
   */
  getAgentName(id?: number): string {
    if (!id) return 'Non assigné';
    return this.ticketService.getAgentName(id);
  }
  
  /**
   * Supprime un ticket
   */
  deleteTicket(id: number): void {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce ticket ?')) {
      this.loadingService.startLoading();
      
      this.ticketService.deleteTicket(id).subscribe({
        next: () => {
          // Mettre à jour la liste de tickets après suppression
          const updatedTickets = this.tickets().filter(t => t.id !== id);
          this.tickets.set(updatedTickets);
          
          this.notificationService.success('Ticket supprimé avec succès');
          
          this.loadingService.stopLoading();
        },
        error: (error) => {
          this.notificationService.error('Erreur lors de la suppression du ticket');
          
          this.loadingService.stopLoading();
        }
      });
    }
  }
}
