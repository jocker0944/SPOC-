import { CommonModule, DatePipe } from '@angular/common';
import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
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
import { AuthService } from '../../../core/services/auth.service';

interface TicketStats {
  open: number;
  pending: number;
  resolved: number;
  total: number;
}

interface Ticket {
  id: number;
  titre: string;
  statutId: number;
  prioriteId?: number;
  dateCreation: Date;
  agentId?: number;
  agentNom?: string;
  departementId?: number;
  departement?: string;
}

@Component({
  selector: 'app-client-dashboard',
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
      <!-- Tableau de bord vide - contenu supprimé -->
      <div class="empty-dashboard">
        <a class="action-btn action-btn-icon" routerLink="/client/tickets/new">
          <mat-icon>add</mat-icon>
          Nouveau ticket
        </a>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 16px;
      max-width: 1280px;
      margin: 0 auto;
    }
    
    .empty-dashboard {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 400px;
    }
    
    
    .stats-cards {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: 20px;
      margin-bottom: 30px;
    }
    
    .stats-card {
      background-color: #f5f7fa;
      border-radius: 8px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      transition: transform 0.2s, box-shadow 0.2s;
      position: relative;
    }
    
    .stats-card-content {
      padding: 16px;
      flex-grow: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
    }
    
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
    
    .stats-icon-container {
      display: flex;
      justify-content: center;
      width: 100%;
      margin-bottom: 5px;
    }
    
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
    
    .stats-action {
      padding: 10px 16px;
      display: flex;
      justify-content: center;
    }
    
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
    
    .open-card {
      border-top: 4px solid #17a2b8;
      box-shadow: 0 4px 12px rgba(23, 162, 184, 0.1);
    }
    
    .open-icon {
      background-color: #17a2b8;
      box-shadow: 0 4px 12px rgba(23, 162, 184, 0.2);
    }
    
    .open-btn {
      color: #17a2b8;
    }
    
    .pending-card {
      border-top: 4px solid #ffc107;
      box-shadow: 0 4px 12px rgba(255, 193, 7, 0.1);
    }
    
    .pending-icon {
      background-color: #ffc107;
      box-shadow: 0 4px 12px rgba(255, 193, 7, 0.2);
    }
    
    .pending-btn {
      color: #ffc107;
    }
    
    .resolved-card {
      border-top: 4px solid #28a745;
      box-shadow: 0 4px 12px rgba(40, 167, 69, 0.1);
    }
    
    .resolved-icon {
      background-color: #28a745;
      box-shadow: 0 4px 12px rgba(40, 167, 69, 0.2);
    }
    
    .resolved-btn {
      color: #28a745;
    }
    
    .total-card {
      border-top: 4px solid #6f42c1;
      box-shadow: 0 4px 12px rgba(111, 66, 193, 0.1);
    }
    
    .total-icon {
      background-color: #6f42c1;
      box-shadow: 0 4px 12px rgba(111, 66, 193, 0.2);
    }
    
    .total-btn {
      color: #6f42c1;
    }
    
    .section-divider {
      margin: 30px 0;
    }
    
    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }
    
    .section-title-wrapper {
      display: flex;
      align-items: center;
    }
    
    .section-icon-3d {
      margin-right: 12px;
      background: linear-gradient(135deg, #1a2b47, #25cdb0);
      width: 36px;
      height: 36px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 2px 2px 5px rgba(0, 0, 0, 0.2);
    }
    
    .section-icon-3d mat-icon {
      color: white;
    }
    
    .section-header h2 {
      margin: 0;
      font-size: 1.25rem;
      font-weight: 600;
      color: #1a2b47;
    }
    
    .simple-link {
      color: #25cdb0;
      text-decoration: none;
      font-weight: 500;
      display: flex;
      align-items: center;
      transition: all 0.2s;
    }
    
    .simple-link:hover {
      color: #1a2b47;
      text-decoration: underline;
    }
    
    .admin-card {
      background: white;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
      overflow: hidden;
      margin-bottom: 30px;
    }
    
    .tickets-table-container {
      overflow-x: auto;
    }
    
    .admin-table {
      width: 100%;
      border-collapse: separate;
      border-spacing: 0;
    }
    
    .admin-table th {
      background-color: #f5f7fa;
      color: #637085;
      font-weight: 600;
      padding: 12px 16px;
      text-align: left;
      border-bottom: 1px solid #e9ecef;
      font-size: 0.85rem;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .admin-table td {
      padding: 12px 16px;
      border-bottom: 1px solid #e9ecef;
      color: #495057;
      transition: background-color 0.2s;
    }
    
    .ticket-row {
      cursor: pointer;
    }
    
    .ticket-row:hover td {
      background-color: rgba(37, 205, 176, 0.05);
    }
    
    .even-row td {
      background-color: #f9fafc;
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
    
    .ticket-actions {
      display: flex;
      gap: 8px;
      justify-content: flex-end;
    }
    
    .empty-message-container {
      padding: 30px;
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
      color: #25cdb0;
    }
    
    @media (max-width: 768px) {
      .stats-cards {
        grid-template-columns: 1fr;
      }
      
      .admin-table th, .admin-table td {
        padding: 8px;
        font-size: 0.9rem;
      }
    }
  `]
})
export class ClientDashboardComponent implements OnInit, OnDestroy {
  private ticketService = inject(TicketService);
  private loadingService = inject(LoadingService);
  private authService = inject(AuthService);
  private destroy$ = new Subject<void>();
  
  // Signaux pour l'état du composant
  ticketStats = signal<TicketStats>({
    open: 0,
    pending: 0,
    resolved: 0,
    total: 0
  });
  
  recentTickets = signal<Ticket[]>([]);
  loading = signal<boolean>(false);
  
  // État des statuts et priorités
  statuts: Statut[] = [];
  priorites: Priorite[] = [];
  
  ngOnInit(): void {
    this.loadData();
    this.loadStatuts();
    this.loadPriorites();
  }
  
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  
  loadData(): void {
    this.loading.set(true);
    
    // Récupérer l'ID de l'utilisateur connecté
    const userId = this.authService.currentUser()?.id;
    
    if (userId) {
      // Charger les statistiques des tickets du client
      this.ticketService.getClientTicketsStats(userId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (stats) => {
            this.ticketStats.set(stats);
            this.loading.set(false);
          },
          error: (error) => {
            console.error('Erreur lors du chargement des statistiques:', error);
            this.loading.set(false);
          }
        });
      
      // Charger les tickets récents du client
      this.ticketService.getClientRecentTickets(userId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (tickets) => {
            this.recentTickets.set(tickets);
          },
          error: (error) => {
            console.error('Erreur lors du chargement des tickets récents:', error);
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
  
  getAgentName(agentId: number): string {
    return 'Agent #' + agentId; // À remplacer par l'appel au service approprié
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
