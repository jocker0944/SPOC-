import { Component, OnInit, OnDestroy, inject, effect } from '@angular/core';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { CommonModule } from '@angular/common';
import { RealTimeService, RealtimeEvent } from '../../services/real-time.service';
import { AuthService } from '../../services/auth.service';
import { TicketService } from '../../services/ticket.service';
import { CommentService } from '../../services/comment.service';
import { StatutService } from '../../services/statut.service';
import { PrioriteService } from '../../services/priorite.service';
import { Statut } from '../../models/ticket.model';
import { Priorite } from '../../models/priorite.model';

@Component({
  selector: 'app-sync-manager',
  standalone: true,
  imports: [CommonModule],
  template: `
    <!-- Composant invisible qui gère la synchronisation -->
    <div *ngIf="connected" class="sync-status">
      <div class="sync-indicator connected"></div>
      <span class="sync-text">Synchronisé</span>
    </div>
    <div *ngIf="!connected" class="sync-status">
      <div class="sync-indicator disconnected"></div>
      <span class="sync-text">Hors ligne</span>
    </div>
  `,
  styles: [`
    .sync-status {
      position: fixed;
      bottom: 10px;
      right: 10px;
      display: flex;
      align-items: center;
      padding: 5px 10px;
      border-radius: 20px;
      background-color: rgba(255, 255, 255, 0.8);
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      z-index: 1000;
      font-size: 12px;
    }
    .sync-indicator {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      margin-right: 5px;
    }
    .connected {
      background-color: #28a745;
    }
    .disconnected {
      background-color: #dc3545;
    }
    .sync-text {
      color: #333;
    }
  `]
})
export class SyncManagerComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  private realTimeService = inject(RealTimeService);
  private authService = inject(AuthService);
  private ticketService = inject(TicketService);
  private commentService = inject(CommentService);
  private statutService = inject(StatutService);
  private prioriteService = inject(PrioriteService);

  connected = false;

  constructor() {
    // Utiliser un effect pour réagir aux changements d'état d'authentification
    effect(() => {
      const isAuthenticated = this.authService.isAuthenticated();
      
      if (isAuthenticated) {
        console.log('Utilisateur authentifié, connexion au service de synchronisation');
        this.realTimeService.connect();
      } else {
        console.log('Utilisateur non authentifié, déconnexion du service de synchronisation');
        this.realTimeService.disconnect();
      }
    });
  }
  
  ngOnInit(): void {
    // Observer l'état de connexion
    this.realTimeService.connected$
      .pipe(takeUntil(this.destroy$))
      .subscribe(connected => {
        this.connected = connected;
        console.log('Statut de connexion:', connected ? 'Connecté' : 'Déconnecté');
        
        if (connected) {
          // Une fois connecté, s'abonner aux salles spécifiques pour statuts et priorités
          this.realTimeService.joinRoom('statut-sync');
          this.realTimeService.joinRoom('priorite-sync');
        }
      });
      
    // Écouter les événements de statuts provenant du backend
    this.realTimeService.customEvents$
      .pipe(takeUntil(this.destroy$))
      .subscribe(event => {
        if (!event) return;
        
        // Traiter les événements liés aux statuts
        if (event.type === 'statut') {
          console.log('SyncManager: Événement statut reçu', event);
          this.handleStatutEvent(event);
        }
        
        // Traiter les événements liés aux priorités
        if (event.type === 'priorite') {
          console.log('SyncManager: Événement priorité reçu', event);
          this.handlePrioriteEvent(event);
        }
      });
      
    // Synchroniser les modifications locales des statuts vers le backend
    this.statutService.statuts$
      .pipe(takeUntil(this.destroy$))
      .subscribe(statuts => {
        if (statuts && statuts.length > 0 && this.connected) {
          // Émettre un événement pour synchroniser les statuts
          this.emitStatutsSync(statuts);
        }
      });
      
    // Synchroniser les modifications locales des priorités vers le backend
    this.prioriteService.priorites$
      .pipe(takeUntil(this.destroy$))
      .subscribe(priorites => {
        if (priorites && priorites.length > 0 && this.connected) {
          // Émettre un événement pour synchroniser les priorités
          this.emitPrioritesSync(priorites);
        }
      });
  }
  
  /**
   * Gère les événements de statuts reçus du backend
   * @param event Événement temps réel concernant les statuts
   */
  private handleStatutEvent(event: RealtimeEvent<any>): void {
    if (event.action === 'sync') {
      const statuts = event.data as Statut[];
      if (statuts && Array.isArray(statuts)) {
        console.log('SyncManager: Synchronisation des statuts depuis le backend', statuts);
        // Mettre à jour les statuts locaux avec ceux reçus du backend
        // En utilisant un délai pour éviter les boucles de synchronisation
        setTimeout(() => {
          // Vérifier si les statuts sont différents avant de mettre à jour
          const currentStatuts = this.statutService.statuts();
          if (this.areStatutsDifferent(currentStatuts, statuts)) {
            // Mettre à jour chaque statut individuellement pour conserver l'historique des changements
            statuts.forEach(statut => {
              const existingStatut = currentStatuts.find(s => s.id === statut.id);
              if (!existingStatut) {
                // Nouveau statut
                this.statutService.createStatut(statut).subscribe();
              } else if (JSON.stringify(existingStatut) !== JSON.stringify(statut)) {
                // Statut modifié
                this.statutService.updateStatut(statut).subscribe();
              }
            });
            
            // Gérer les suppressions de statuts
            currentStatuts.forEach(current => {
              if (!statuts.some(s => s.id === current.id)) {
                // Statut supprimé du backend
                this.statutService.deleteStatut(current.id).subscribe();
              }
            });
          }
        }, 500);
      }
    }
  }
  
  /**
   * Compare deux listes de statuts pour détecter des différences
   */
  private areStatutsDifferent(list1: Statut[], list2: Statut[]): boolean {
    if (list1.length !== list2.length) return true;
    
    for (const statut1 of list1) {
      const statut2 = list2.find(s => s.id === statut1.id);
      if (!statut2 || JSON.stringify(statut1) !== JSON.stringify(statut2)) {
        return true;
      }
    }
    
    return false;
  }
  
  /**
   * Gère les événements de priorités reçus du backend
   * @param event Événement temps réel concernant les priorités
   */
  private handlePrioriteEvent(event: RealtimeEvent<any>): void {
    if (event.action === 'sync') {
      const priorites = event.data as Priorite[];
      if (priorites && Array.isArray(priorites)) {
        console.log('SyncManager: Synchronisation des priorités depuis le backend', priorites);
        
        // Mettre à jour les priorités locales avec celles reçues du backend
        // En utilisant un délai pour éviter les boucles de synchronisation
        setTimeout(() => {
          priorites.forEach(priorite => {
            if (priorite.id) {
              this.prioriteService.updatePriorite(priorite.id, priorite).subscribe();
            } else {
              this.prioriteService.createPriorite(priorite).subscribe();
            }
          });
        }, 500);
      }
    }
  }
  
  /**
   * Émet un événement pour synchroniser les statuts
   * @param statuts Liste des statuts à synchroniser
   */
  private emitStatutsSync(statuts: Statut[]): void {
    if (!this.connected) return;
    
    console.log('SyncManager: Émission des statuts pour synchronisation', statuts);
    this.realTimeService.emitCustomEvent('statut', 'sync', statuts);
  }
  
  /**
   * Émet un événement pour synchroniser les priorités
   * @param priorites Liste des priorités à synchroniser
   */
  private emitPrioritesSync(priorites: Priorite[]): void {
    if (!this.connected) return;
    
    console.log('SyncManager: Émission des priorités pour synchronisation', priorites);
    this.realTimeService.emitCustomEvent('priorite', 'sync', priorites);
  }

  ngOnDestroy(): void {
    // Quitter les salles de synchronisation
    if (this.connected) {
      this.realTimeService.leaveRoom('statut-sync');
      this.realTimeService.leaveRoom('priorite-sync');
    }
    
    this.destroy$.next();
    this.destroy$.complete();
  }
}
