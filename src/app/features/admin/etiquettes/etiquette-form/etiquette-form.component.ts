import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

// Material imports
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NotificationService } from '../../../../core/services/notification.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';

// Services et utilitaires
import { Etiquette, EtiquetteService } from '../../../../core/services/etiquette.service';
import { LoadingService } from '../../../../core/services/loading.service';
import { Observable, of, catchError, finalize, tap } from 'rxjs';

@Component({
  selector: 'app-etiquette-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatDividerModule
  ],
  templateUrl: './etiquette-form.component.html',
  styleUrls: ['./etiquette-form.component.scss']
})
export class EtiquetteFormComponent implements OnInit {
  private loadingService = inject(LoadingService);
  private etiquetteService = inject(EtiquetteService);
  private notificationService = inject(NotificationService);
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // États
  loading = signal<boolean>(false);
  error = signal<string | null>(null);
  isEditMode = signal<boolean>(false);
  showColorPicker = signal<boolean>(false);
  etiquetteId = signal<number | null>(null);

  // Formulaire
  etiquetteForm!: FormGroup;

  // Couleurs prédéfinies pour les étiquettes
  availableColors: string[] = [
    // Couleurs de base
    '#00a0b0', // Turquoise SPOC
    '#1a2b47', // Bleu foncé SPOC
    '#25cdb0', // Turquoise-vert SPOC
    
    // Rouges / Roses
    '#f44336', // Rouge
    '#E91E63', // Rose
    '#9C27B0', // Violet
    '#673AB7', // Indigo
    '#FF1744', // Rouge vif
    '#D81B60', // Rose foncé
    '#C62828', // Rouge foncé
    '#AD1457', // Rose profond
    
    // Bleus
    '#2196F3', // Bleu
    '#03A9F4', // Bleu clair
    '#00BCD4', // Cyan
    '#3F51B5', // Indigo
    '#1565C0', // Bleu foncé
    '#0277BD', // Bleu profond
    '#01579B', // Bleu marine
    
    // Verts
    '#4CAF50', // Vert
    '#009688', // Teal
    '#8BC34A', // Vert clair
    '#CDDC39', // Citron vert
    '#006064', // Teal foncé
    '#1B5E20', // Vert foncé
    '#33691E', // Vert olive
    
    // Jaunes / Oranges / Marrons
    '#FFC107', // Ambre
    '#FF9800', // Orange
    '#FF5722', // Orange profond
    '#795548', // Marron
    '#FF6F00', // Ambre foncé
    '#E65100', // Orange foncé
    '#4E342E', // Marron foncé
    
    // Gris / Neutres
    '#607D8B', // Bleu gris
    '#9E9E9E', // Gris
    '#455A64', // Bleu gris foncé
    '#424242', // Gris foncé
    '#212121', // Presque noir
    '#263238'  // Bleu gris très foncé
  ];

  ngOnInit(): void {
    this.initForm();
    
    // Vérifier si nous sommes en mode édition
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode.set(true);
      this.etiquetteId.set(Number(id));
      this.loadEtiquette(Number(id));
    }
  }

  initForm(): void {
    this.etiquetteForm = this.fb.group({
      nom: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(30)]],
      couleur: ['#00a0b0', Validators.required] // Couleur par défaut (turquoise SPOC)
    });
  }

  loadEtiquette(id: number): void {
    this.loading.set(true);
    this.error.set(null);
    this.loadingService.startLoading();

    // Utiliser le service pour charger l'étiquette
    this.etiquetteService.getEtiquetteById(id).pipe(
      tap(etiquette => {
        if (etiquette) {
          this.etiquetteForm.patchValue({
            nom: etiquette.nom,
            couleur: etiquette.couleur
          });
        } else {
          this.error.set('Étiquette non trouvée');
          this.router.navigate(['/admin/etiquettes']);
        }
      }),
      catchError(error => {
        this.error.set('Impossible de charger l\'étiquette.');
        return of(null);
      }),
      finalize(() => {
        this.loading.set(false);
        this.loadingService.stopLoading();
      })
    ).subscribe();
  }

  toggleColorPicker(): void {
    this.showColorPicker.update(current => !current);
  }

  selectColor(color: string): void {
    this.etiquetteForm.get('couleur')?.setValue(color);
  }

  onSubmit(): void {
    if (this.etiquetteForm.invalid) {
      this.etiquetteForm.markAllAsTouched();
      return;
    }

    this.loading.set(true);
    this.loadingService.startLoading();
    const formValue = this.etiquetteForm.value;

    if (this.etiquetteId()) {
      // Mode édition
      const updatedEtiquette: Etiquette = {
        id: this.etiquetteId()!,
        nom: formValue.nom!,
        couleur: formValue.couleur!
      };

      // Utiliser le service pour mettre à jour l'étiquette
      this.etiquetteService.updateEtiquette(updatedEtiquette).pipe(
        tap(() => {
          this.notificationService.success('Étiquette mise à jour avec succès');
          this.router.navigate(['/admin/etiquettes']);
        }),
        catchError(error => {
          this.error.set('Erreur lors de la mise à jour de l\'étiquette');
          this.notificationService.error('Erreur lors de la mise à jour');
          return of(null);
        }),
        finalize(() => {
          this.loading.set(false);
          this.loadingService.stopLoading();
        })
      ).subscribe();
    } else {
      // Mode création
      const newEtiquette: Omit<Etiquette, 'id'> = {
        nom: formValue.nom!,
        couleur: formValue.couleur!
      };

      // Utiliser le service pour créer l'étiquette
      this.etiquetteService.createEtiquette(newEtiquette).pipe(
        tap(() => {
          this.notificationService.success('Étiquette créée avec succès');
          this.router.navigate(['/admin/etiquettes']);
        }),
        catchError(error => {
          this.error.set('Erreur lors de la création de l\'étiquette');
          this.notificationService.error('Erreur lors de la création');
          return of(null);
        }),
        finalize(() => {
          this.loading.set(false);
          this.loadingService.stopLoading();
        })
      ).subscribe();
    }
  }

  get nomControl() {
    return this.etiquetteForm.get('nom');
  }

  get couleurControl() {
    return this.etiquetteForm.get('couleur');
  }
}
