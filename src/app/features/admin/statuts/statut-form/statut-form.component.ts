import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatRadioModule } from '@angular/material/radio';
import { MatCardModule } from '@angular/material/card';
import { NotificationService } from '../../../../core/services/notification.service';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { Statut } from '../../../../core/models/statut.model';
import { StatutService } from '../../../../core/services/statut.service';
import { LoadingService } from '../../../../core/services/loading.service';

@Component({
  selector: 'app-statut-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatFormFieldModule,
    MatInputModule,
    MatCheckboxModule,
    MatButtonModule,
    MatIconModule,
    MatRadioModule,
    MatCardModule,
    MatTooltipModule
  ],
  templateUrl: './statut-form.component.html',
  styleUrls: ['./statut-form.component.scss']
})
export class StatutFormComponent implements OnInit, OnDestroy {
  statutForm!: FormGroup;
  isEditMode = false;
  pageTitle = 'Nouveau statut';
  loading = false;
  statutId?: number;
  statut?: Statut;
  
  // Palette de couleurs suggérées (pas limitatif)
  availableColors = [
    { value: '#17a2b8', name: 'Bleu (Nouveau)', textColor: '#ffffff' },
    { value: '#FF9800', name: 'Orange (En cours)', textColor: '#ffffff' },
    { value: '#ffc107', name: 'Jaune (En attente)', textColor: '#333333' },
    { value: '#28a745', name: 'Vert (Résolu)', textColor: '#ffffff' },
    { value: '#555', name: 'Gris (Fermé)', textColor: '#ffffff' },
    { value: '#9c27b0', name: 'Violet', textColor: '#ffffff' },
    { value: '#e91e63', name: 'Rose', textColor: '#ffffff' },
    { value: '#3f51b5', name: 'Indigo', textColor: '#ffffff' },
    { value: '#f44336', name: 'Rouge', textColor: '#ffffff' },
    { value: '#4caf50', name: 'Vert clair', textColor: '#ffffff' },
    { value: '#795548', name: 'Marron', textColor: '#ffffff' },
    { value: '#607d8b', name: 'Bleu-gris', textColor: '#ffffff' }
  ];
  
  private destroy$ = new Subject<void>();
  
  constructor(
    private fb: FormBuilder,
    private statutService: StatutService,
    private loadingService: LoadingService,
    private route: ActivatedRoute,
    private router: Router,
    private notificationService: NotificationService
  ) {}
  
  ngOnInit(): void {
    // On observe les changements du signal loading
    this.loading = this.loadingService.loading();

    this.route.paramMap
      .pipe(takeUntil(this.destroy$))
      .subscribe(params => {
        const id = params.get('id');
        if (id) {
          this.isEditMode = true;
          this.statutId = +id;
          this.pageTitle = 'Modifier un statut';
          this.loadStatut(this.statutId);
        } else {
          this.initForm();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  
  loadStatut(id: number): void {
    this.statutService.statuts$
      .pipe(takeUntil(this.destroy$))
      .subscribe(statuts => {
        const foundStatut = statuts.find(s => s.id === id);
        if (foundStatut) {
          // Conversion explicite pour éviter les problèmes de typage
          this.statut = {
            id: foundStatut.id,
            nom: foundStatut.nom,
            description: foundStatut.description || '', // S'assurer que description n'est jamais undefined
            couleur: foundStatut.couleur,
            ordre: foundStatut.ordre,
            final: foundStatut.final
          };
        }
        if (this.statut) {
          this.initForm();
        } else {
          this.showError(`Statut avec l'ID ${id} non trouvé`);
          this.router.navigate(['/admin/statuts']);
        }
      });
  }
  
  initForm(): void {
    this.statutForm = this.fb.group({
      nom: [this.statut?.nom || '', [Validators.required, Validators.maxLength(50)]],
      description: [this.statut?.description || '', Validators.maxLength(200)],
      couleur: [this.statut?.couleur || this.availableColors[0].value, Validators.required],
      final: [this.statut?.final || false]
    });
  }
  
  onSubmit(): void {
    if (this.statutForm.valid) {
      const statutData = this.statutForm.value;
      
      if (this.isEditMode && this.statutId) {
        const updatedStatut: Statut = {
          ...statutData,
          id: this.statutId
        };
        
        this.statutService.updateStatut(updatedStatut)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: () => {
              this.showSuccess('Statut mis à jour avec succès');
              this.router.navigate(['/admin/statuts']);
            },
            error: (error) => this.showError('Erreur lors de la mise à jour du statut')
          });
      } else {
        this.statutService.createStatut(statutData)
          .pipe(takeUntil(this.destroy$))
          .subscribe({
            next: () => {
              this.showSuccess('Statut créé avec succès');
              this.router.navigate(['/admin/statuts']);
            },
            error: (error) => this.showError('Erreur lors de la création du statut')
          });
      }
    }
  }
  
  onCancel(): void {
    this.router.navigate(['/admin/statuts']);
  }
  
  // Helper method pour obtenir la couleur de texte appropriée
  getTextColor(color: string): string {
    const foundColor = this.availableColors.find(c => c.value === color);
    return foundColor ? foundColor.textColor : '#ffffff';
  }

  // Méthode pour gérer le changement de couleur du color picker
  onColorChange(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input && input.value) {
      this.statutForm.get('couleur')?.setValue(input.value);
    }
  }

  private showSuccess(message: string): void {
    this.notificationService.success(message);
  }

  private showError(message: string): void {
    this.notificationService.error(message);
  }
}
