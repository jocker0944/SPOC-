import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { NotificationService } from '../../../core/services/notification.service';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { Subject, takeUntil } from 'rxjs';

// App imports
import { StatutListComponent } from './statut-list/statut-list.component';
import { StatutFormComponent } from './statut-form/statut-form.component';
import { StatutService, LoadingService } from '../../../core/services';

// Interfaces
export interface Statut {
  id: number;
  nom: string;
  description?: string;
  ordre: number;
  couleur: string;
  final: boolean;
}

@Component({
  selector: 'app-statuts',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatDividerModule,
    MatIconModule,
    MatButtonModule,
    StatutListComponent
  ],
  templateUrl: './statuts.component.html',
  styleUrls: ['./statuts.component.scss']
})
export class StatutsComponent implements OnInit, OnDestroy {
  private statutService = inject(StatutService);
  private loadingService = inject(LoadingService);
  private notificationService = inject(NotificationService);
  private destroy$ = new Subject<void>();

  // Signaux réactifs
  statuts = signal<Statut[]>([]);
  loading = signal<boolean>(false);
  error = signal<string | null>(null);
  defaultOrderValue = signal<number>(10);

  ngOnInit() {
    this.setupSubscriptions();
    this.loadStatuts();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  setupSubscriptions(): void {
    // On utilise directement les signaux du service au lieu des observables
    // Ce qui assure une synchronisation instantanée entre tous les composants
    
    // Effet automatique pour synchroniser les statuts
    this.loadStatuts();
    
    // Abonnement aux statuts pour les cas où d'autres composants modifient les données
    this.statutService.statuts$
      .pipe(takeUntil(this.destroy$))
      .subscribe((data: Statut[]) => {
        // Synchronisation avec signal local
        this.statuts.set(data);
        
        // Calculer l'ordre par défaut pour les nouveaux statuts
        if (data.length > 0) {
          const maxOrdre = Math.max(...data.map((s: Statut) => s.ordre));
          this.defaultOrderValue.set(maxOrdre + 10);
        }
      });

    // Abonnement à l'état de chargement
    this.statutService.loading$
      .pipe(takeUntil(this.destroy$))
      .subscribe((isLoading: boolean) => this.loading.set(isLoading));

    // Abonnement aux erreurs
    this.statutService.error$
      .pipe(takeUntil(this.destroy$))
      .subscribe((error: string | null) => this.error.set(error));
  }

  loadStatuts(): void {
    this.loadingService.startLoading();
    this.statutService.loadStatuts();
    this.loadingService.stopLoading();
  }

  // Ces méthodes sont maintenant gérées par le StatutFormComponent

  onDeleteStatut(statut: Statut): void {
    if (confirm(`Êtes-vous sûr de vouloir supprimer le statut "${statut.nom}" ?`)) {
      this.statutService.deleteStatut(statut.id).subscribe({
        next: () => {
          this.notificationService.success('Statut supprimé avec succès');
        },
        error: (error) => {
          this.notificationService.error('Erreur lors de la suppression du statut');
        }
      });
    }
  }

  onMoveStatut(data: { statut: Statut; direction: 'up' | 'down' }): void {
    const { statut, direction } = data;
    const currentStatuts = [...this.statuts()];
    const currentIndex = currentStatuts.findIndex(s => s.id === statut.id);
    
    if (direction === 'up' && currentIndex > 0) {
      const previousStatut = currentStatuts[currentIndex - 1];
      const tempOrdre = statut.ordre;
      
      const updatedStatutCurrent: Statut = { ...statut, ordre: previousStatut.ordre };
      const updatedStatutPrevious: Statut = { ...previousStatut, ordre: tempOrdre };
      
      this.statutService.updateStatut(updatedStatutCurrent).subscribe(() => {
        this.statutService.updateStatut(updatedStatutPrevious).subscribe(() => {
          this.notificationService.success('Ordre des statuts mis à jour');
        });
      });
    } else if (direction === 'down' && currentIndex < currentStatuts.length - 1) {
      const nextStatut = currentStatuts[currentIndex + 1];
      const tempOrdre = statut.ordre;
      
      const updatedStatutCurrent: Statut = { ...statut, ordre: nextStatut.ordre };
      const updatedStatutNext: Statut = { ...nextStatut, ordre: tempOrdre };
      
      this.statutService.updateStatut(updatedStatutCurrent).subscribe(() => {
        this.statutService.updateStatut(updatedStatutNext).subscribe(() => {
          this.notificationService.success('Ordre des statuts mis à jour');
        });
      });
    }
  }
}
