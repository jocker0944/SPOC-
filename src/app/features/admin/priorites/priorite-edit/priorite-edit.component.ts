import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { NotificationService } from '../../../../core/services/notification.service';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';
import { trigger, transition, style, animate } from '@angular/animations';
import { Observable, Subscription, catchError, finalize, of } from 'rxjs';

import { PrioriteService } from '../../../../core/services/priorite.service';
import { Priorite } from '../../../../core/models/priorite.model';

@Component({
  selector: 'app-priorite-edit',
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
    MatSelectModule,
    MatTooltipModule,
    MatDividerModule
  ],
  templateUrl: './priorite-edit.component.html',
  styleUrls: ['./priorite-edit.component.scss'],
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('300ms ease-out', style({ opacity: 1 })),
      ])
    ])
  ]
})
export class PrioriteEditComponent implements OnInit, OnDestroy {
  prioriteForm: FormGroup;
  isEditMode = false;
  prioriteId: number | null = null;
  loading = false;
  error: string | null = null;
  formSubmitted = false;
  backLink = '/admin/priorites';
  
  // Options pour les icônes
  icones: string[] = [
    'priority_high', 'warning', 'error', 'flag', 'whatshot', 'report_problem', 
    'flare', 'bolt', 'arrow_upward', 'keyboard_double_arrow_up', 'arrow_circle_up',
    'circle', 'lens', 'adjust', 'info', 'help', 'star', 'offline_pin'
  ];
  
  // Palette de couleurs prédéfinies
  couleurs: string[] = [
    '#f44336', // rouge
    '#e91e63', // rose
    '#9c27b0', // violet
    '#673ab7', // violet foncé
    '#3f51b5', // indigo
    '#2196f3', // bleu
    '#03a9f4', // bleu clair
    '#00bcd4', // cyan
    '#009688', // teal
    '#4caf50', // vert
    '#8bc34a', // vert clair
    '#cddc39', // lime
    '#ffc107', // ambre
    '#ff9800', // orange
    '#ff5722', // orange foncé
    '#795548', // marron
    '#607d8b', // bleu gris
    '#9e9e9e', // gris
  ];
  
  private subscription = new Subscription();

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private prioriteService: PrioriteService,
    private notificationService: NotificationService
  ) {
    // Initialisation du formulaire
    this.prioriteForm = this.fb.group({
      nom: ['', [Validators.required, Validators.maxLength(50)]],
      niveau: [0, [Validators.required, Validators.min(0), Validators.max(100)]],
      couleur: ['#3f51b5', Validators.required],
      icone: ['priority_high', Validators.required],
      description: ['', Validators.maxLength(200)]
    });
  }

  ngOnInit(): void {
    // Récupérer les informations de routage
    this.backLink = this.route.snapshot.data['backLink'] || '/admin/priorites';
    
    // Vérifier si on est en mode édition
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.prioriteId = +id;
      this.loadPriorite(this.prioriteId);
    } else {
      // Générer automatiquement un niveau approprié pour une nouvelle priorité
      this.generateNextLevel();
    }
  }

  /**
   * Charge les données d'une priorité existante
   */
  loadPriorite(id: number): void {
    this.loading = true;
    this.error = null;
    
    this.subscription.add(
      this.prioriteService.getPriorite(id).pipe(
        catchError(error => {
          this.loading = false;
          this.error = 'Impossible de charger la priorité. Elle n\'existe peut-être plus.';
          return of(null);
        })
      ).subscribe(priorite => {
        this.loading = false;
        if (priorite) {
          this.prioriteForm.patchValue({
            nom: priorite.nom,
            niveau: priorite.niveau,
            couleur: priorite.couleur,
            icone: priorite.icone,
            description: priorite.description || ''
          });
        }
      })
    );
  }

  /**
   * Génère automatiquement le prochain niveau disponible pour une nouvelle priorité
   */
  generateNextLevel(): void {
    this.subscription.add(
      this.prioriteService.getAllPriorites().subscribe(priorites => {
        if (priorites.length > 0) {
          // Trouver le niveau maximum existant et ajouter 10
          const maxNiveau = Math.max(...priorites.map(p => p.niveau));
          this.prioriteForm.patchValue({ niveau: maxNiveau + 10 });
        } else {
          // Si aucune priorité n'existe, commencer à 10
          this.prioriteForm.patchValue({ niveau: 10 });
        }
      })
    );
  }

  /**
   * Soumet le formulaire pour créer ou mettre à jour une priorité
   */
  onSubmit(): void {
    this.formSubmitted = true;
    
    if (this.prioriteForm.invalid) {
      return;
    }
    
    const prioriteData: Priorite = {
      ...this.prioriteForm.value
    };
    
    this.loading = true;
    this.error = null;
    
    if (this.isEditMode && this.prioriteId) {
      // Mise à jour
      prioriteData.id = this.prioriteId;
      
      this.subscription.add(
        this.prioriteService.updatePriorite(this.prioriteId, prioriteData).pipe(
          finalize(() => this.loading = false),
          catchError(error => {
            this.error = 'Erreur lors de la mise à jour de la priorité';
            return of(null);
          })
        ).subscribe(result => {
          if (result) {
            this.notificationService.success('Priorité mise à jour avec succès');
            this.router.navigate(['/admin/priorites']);
          }
        })
      );
    } else {
      // Création
      this.subscription.add(
        this.prioriteService.createPriorite(prioriteData).pipe(
          finalize(() => this.loading = false),
          catchError(error => {
            this.error = 'Erreur lors de la création de la priorité';
            return of(null);
          })
        ).subscribe(result => {
          if (result) {
            this.notificationService.success('Priorité créée avec succès');
            this.router.navigate(['/admin/priorites']);
          }
        })
      );
    }
  }

  /**
   * Vérifications des champs du formulaire pour l'affichage des erreurs
   */
  hasError(controlName: string, errorName: string): boolean {
    const control = this.prioriteForm.get(controlName);
    return (control?.invalid && (control?.dirty || control?.touched || this.formSubmitted) && control?.hasError(errorName)) || false;
  }

  /**
   * Navigation vers la liste des priorités
   */
  navigateToList(): void {
    this.router.navigate(['/admin/priorites']);
  }

  /**
   * Nettoie les souscriptions lors de la destruction du composant
   */
  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
