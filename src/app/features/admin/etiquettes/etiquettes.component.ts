import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

// Material imports
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { NotificationService } from '../../../core/services/notification.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { MatChipsModule } from '@angular/material/chips';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatSelectModule } from '@angular/material/select';

// Services et utilitaires
import { Etiquette, EtiquetteService } from '../../../core/services/etiquette.service';
import { LoadingService } from '../../../core/services/loading.service';
import { Observable, of, catchError, finalize, tap } from 'rxjs';

@Component({
  selector: 'app-etiquettes',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatDividerModule,
    MatChipsModule,
    MatDialogModule,
    MatSelectModule
  ],
  templateUrl: './etiquettes.component.html',
  styleUrls: ['./etiquettes.component.scss']
})
export class EtiquettesComponent implements OnInit {
  private loadingService = inject(LoadingService);
  private etiquetteService = inject(EtiquetteService);
  private notificationService = inject(NotificationService);
  private router = inject(Router);

  // Observables
  etiquettes$!: Observable<Etiquette[]>;
  loading$!: Observable<boolean>;
  error$!: Observable<string | null>;

  // Couleurs prédéfinies pour les étiquettes
  availableColors: string[] = [
    '#00a0b0', // Turquoise SPOC
    '#1a2b47', // Bleu foncé SPOC
    '#f44336', // Rouge (accent)
    '#4CAF50', // Vert
    '#2196F3', // Bleu
    '#9C27B0', // Violet
    '#FF9800', // Orange
    '#795548', // Marron
    '#607D8B', // Bleu gris
    '#E91E63'  // Rose
  ];



  // Configuration du tableau
  displayedColumns: string[] = ['id', 'nom', 'couleur', 'actions'];

  ngOnInit(): void {
    // S'abonner aux données du service
    this.etiquettes$ = this.etiquetteService.etiquettes$;
    this.loading$ = this.etiquetteService.loading$;
    this.error$ = this.etiquetteService.error$;
    
    // Charger les étiquettes au démarrage
    this.etiquetteService.loadEtiquettes();
  }



  loadEtiquettes(): void {
    this.etiquetteService.loadEtiquettes();
  }



  deleteEtiquette(etiquette: Etiquette): void {
    if (confirm(`Êtes-vous sûr de vouloir supprimer l'étiquette "${etiquette.nom}" ?`)) {
      this.etiquetteService.deleteEtiquette(etiquette.id).subscribe({
        next: () => {
          this.notificationService.success('Étiquette supprimée avec succès');
        },
        error: () => {
          this.notificationService.error('Erreur lors de la suppression');
        }
      });
    }
  }

}
