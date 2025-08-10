import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatDividerModule } from '@angular/material/divider';
import { MatTableModule } from '@angular/material/table';
import { MatBadgeModule } from '@angular/material/badge';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Priorite, Statut } from '../../../core/models/ticket.model';
import { TicketService } from '../../../core/services/ticket.service';
import { LoadingService } from '../../../core/services/loading.service';
import { Subject, takeUntil } from 'rxjs';

interface TicketStats {
  open: number;
  pending: number;
  resolved: number;
  unassigned: number;
}

interface Ticket {
  id: number;
  titre: string;
  statutId: number;
  prioriteId: number;
  dateCreation: Date;
  agentId?: number;
  agentNom?: string;
  departementId?: number;
  departement?: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatIconModule,
    MatButtonModule,
    MatDividerModule,
    MatTableModule,
    MatBadgeModule,
    MatChipsModule,
    MatTooltipModule,
    RouterModule,
    DatePipe
  ],
  template: `
    <div class="dashboard-container">
      <h1 class="page-title">Tableau de bord</h1>
      <div class="title-underline"></div>
      
      <!-- Statistiques des tickets -->
      <div class="stats-cards">
        <!-- Carte Tickets Ouverts -->
        <div class="stats-card open-card">
          <div class="stats-card-content">
            <div class="stats-icon-container">
              <div class="stats-icon open-icon">
                <mat-icon>notifications_active</mat-icon>
              </div>
            </div>
            <div class="stats-info">
              <h3>Tickets ouverts</h3>
              <div class="stats-value">{{ ticketStats().open }}</div>
            </div>
          </div>
          <div class="stats-action">
            <a class="view-all-btn open-btn" routerLink="/admin/tickets" [queryParams]="{status: 1}">VOIR TOUS</a>
          </div>
        </div>

        <!-- Carte Tickets en Attente -->
        <div class="stats-card pending-card">
          <div class="stats-card-content">
            <div class="stats-icon-container">
              <div class="stats-icon pending-icon">
                <mat-icon>pending_actions</mat-icon>
              </div>
            </div>
            <div class="stats-info">
              <h3>Tickets en attente</h3>
              <div class="stats-value">{{ ticketStats().pending }}</div>
            </div>
          </div>
          <div class="stats-action">
            <a class="view-all-btn pending-btn" routerLink="/admin/tickets" [queryParams]="{status: 2}">VOIR TOUS</a>
          </div>
        </div>

        <!-- Carte Tickets Résolus -->
        <div class="stats-card resolved-card">
          <div class="stats-card-content">
            <div class="stats-icon-container">
              <div class="stats-icon resolved-icon">
                <mat-icon>task_alt</mat-icon>
              </div>
            </div>
            <div class="stats-info">
              <h3>Tickets résolus</h3>
              <div class="stats-value">{{ ticketStats().resolved }}</div>
            </div>
          </div>
          <div class="stats-action">
            <a class="view-all-btn resolved-btn" routerLink="/admin/tickets" [queryParams]="{status: 4}">VOIR TOUS</a>
          </div>
        </div>

        <!-- Carte Tickets Non Attribués -->
        <div class="stats-card unassigned-card">
          <div class="stats-card-content">
            <div class="stats-icon-container">
              <div class="stats-icon unassigned-icon">
                <mat-icon>person_off</mat-icon>
              </div>
            </div>
            <div class="stats-info">
              <h3>Tickets non attribués</h3>
              <div class="stats-value">{{ ticketStats().unassigned }}</div>
            </div>
          </div>
          <div class="stats-action">
            <a class="view-all-btn unassigned-btn" routerLink="/admin/tickets" [queryParams]="{assigned: false}">VOIR TOUS</a>
          </div>
        </div>
      </div>
      
      <mat-divider class="section-divider"></mat-divider>
      
      <!-- Tickets récents -->
      <div class="section-header">
        <div class="section-title-wrapper">
          <div class="section-icon-3d">
            <mat-icon>receipt_long</mat-icon>
          </div>
          <h2>Tickets récents</h2>
        </div>
        <a class="simple-link" routerLink="/admin/tickets">
          Voir tous les tickets
        </a>
      </div>
      
      <div class="admin-card tickets-table-container">
        <table class="admin-table recent-tickets-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Titre</th>
              <th>Statut</th>
              <th>Priorité</th>
              <th>Assigné à</th>
              <th>Créé le</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            <tr *ngFor="let ticket of recentTickets(); let even = even" 
                [routerLink]="['/admin/tickets', ticket.id]" 
                class="ticket-row"
                [ngClass]="{'even-row': even}">
              <td><strong>#{{ ticket.id }}</strong></td>
              <td>{{ ticket.titre }}</td>
              <td>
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
              <td>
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
              <td>{{ ticket.agentId ? getAgentName(ticket.agentId) : 'Non assigné' }}</td>
              <td>{{ ticket.dateCreation | date:'dd/MM/yyyy' }}</td>
              <td>
                <div class="ticket-actions">
                  <button mat-icon-button matTooltip="Voir détails" [routerLink]="['/admin/tickets', ticket.id]" (click)="$event.stopPropagation()">
                    <mat-icon>visibility</mat-icon>
                  </button>
                  <button mat-icon-button matTooltip="Modifier" [routerLink]="['/admin/tickets', ticket.id, 'edit']" (click)="$event.stopPropagation()">
                    <mat-icon>edit</mat-icon>
                  </button>
                </div>
              </td>
            </tr>
            
            <!-- Indicateur de chargement -->
            <tr *ngIf="loading()">
              <td colspan="7" class="loading-message">
                <div class="loading-indicator">
                  <mat-icon class="loading-icon">hourglass_top</mat-icon>
                  <p>Chargement des tickets récents en cours...</p>
                </div>
              </td>
            </tr>
            
            <!-- Message si aucun ticket après chargement -->
            <tr *ngIf="recentTickets().length === 0 && !loading()">
              <td colspan="7" class="no-tickets-message">
                <div class="empty-message-container elegant">
                  <div class="icon-container">
                    <mat-icon>search_off</mat-icon>
                  </div>
                  <h3>Aucun ticket trouvé</h3>
                  <p class="empty-message-subtitle">Aucun ticket ne correspond à vos critères de recherche actuels.</p>
                  <button mat-stroked-button class="reset-filters-button" (click)="loadData()">
                    <mat-icon>filter_alt_off</mat-icon>
                    Réinitialiser les filtres
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 16px;
      max-width: 1280px;
      margin: 0 auto;
    }
    
    .title-container {
      margin-bottom: 30px;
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
      background: linear-gradient(to right, #1a2b47, #25cdb0); /* Dégradé SPOC */
      margin-top: 5px;
      margin-bottom: 30px;
    }
    
    /* Les styles pour le message d'absence de tickets sont désormais dans table-styles.scss */
    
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
    
    /* Tickets ouverts - Bleu (#17a2b8) */
    .open-card {
      border-top: 4px solid #17a2b8;
      box-shadow: 0 4px 12px rgba(23, 162, 184, 0.1);
    }
    
    .open-card:hover {
      box-shadow: 0 8px 24px rgba(23, 162, 184, 0.2);
      transform: translateY(-3px);
    }
    
    .open-icon {
      background-color: #17a2b8;
      box-shadow: 0 4px 12px rgba(23, 162, 184, 0.2);
    }
    
    .open-btn {
      color: #17a2b8;
    }
    
    /* Tickets en attente - Jaune (#ffc107) */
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
    
    /* Tickets en cours - Orange (#FF9800) */
    .in-progress-card {
      border-top: 4px solid #FF9800;
      box-shadow: 0 4px 12px rgba(255, 152, 0, 0.1);
    }
    
    .in-progress-card:hover {
      box-shadow: 0 8px 24px rgba(255, 152, 0, 0.2);
      transform: translateY(-3px);
    }
    
    .in-progress-icon {
      background-color: #FF9800;
      box-shadow: 0 4px 12px rgba(255, 152, 0, 0.2);
    }
    
    .in-progress-btn {
      color: #FF9800;
    }
    
    /* Tickets résolus - Vert (#28a745) */
    .resolved-card {
      border-top: 4px solid #28a745;
      box-shadow: 0 4px 12px rgba(40, 167, 69, 0.1);
    }
    
    .resolved-card:hover {
      box-shadow: 0 8px 24px rgba(40, 167, 69, 0.2);
      transform: translateY(-3px);
    }
    
    .resolved-icon {
      background-color: #28a745;
      box-shadow: 0 4px 12px rgba(40, 167, 69, 0.2);
    }
    
    .resolved-btn {
      color: #28a745;
    }
    
    /* Tickets non attribués - Rouge */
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
    
    .section-divider {
      margin: 24px 0;
    }
    
    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 16px;
      padding-bottom: 8px;
      border-bottom: 1px solid rgba(26, 43, 71, 0.1);
    }
    
    .simple-link {
      color: #1a2b47;
      text-decoration: none;
      font-weight: 500;
      padding: 6px 12px;
      border-radius: 4px;
      transition: all 0.2s ease;
      background: linear-gradient(to right, #1a2b47, #25cdb0);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
    }
    
    .simple-link:hover {
      opacity: 0.9;
      text-decoration: underline;
    }
    
    .section-title-wrapper {
      display: flex;
      align-items: center;
      margin-bottom: 4px;
    }
    
    .section-title-wrapper h2 {
      margin: 0;
      padding: 0;
      font-size: 22px;
      font-weight: 600;
      color: #1a2b47;
      line-height: 1.2;
    }
    
    .section-title-wrapper .title-underline {
      margin-top: 5px;
    }
    
    .section-title {
      display: flex;
      flex-direction: column;
      margin-bottom: 0;
    }
    
    .section-title h2 {
      margin: 0;
      padding: 0;
      line-height: 1.2;
    }
    
    .section-title .section-icon {
      margin-bottom: 5px;
      align-self: flex-start;
    }
    
    .section-underline {
      margin-top: 5px;
      margin-bottom: 10px;
    }
    
    .section-icon {
      color: #1a2b47;
      margin-right: 12px;
      background: linear-gradient(45deg, rgba(26, 43, 71, 0.1), rgba(37, 205, 176, 0.1));
      border-radius: 8px;
      padding: 8px;
      height: 24px;
      width: 24px;
    }
    
    .section-icon-3d {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      margin-right: 16px;
      background: #1a2b47;
      border-radius: 12px;
      height: 42px;
      width: 42px;
      position: relative;
      transform: perspective(500px) rotateY(-15deg) rotateX(10deg);
      box-shadow: 
        0 5px 15px rgba(26, 43, 71, 0.3),
        8px 8px 15px rgba(26, 43, 71, 0.2),
        inset 2px 2px 5px rgba(255, 255, 255, 0.2),
        inset -2px -2px 5px rgba(0, 0, 0, 0.2);
      transition: all 0.3s ease;
    }
    
    .section-icon-3d:hover {
      transform: perspective(500px) rotateY(-5deg) rotateX(5deg) translateZ(10px);
      box-shadow: 
        0 8px 20px rgba(26, 43, 71, 0.4),
        12px 12px 20px rgba(26, 43, 71, 0.3),
        inset 2px 2px 8px rgba(255, 255, 255, 0.3),
        inset -2px -2px 8px rgba(0, 0, 0, 0.3);
    }
    
    .section-icon-3d::after {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0));
      border-radius: 12px;
      z-index: 1;
    }
    
    .section-icon-3d mat-icon {
      font-size: 24px;
      height: 24px;
      width: 24px;
      color: white;
      z-index: 2;
      filter: drop-shadow(0 2px 3px rgba(0, 0, 0, 0.3));
    }
    
    .section-title h2 {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      color: #1a2b47;
      position: relative;
    }
    
    .tickets-table-container {
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 4px 15px rgba(26, 43, 71, 0.1);
    }
    
    .recent-tickets-table {
      width: 100%;
      border-collapse: separate;
      border-spacing: 0;
    }
    
    .recent-tickets-table th, .recent-tickets-table td {
      padding: 14px 16px;
      text-align: left;
      border-bottom: 1px solid #eee;
    }
    
    .recent-tickets-table th {
      background-color: #f5f7fa;
      font-weight: 600;
      color: #1a2b47;
      letter-spacing: 0.3px;
      text-transform: uppercase;
      font-size: 12px;
      border-bottom: 2px solid #e0e6ed;
    }
    
    .recent-tickets-table th:first-child {
      border-top-left-radius: 10px;
    }
    
    .recent-tickets-table th:last-child {
      border-top-right-radius: 10px;
    }
    
    .ticket-row {
      cursor: pointer;
      transition: all 0.2s ease;
    }
    
    .ticket-row:hover {
      background-color: rgba(37, 205, 176, 0.05);
      transform: translateY(-1px);
      box-shadow: 0 2px 5px rgba(0,0,0,0.03);
    }
    
    .even-row {
      background-color: #fafbfd;
    }
    
    .status-badge, .priority-badge {
      display: inline-flex;
      align-items: center;
      padding: 5px 10px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
    }
    
    .status-open {
      background-color: #e8f0fe;
      color: #1a73e8;
    }
    
    .status-pending {
      background-color: #fff8e6;
      color: #f6a609;
    }
    
    .status-resolved {
      background-color: #e6f4ea;
      color: #1e8e3e;
    }
    
    .status-closed {
      background-color: #f2f2f2;
      color: #5f6368;
    }
    
    .priority-high {
      background-color: #fce8e6;
      color: #d93025;
    }
    
    .priority-medium {
      background-color: #fef7e0;
      color: #f29900;
    }
    
    .priority-low {
      background-color: #e6f4ea;
      color: #1e8e3e;
    }
    
    .ticket-actions {
      display: flex;
      gap: 8px;
    }
    
    .no-tickets-message {
      text-align: center;
      padding: 32px;
      font-size: 16px;
      color: #5f6368;
    }
    
    /* Styles pour l'indicateur de chargement */
    .loading-message {
      text-align: center;
      padding: 32px;
      font-size: 16px;
      color: #5f6368;
    }
    
    .loading-indicator {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 16px;
    }
    
    .loading-icon {
      font-size: 36px;
      height: 36px;
      width: 36px;
      color: #1a2b47;
      animation: rotate 1.5s infinite linear;
    }
    
    @keyframes rotate {
      0% {
        transform: rotate(0deg);
      }
      100% {
        transform: rotate(360deg);
      }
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
    
    /* Responsive styles */
    @media (max-width: 768px) {
      .stats-cards {
        grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      }
      
      .section-header {
        flex-direction: column;
        align-items: flex-start;
        gap: 12px;
      }
      
      .recent-tickets-table thead th:nth-child(4),
      .recent-tickets-table tbody td:nth-child(4),
      .recent-tickets-table thead th:nth-child(5),
      .recent-tickets-table tbody td:nth-child(5) {
        display: none;
      }
    }
  `]
})
export class DashboardComponent implements OnInit, OnDestroy {
  // Subject pour gérer la désinscription des observables
  private destroy$ = new Subject<void>();

  // Signaux pour stocker les données
  ticketStats = signal<TicketStats>({
    open: 0,
    pending: 0,
    resolved: 0,
    unassigned: 0
  });
  
  recentTickets = signal<any[]>([]);
  loading = signal<boolean>(true);
  statuts = signal<Statut[]>([]);
  priorites = signal<Priorite[]>([]); // Ajouter un signal pour suivre l'état de chargement
  
  constructor(
    private ticketService: TicketService,
    private loadingService: LoadingService
  ) {}
  
  ngOnInit(): void {
    // Charger d'abord les données de référence (statuts et priorités)
    this.loadReferenceData();
    
    // Puis charger les données des tickets
    this.loadData();
  }
  
  ngOnDestroy(): void {
    // Nettoyer les souscriptions à la destruction du composant
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadReferenceData(): void {
    // Charger les statuts
    this.ticketService.getStatuts().subscribe({
      next: (statuts) => {
        this.statuts.set(statuts);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des statuts:', error);
      }
    });

    // Charger les priorités
    this.ticketService.getPriorites().subscribe({
      next: (priorites) => {
        this.priorites.set(priorites);
      },
      error: (error) => {
        console.error('Erreur lors du chargement des priorités:', error);
      }
    });
  }
  
  loadData(): void {
    this.loadingService.startLoading();
    this.loading.set(true); // Démarrer le chargement
    
    // Récupérer tous les tickets pour calculer les vraies statistiques
    this.ticketService.getTickets(0, 1000).subscribe({
      next: (response) => {
        const allTickets = response.tickets;
        
        // Calculer les statistiques basées sur les vrais statuts
        const stats: TicketStats = {
          open: 0,
          pending: 0,
          resolved: 0,
          unassigned: 0
        };
        
        allTickets.forEach((ticket: any) => {
          // Basé sur les statuts observés dans l'image 3:
          // OUVERT (statutId: 1), EN COURS (statutId: 2), FERMÉ (statutId: 3)
          switch (ticket.statutId) {
            case 1: // OUVERT
              stats.open++;
              break;
            case 2: // EN COURS / En attente
              stats.pending++;
              break;
            case 3: // FERMÉ / Résolu
            case 4: // RÉSOLU (si existe)
              stats.resolved++;
              break;
          }
          
          // Compter les tickets non assignés (sans agentId)
          if (!ticket.agentId) {
            stats.unassigned++;
          }
        });
        
        this.ticketStats.set(stats);
        
        // Limiter aux 5 tickets les plus récents pour l'affichage
        const recentTickets = allTickets
          .sort((a, b) => new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime())
          .slice(0, 5)
          .map((ticket: any) => {
            // Enrichir les tickets avec les informations de département et d'agent
            return {
              ...ticket,
              departement: this.getDepartmentName(ticket.departementId),
              agentNom: ticket.agentId ? this.getAgentName(ticket.agentId) : 'Non assigné'
            };
          });
        
        this.recentTickets.set(recentTickets);
        this.loading.set(false); // Terminer le chargement
        this.loadingService.stopLoading();
      },
      error: (error: any) => {
        console.error('Erreur lors du chargement des tickets :', error);
        this.loading.set(false); // Terminer le chargement même en cas d'erreur
        this.loadingService.stopLoading();
      }
    });
  }
  
  getStatusName(id: number): string {
    const status = this.statuts().find(s => s.id === id);
    return status ? status.nom : 'Inconnu';
  }
  
  getStatusColor(id: number): string {
    // Rechercher le statut par ID pour obtenir sa couleur
    const status = this.statuts().find(s => s.id === id);
    return status ? status.couleur : '#cccccc'; // Couleur par défaut si non trouvé
  }
  
  getPriorityName(id: number): string {
    const priority = this.priorites().find(p => p.id === id);
    return priority ? priority.nom : 'Inconnue';
  }

  getPriorityColor(id: number): string {
    // Rechercher la priorité par ID pour obtenir sa couleur
    const priority = this.priorites().find(p => p.id === id);
    return priority ? priority.couleur : '#cccccc'; // Couleur par défaut si non trouvée
  }
  
  /**
   * Obtient le nom du département à partir de son ID
   */
  getDepartmentName(id: number): string {
    // Map des noms de départements selon les IDs
    const departementMap: Record<number, string> = {
      1: 'Technique',
      2: 'Commercial / Marketing (Cabinet)',
      3: 'Administratif & Financier (Cabinet)'
    };
    return departementMap[id] || 'Non défini';
  }
  
  /**
   * Obtient le nom de l'agent à partir de son ID
   */
  getAgentName(id: number): string {
    return this.ticketService.getAgentName(id);
  }
  
  // getPriorityColor est déjà défini plus haut
  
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
}
