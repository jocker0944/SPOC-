import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTableModule } from '@angular/material/table';
import { MatChipsModule } from '@angular/material/chips';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatTooltipModule } from '@angular/material/tooltip';
import { RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { TicketService } from '../../../core/services/ticket.service';
import { AuthService } from '../../../core/services/auth.service';
import { LoadingService } from '../../../core/services/loading.service';
import { Ticket, Statut, Priorite } from '../../../core/models/ticket.model';
import { StatusBadgeComponent } from '../../../shared/components/status-badge/status-badge.component';
import { PriorityBadgeComponent } from '../../../shared/components/priority-badge/priority-badge.component';

@Component({
  selector: 'app-agent-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatTableModule,
    MatChipsModule,
    MatPaginatorModule,
    MatTooltipModule,
    RouterModule,
    StatusBadgeComponent,
    PriorityBadgeComponent
  ],
  template: `
    <div class="dashboard-container">
      <h1 class="page-title">Tableau de bord - Agent</h1>
      <div class="title-underline"></div>
      
      <!-- Statistiques des tickets -->
      <div class="stats-cards">
        <!-- Carte Tickets Assignés -->
        <div class="stats-card assigned-card">
          <div class="stats-card-content">
            <div class="stats-icon-container">
              <div class="stats-icon assigned-icon">
                <mat-icon>assignment</mat-icon>
              </div>
            </div>
            <div class="stats-info">
              <h3>Tickets assignés</h3>
              <div class="stats-value">{{ ticketStats().assigned }}</div>
            </div>
          </div>
          <div class="stats-action">
            <a class="view-all-btn assigned-btn" routerLink="/agent/tickets" [queryParams]="{assigned: true}">VOIR TOUS</a>
          </div>
        </div>

        <!-- Carte Tickets Non Assignés -->
        <div class="stats-card unassigned-card">
          <div class="stats-card-content">
            <div class="stats-icon-container">
              <div class="stats-icon unassigned-icon">
                <mat-icon>assignment_late</mat-icon>
              </div>
            </div>
            <div class="stats-info">
              <h3>Tickets non assignés</h3>
              <div class="stats-value">{{ ticketStats().unassigned }}</div>
            </div>
          </div>
          <div class="stats-action">
            <a class="view-all-btn unassigned-btn" routerLink="/agent/tickets" [queryParams]="{assigned: false}">VOIR TOUS</a>
          </div>
        </div>

        <!-- Carte Tickets en Attente -->
        <div class="stats-card pending-card">
          <div class="stats-card-content">
            <div class="stats-icon-container">
              <div class="stats-icon pending-icon">
                <mat-icon>pending</mat-icon>
              </div>
            </div>
            <div class="stats-info">
              <h3>En attente</h3>
              <div class="stats-value">{{ ticketStats().pending }}</div>
            </div>
          </div>
          <div class="stats-action">
            <a class="view-all-btn pending-btn" routerLink="/agent/tickets" [queryParams]="{status: 2}">VOIR TOUS</a>
          </div>
        </div>

        <!-- Carte Tickets Résolus -->
        <div class="stats-card resolved-card">
          <div class="stats-card-content">
            <div class="stats-icon-container">
              <div class="stats-icon resolved-icon">
                <mat-icon>check_circle</mat-icon>
              </div>
            </div>
            <div class="stats-info">
              <h3>Résolus</h3>
              <div class="stats-value">{{ ticketStats().resolved }}</div>
            </div>
          </div>
          <div class="stats-action">
            <a class="view-all-btn resolved-btn" routerLink="/agent/tickets" [queryParams]="{status: 3}">VOIR TOUS</a>
          </div>
        </div>
      </div>
      
      <!-- Tickets assignés -->
      <div class="tickets-section">
        <h2 class="section-title">Mes tickets assignés</h2>
        
        <div class="ticket-table-container">
          <table class="tickets-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Titre</th>
                <th>Client</th>
                <th>Statut</th>
                <th>Priorité</th>
                <th>Dernière mise à jour</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngIf="assignedTickets().length === 0">
                <td colspan="7" class="empty-table">
                  <mat-icon>info</mat-icon>
                  <span>Aucun ticket assigné actuellement.</span>
                </td>
              </tr>
              <tr *ngFor="let ticket of assignedTickets()">
                <td>#{{ ticket.id }}</td>
                <td>{{ ticket.titre }}</td>
                <td>{{ getClientName(ticket.clientId) }}</td>
                <td>
                  <app-status-badge [status]="getStatut(ticket.statutId)"></app-status-badge>
                </td>
                <td>
                  <app-priority-badge [priority]="getPriorite(ticket.prioriteId)"></app-priority-badge>
                </td>
                <td>{{ ticket.dateModification | date:'dd/MM/yyyy HH:mm' }}</td>
                <td>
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
              </tr>
            </tbody>
          </table>
          
          <mat-paginator
            *ngIf="assignedTickets().length > 0"
            [length]="totalAssignedTickets()"
            [pageSize]="assignedPageSize()"
            [pageSizeOptions]="[5, 10, 25]"
            (page)="onAssignedPageChange($event)"
            aria-label="Sélectionner la page des tickets assignés">
          </mat-paginator>
        </div>
      </div>
      
      <!-- Tickets non assignés -->
      <div class="tickets-section">
        <h2 class="section-title">Tickets non assignés</h2>
        
        <div class="ticket-table-container">
          <table class="tickets-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Titre</th>
                <th>Client</th>
                <th>Statut</th>
                <th>Priorité</th>
                <th>Date de création</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngIf="unassignedTickets().length === 0">
                <td colspan="7" class="empty-table">
                  <mat-icon>info</mat-icon>
                  <span>Aucun ticket non assigné actuellement.</span>
                </td>
              </tr>
              <tr *ngFor="let ticket of unassignedTickets()">
                <td>#{{ ticket.id }}</td>
                <td>{{ ticket.titre }}</td>
                <td>{{ getClientName(ticket.clientId) }}</td>
                <td>
                  <app-status-badge [status]="getStatut(ticket.statutId)"></app-status-badge>
                </td>
                <td>
                  <app-priority-badge [priority]="getPriorite(ticket.prioriteId)"></app-priority-badge>
                </td>
                <td>{{ ticket.dateCreation | date:'dd/MM/yyyy HH:mm' }}</td>
                <td>
                  <div class="actions-container">
                    <a [routerLink]="['/agent/tickets', ticket.id]" 
                      mat-icon-button 
                      color="primary" 
                      matTooltip="Voir le détail">
                      <mat-icon>visibility</mat-icon>
                    </a>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
          
          <mat-paginator
            *ngIf="unassignedTickets().length > 0"
            [length]="totalUnassignedTickets()"
            [pageSize]="unassignedPageSize()"
            [pageSizeOptions]="[5, 10, 25]"
            (page)="onUnassignedPageChange($event)"
            aria-label="Sélectionner la page des tickets non assignés">
          </mat-paginator>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 16px;
      max-width: 1400px;
      margin: 0 auto;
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
    
    /* Styles du tableau de bord adaptés du tableau de bord administrateur */
    .stats-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }
    
    /* Styles communs pour toutes les cartes */
    .stats-card {
      background-color: #f5f7fa;
      border-radius: 8px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      transition: transform 0.2s, box-shadow 0.2s;
      position: relative;
    }
    
    /* Contenu des cartes */
    .stats-card-content {
      padding: 16px;
      flex-grow: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }
    
    /* Styles pour les infos statistiques */
    .stats-info {
      margin-top: 20px;
      width: 100%;
    }
    
    .stats-info h3 {
      margin: 0;
      font-size: 16px;
      color: #637085;
      font-weight: 500;
    }
    
    .stats-value {
      font-size: 32px;
      font-weight: 600;
      margin: 8px 0 0;
      color: #1a2b47;
    }
    
    /* Container pour l'icône */
    .stats-icon-container {
      display: flex;
      justify-content: center;
      width: 100%;
      margin-bottom: 5px;
    }
    
    /* Style commun pour les cercles d'icônes */
    .stats-icon {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.2s;
    }
    
    .stats-icon mat-icon {
      font-size: 28px;
      height: 28px;
      width: 28px;
      color: white;
    }
    
    /* Zone du bouton VOIR TOUS */
    .stats-action {
      padding: 10px 16px;
      display: flex;
      justify-content: center;
    }
    
    /* Style du bouton VOIR TOUS */
    .view-all-btn {
      text-decoration: none;
      font-weight: 500;
      font-size: 12px;
      padding: 6px 12px;
      border-radius: 4px;
      transition: all 0.2s;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .view-all-btn:hover {
      text-decoration: underline;
      transform: translateY(-2px);
    }
    
    /* Styles spécifiques pour chaque type de carte */
    
    /* Tickets assignés - Bleu turquoise (#17a2b8) comme dans le dashboard admin */
    .assigned-card {
      border-top: 4px solid #17a2b8;
      box-shadow: 0 4px 12px rgba(23, 162, 184, 0.1);
    }
    
    .assigned-card:hover {
      box-shadow: 0 8px 24px rgba(23, 162, 184, 0.2);
      transform: translateY(-3px);
    }
    
    .assigned-icon {
      background-color: #17a2b8;
      box-shadow: 0 4px 12px rgba(23, 162, 184, 0.2);
    }
    
    .assigned-btn {
      color: #17a2b8;
    }
    
    /* Tickets non assignés - Rouge (#dc3545) comme dans le dashboard admin */
    .unassigned-card {
      border-top: 4px solid #dc3545;
      box-shadow: 0 4px 12px rgba(220, 53, 69, 0.1);
    }
    
    .unassigned-card:hover {
      box-shadow: 0 8px 24px rgba(220, 53, 69, 0.2);
      transform: translateY(-3px);
    }
    
    .unassigned-icon {
      background-color: #dc3545;
      box-shadow: 0 4px 12px rgba(220, 53, 69, 0.2);
    }
    
    .unassigned-btn {
      color: #dc3545;
    }
    
    /* Tickets en attente - Jaune (#ffc107) comme dans le dashboard admin */
    .pending-card {
      border-top: 4px solid #ffc107;
      box-shadow: 0 4px 12px rgba(255, 193, 7, 0.1);
    }
    
    .pending-card:hover {
      box-shadow: 0 8px 24px rgba(255, 193, 7, 0.2);
      transform: translateY(-3px);
    }
    
    .pending-icon {
      background-color: #ffc107;
      box-shadow: 0 4px 12px rgba(255, 193, 7, 0.2);
    }
    
    .pending-btn {
      color: #ffc107;
    }
    
    /* Tickets résolus - Vert (#4caf50) */
    .resolved-card {
      border-top: 4px solid #4caf50;
      box-shadow: 0 4px 12px rgba(76, 175, 80, 0.1);
    }
    
    .resolved-card:hover {
      box-shadow: 0 8px 24px rgba(76, 175, 80, 0.2);
      transform: translateY(-3px);
    }
    
    .resolved-icon {
      background-color: #4caf50;
      box-shadow: 0 4px 12px rgba(76, 175, 80, 0.2);
    }
    
    .resolved-btn {
      color: #4caf50;
    }
    
    /* Style des boutons d'action principaux */
    .action-btn {
      background-color: #20c997;
      color: white;
      border: none;
      padding: 8px 16px;
      border-radius: 20px;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 8px;
      transition: all 0.2s;
      text-decoration: none;
      box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
    }
    
    .action-btn:hover {
      background-color: #1cb386;
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
      transform: translateY(-2px);
    }
    
    .action-btn mat-icon {
      font-size: 18px;
      height: 18px;
      width: 18px;
    }
    
    .tickets-section {
      background-color: #fff;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
      margin-bottom: 32px;
      overflow: hidden;
    }
    
    .section-title {
      font-size: 18px;
      font-weight: 600;
      color: #1a2b47;
      margin: 0;
      padding: 20px;
      border-bottom: 1px solid #e5e8ed;
    }
    
    .page-title {
      font-size: 24px;
      font-weight: 700;
      color: #1a2b47;
      margin-bottom: 10px;
    }
    
    .ticket-table-container {
      padding: 0;
      overflow: auto;
    }
    
    .tickets-table {
      width: 100%;
      border-collapse: collapse;
    }
    
    .tickets-table th {
      background-color: #f5f7fa;
      color: #637085;
      font-size: 13px;
      font-weight: 500;
      text-align: left;
      padding: 12px 16px;
      border-bottom: 1px solid #e5e8ed;
      white-space: nowrap;
    }
    
    .tickets-table td {
      padding: 12px 16px;
      border-bottom: 1px solid #e5e8ed;
      color: #1a2b47;
      font-size: 14px;
    }
    
    .tickets-table tr:hover {
      background-color: #f9fafc;
    }
    
    .tickets-table tr:last-child td {
      border-bottom: none;
    }
    
    .statut-chip, .priorite-chip {
      display: inline-flex;
      align-items: center;
      padding: 4px 8px;
      border-radius: 12px;
      font-size: 12px;
      font-weight: 500;
      white-space: nowrap;
    }
    
    .statut-open {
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
    
    /* Améliorer l'alignement de la colonne des actions */
    table th:last-child,
    table td:last-child {
      text-align: center;
      width: 120px;
    }
    
    .empty-table {
      text-align: center;
      padding: 32px 0;
      color: #637085;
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
      .stats-container {
        grid-template-columns: repeat(2, 1fr);
      }
      
      .stats-value {
        font-size: 24px;
      }
    }
    
    @media (max-width: 480px) {
      .stats-container {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class AgentDashboardComponent implements OnInit, OnDestroy {
  // Définition des objets de référence pour les statuts et priorités
  private ticketService = inject(TicketService);
  private authService = inject(AuthService);
  private loadingService = inject(LoadingService);
  private agentId = 0;
  private clients: any[] = [];
  private destroy$ = new Subject<void>();
  
  // Listes pour les statuts et priorités
  private statuts: Statut[] = [];
  private priorites: Priorite[] = [];
  
  // Statistiques
  ticketStats = signal<{ assigned: number; unassigned: number; pending: number; resolved: number }>({
    assigned: 0,
    unassigned: 0,
    pending: 0,
    resolved: 0
  });
  
  // Tickets assignés à l'agent
  assignedTickets = signal<Ticket[]>([]);
  assignedPage = signal<number>(0);
  assignedPageSize = signal<number>(5);
  totalAssignedTickets = signal<number>(0);
  
  // Tickets non assignés
  unassignedTickets = signal<Ticket[]>([]);
  unassignedPage = signal<number>(0);
  unassignedPageSize = signal<number>(5);
  totalUnassignedTickets = signal<number>(0);
  
  ngOnInit(): void {
    this.loadingService.startLoading();
    // Charger d'abord les statuts et priorités
    this.loadStatuts();
    this.loadPriorites();
    // Ensuite charger les tickets et statistiques
    this.loadTicketStats();
    this.loadAssignedTickets();
    this.loadUnassignedTickets();
    // Démarrage automatique du chargement
    setTimeout(() => this.loadingService.stopLoading(), 1000); // Failsafe pour éviter un loading infini
  }
  
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // Les méthodes loadStatuts et loadPriorites sont définies plus bas
  
  loadStatuts(): void {
    this.ticketService.statuts$.pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (statuts: Statut[]) => {
        this.statuts = statuts;
        console.log('Statuts chargés:', this.statuts);
      },
      error: (error: any) => {
        console.error('Erreur lors du chargement des statuts:', error);
      }
    });
  }
  
  loadPriorites(): void {
    this.ticketService.priorites$.pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (priorites: Priorite[]) => {
        this.priorites = priorites;
        console.log('Priorités chargées:', this.priorites);
      },
      error: (error: any) => {
        console.error('Erreur lors du chargement des priorités:', error);
      }
    });
  }
  
  loadDashboardData(): void {
    this.loadingService.startLoading();
    this.loadTicketStats();
    this.loadAssignedTickets();
    this.loadUnassignedTickets();
    // Démarrage automatique du chargement
    setTimeout(() => this.loadingService.stopLoading(), 1000); // Failsafe pour éviter un loading infini
  }
  
  loadTicketStats(): void {
    const user = this.authService.currentUser();
    if (user) {
      this.ticketService.getTicketStats(user.id).pipe(
        takeUntil(this.destroy$)
      ).subscribe({
        next: (stats: any) => {
          this.ticketStats.set(stats);
        },
        error: (error: any) => {
          console.error('Erreur lors du chargement des statistiques:', error);
        }
      });
    }
  }
  
  loadAssignedTickets(): void {
    this.loadingService.startLoading();
    
    const user = this.authService.currentUser();
    if (user) {
      this.ticketService.getTicketsByAgent(
        user.id,
        this.assignedPage(),
        this.assignedPageSize()
      ).pipe(
        takeUntil(this.destroy$)
      ).subscribe({
        next: (response: any) => {
          this.assignedTickets.set(response.tickets);
          this.totalAssignedTickets.set(response.total);
          this.loadingService.stopLoading();
        },
        error: (error: any) => {
          console.error('Erreur lors du chargement des tickets assignés:', error);
          this.loadingService.stopLoading();
        }
      });
    }
  }
  
  loadUnassignedTickets(): void {
    this.loadingService.startLoading();
    
    this.ticketService.getUnassignedTickets(
      this.unassignedPage(),
      this.unassignedPageSize()
    ).pipe(
      takeUntil(this.destroy$)
    ).subscribe({
      next: (response: any) => {
        this.unassignedTickets.set(response.tickets);
        this.totalUnassignedTickets.set(response.total);
        this.loadingService.stopLoading();
      },
      error: (error: any) => {
        console.error('Erreur lors du chargement des tickets non assignés:', error);
        this.loadingService.stopLoading();
      }
    });
  }
  
  onAssignedPageChange(event: PageEvent): void {
    this.loadingService.startLoading();
    this.assignedPage.set(event.pageIndex);
    this.assignedPageSize.set(event.pageSize);
    this.loadAssignedTickets();
  }
  
  onUnassignedPageChange(event: PageEvent): void {
    this.loadingService.startLoading();
    this.unassignedPage.set(event.pageIndex);
    this.unassignedPageSize.set(event.pageSize);
    this.loadUnassignedTickets();
  }
  
  // Définition des maps avec typage correct
  private statutsMap = {
    1: { code: 'NEW', libelle: 'Nouveau' },
    2: { code: 'IN_PROGRESS', libelle: 'En cours' },
    3: { code: 'RESOLVED', libelle: 'Résolu' }
  } as const;

  private prioritesMap = {
    1: { code: 'LOW', libelle: 'Basse' },
    2: { code: 'MEDIUM', libelle: 'Moyenne' },
    3: { code: 'HIGH', libelle: 'Haute' }
  } as const;

  // Méthodes pour accéder aux propriétés des statuts et priorités
  getStatutCode(statutId: number | undefined): string {
    if (!statutId) return 'unknown';
    return this.statutsMap[statutId as 1 | 2 | 3]?.code || 'unknown';
  }
  
  getStatutLibelle(statutId: number | undefined): string {
    if (!statutId) return 'Inconnu';
    return this.statutsMap[statutId as 1 | 2 | 3]?.libelle || 'Inconnu';
  }
  
  // Méthode pour récupérer la couleur du statut
  getStatusColor(statutId: number | undefined): string {
    const statut = this.statuts.find(s => s.id === statutId);
    return statut ? statut.couleur : '#ccc';
  }
  
  // Méthode pour récupérer la couleur de la priorité
  getPriorityColor(prioriteId: number | undefined): string {
    const priorite = this.priorites.find(p => p.id === prioriteId);
    return priorite ? priorite.couleur : '#ccc';
  }
  
  // Méthode pour calculer une couleur de texte contrastante
  getContrastColor(hexColor: string): string {
    // Si la couleur n'est pas définie, retourner noir par défaut
    if (!hexColor || hexColor === '#ccc') return '#000000';
    
    // Convertir le code hexadécimal en RGB
    const r = parseInt(hexColor.substring(1, 3), 16);
    const g = parseInt(hexColor.substring(3, 5), 16);
    const b = parseInt(hexColor.substring(5, 7), 16);
    
    // Calculer la luminosité (perçue)
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    
    // Retourner blanc ou noir selon la luminosité
    return luminance > 0.5 ? '#000000' : '#FFFFFF';
  }

  /**
   * Récupère un objet statut à partir de son ID pour l'utiliser avec le composant StatusBadgeComponent
   */
  getStatut(statutId: number | undefined): Statut | undefined {
    if (!statutId) return undefined;
    return this.statuts.find(s => s.id === statutId);
  }
  
  getPrioriteCode(prioriteId: number | undefined): string {
    if (!prioriteId) return 'unknown';
    return this.prioritesMap[prioriteId as 1 | 2 | 3]?.code || 'unknown';
  }
  
  getPrioriteLibelle(prioriteId: number | undefined): string {
    if (!prioriteId) return 'Inconnue';
    return this.prioritesMap[prioriteId as 1 | 2 | 3]?.libelle || 'Inconnue';
  }

  /**
   * Récupère un objet priorité à partir de son ID pour l'utiliser avec le composant PriorityBadgeComponent
   */
  getPriorite(prioriteId: number | undefined): Priorite | undefined {
    if (!prioriteId) return undefined;
    return this.priorites.find(p => p.id === prioriteId);
  }
  
  // Récupère le nom du client à partir de l'ID
  getClientName(clientId: number | undefined): string {
    if (!clientId) return 'Client inconnu';
    // Dans un cas réel, récupérer le nom du client depuis un service
    return 'Client #' + clientId;
  }
  
  assignToMe(ticket: Ticket): void {
    this.loadingService.startLoading();
    
    const user = this.authService.currentUser();
    if (user) {
      this.ticketService.assignTicketToAgent(ticket.id, user.id).pipe(
        takeUntil(this.destroy$)
      ).subscribe({
        next: () => {
          // Recharger les listes après l'assignation
          this.loadTicketStats();
          this.loadAssignedTickets();
          this.loadUnassignedTickets();
        },
        error: (error: any) => {
          console.error('Erreur lors de l\'assignation du ticket:', error);
          this.loadingService.stopLoading();
        }
      });
    }
  }
}
