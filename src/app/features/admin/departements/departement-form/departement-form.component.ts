import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { NotificationService } from '../../../../core/services/notification.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipInputEvent, MatChipsModule } from '@angular/material/chips';
import { MatAutocompleteModule, MatAutocompleteSelectedEvent } from '@angular/material/autocomplete';
import { MatDividerModule } from '@angular/material/divider';
import { MatSelectModule } from '@angular/material/select';
import { EMPTY, of } from 'rxjs';
import { delay, tap, catchError, finalize, switchMap } from 'rxjs/operators';

// Import du service et des interfaces
import { DepartementService, Agent, Departement } from '../../../../core/services/departement.service';

@Component({
  selector: 'app-departement-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatButtonModule,
    MatInputModule,
    MatFormFieldModule,
    MatCheckboxModule,
    MatIconModule,
    MatCardModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatAutocompleteModule,
    MatDividerModule,
    MatSelectModule
  ],
  templateUrl: './departement-form.component.html',
  styles: [`
    .form-container {
      padding: 20px;
      max-width: 1000px;
      margin: 0 auto;
      background-color: #f5f7f9;
    }
    
    .page-title {
      font-size: 22px;
      font-weight: 600;
      color: #1c273c;
      margin-bottom: 8px;
    }

    .title-underline {
      width: 68px;
      height: 4px;
      background: linear-gradient(to right, #1a2b47 0%, #25cdb0 100%);
      border-radius: 0;
      margin-bottom: 30px;
    }
    
    .form-card {
      background-color: white;
      border-radius: 4px;
      padding: 24px;
      margin-bottom: 20px;
    }
    
    .form-section-title {
      font-size: 18px;
      font-weight: 500;
      margin-bottom: 20px;
      color: #1c273c;
    }
    
    .form-row {
      display: flex;
      flex-wrap: wrap;
      gap: 20px;
      margin-bottom: 20px;
    }
    
    .form-field {
      flex: 1;
      min-width: 200px;
    }
    
    .full-width {
      width: 100%;
    }
    
    .action-buttons {
      display: flex;
      justify-content: space-between;
      margin-top: 30px;
    }
    
    .submit-button {
      background-color: #0f8a7d;
      color: white;
    }
    
    .cancel-button {
      color: rgba(0, 0, 0, 0.7);
    }
    
    .loading-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: rgba(255, 255, 255, 0.7);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 9999;
    }
    
    .agent-list {
      margin-top: 20px;
    }
    
    .agent-item {
      padding: 10px;
      border-bottom: 1px solid #f0f0f0;
      display: flex;
      align-items: center;
    }
    
    .agent-item:last-child {
      border-bottom: none;
    }
    
    .agent-info {
      flex: 1;
    }
    
    .agent-name {
      font-weight: 500;
    }
    
    .agent-role {
      font-size: 12px;
      color: rgba(0, 0, 0, 0.6);
    }
    
    .chip-list {
      width: 100%;
    }
  `]
})
export class DepartementFormComponent implements OnInit {
  // Services injectés
  private _fb = inject(FormBuilder);
  private _route = inject(ActivatedRoute);
  private _router = inject(Router);
  private _notificationService = inject(NotificationService);
  private _departementService = inject(DepartementService);

  // Signaux pour l'état du composant
  private _loading = signal<boolean>(false);
  private _submitting = signal<boolean>(false);
  private _departement = signal<Departement | null>(null);
  private _allAgents = signal<Agent[]>([]);
  private _filteredAgents = signal<Agent[]>([]);

  // Accesseurs publics
  loading = this._loading.asReadonly();
  submitting = this._submitting.asReadonly();
  departement = this._departement.asReadonly();
  allAgents = this._allAgents.asReadonly();
  filteredAgents = this._filteredAgents.asReadonly();

  // Formulaire
  departementForm: FormGroup;
  isEditMode = false;
  departementId: number | null = null;
  selectedAgents: Agent[] = [];

  // Agents disponibles pour sélection
  availableAgents = this._departementService.availableAgents;

  constructor() {
    // Initialiser le formulaire
    this.departementForm = this._fb.group({
      nom: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
      description: ['', [Validators.maxLength(500)]],
      actif: [true]
    });
  }

  ngOnInit(): void {
    this._loading.set(true);
    
    // Récupérer l'ID du département si en mode édition
    this._route.paramMap.subscribe(params => {
      const id = params.get('id');
      
      if (id && id !== 'new') {
        this.isEditMode = true;
        this.departementId = parseInt(id);
        this.loadDepartement(this.departementId);
      } else {
        this._loading.set(false);
      }
    });
    
    // Charger tous les agents disponibles
    this.loadAgents();
  }

  /**
   * Charge les détails d'un département
   */
  loadDepartement(id: number): void {
    this._loading.set(true);
    
    this._departementService.getDepartementById(id).pipe(
      tap(departement => {
        if (!departement) {
          this._notificationService.error('Département non trouvé');
          this.navigateBack();
          return;
        }
        
        this.departementForm.patchValue({
          nom: departement.nom,
          description: departement.description,
          actif: departement.actif
        });
        
        this.selectedAgents = [...departement.agents];
      }),
      catchError(error => {
        console.error('Erreur lors du chargement du département', error);
        this._notificationService.error('Erreur lors du chargement du département');
        this.navigateBack();
        return EMPTY;
      }),
      finalize(() => {
        this._loading.set(false);
      })
    ).subscribe();
  }

  /**
   * Charge la liste des agents disponibles
   */
  loadAgents(): void {
    this._loading.set(true);
    
    // Chargement des agents depuis le service
    this._departementService.loadAvailableAgentsFromUsers().pipe(
      tap(agents => {
        // Filtrer les agents déjà sélectionnés
        const filteredAgents = agents.filter(a => !this.isAgentSelected(a));
        
        this._allAgents.set(agents);
        this._filteredAgents.set(filteredAgents);
      }),
      catchError(error => {
        console.error('Erreur lors du chargement des agents', error);
        return of([]);
      }),
      finalize(() => {
        this._loading.set(false);
      })
    ).subscribe();
  }

  /**
   * Filtre les agents en fonction de l'entrée utilisateur
   */
  filterAgents(event: Event): void {
    const value = (event.target as HTMLInputElement).value.toLowerCase();
    
    const filtered = this.allAgents().filter(agent => 
      !this.isAgentSelected(agent) && 
      (agent.nom.toLowerCase().includes(value) || 
       agent.prenom.toLowerCase().includes(value) || 
       agent.email.toLowerCase().includes(value))
    );
    
    this._filteredAgents.set(filtered);
  }

  /**
   * Vérifie si un agent est déjà sélectionné
   */
  isAgentSelected(agent: Agent): boolean {
    return this.selectedAgents.some(a => a.id === agent.id);
  }

  /**
   * Ajoute un agent à la sélection
   */
  addAgent(agent: Agent): void {
    if (!this.isAgentSelected(agent)) {
      // Si nous sommes en mode édition et avons déjà un ID de département, nous pouvons ajouter l'agent directement
      if (this.isEditMode && this.departementId) {
        this._loading.set(true);
        
        this._departementService.addAgentToDepartement(this.departementId, agent).pipe(
          finalize(() => this._loading.set(false))
        ).subscribe({
          next: (addedAgent) => {
            // Ajouter l'agent à notre sélection locale
            this.selectedAgents.push(addedAgent);
            
            // Mettre à jour la liste filtrée
            const filtered = this.allAgents().filter(a => !this.isAgentSelected(a));
            this._filteredAgents.set(filtered);
            
            this._notificationService.success(`Agent ${addedAgent.prenom} ${addedAgent.nom} ajouté avec succès`);
          },
          error: (error) => {
            console.error('Erreur lors de l\'ajout de l\'agent', error);
            this._notificationService.error('Erreur lors de l\'ajout de l\'agent');
          }
        });
      } else {
        // En mode création, nous ajoutons juste l'agent à notre sélection locale
        this.selectedAgents.push(agent);
        
        // Filtrer à nouveau les agents disponibles
        const filtered = this.allAgents().filter(a => !this.isAgentSelected(a));
        this._filteredAgents.set(filtered);
      }
    }
  }

  /**
   * Retire un agent de la sélection
   */
  removeAgent(agent: Agent): void {
    const index = this.selectedAgents.findIndex(a => a.id === agent.id);
    if (index !== -1) {
      // Si nous sommes en mode édition et avons déjà un ID de département, nous pouvons retirer l'agent directement
      if (this.isEditMode && this.departementId) {
        this._loading.set(true);
        
        this._departementService.removeAgentFromDepartement(this.departementId, agent.id).pipe(
          finalize(() => this._loading.set(false))
        ).subscribe({
          next: () => {
            // Retirer l'agent de notre sélection locale
            this.selectedAgents.splice(index, 1);
            
            // Mettre à jour la liste filtrée
            this._filteredAgents.set([...this.filteredAgents(), agent]);
            
            this._notificationService.success(`Agent ${agent.prenom} ${agent.nom} retiré avec succès`);
          },
          error: (error) => {
            console.error('Erreur lors du retrait de l\'agent', error);
            this._notificationService.error('Erreur lors du retrait de l\'agent');
          }
        });
      } else {
        // En mode création, nous retirons juste l'agent de notre sélection locale
        this.selectedAgents.splice(index, 1);
        
        // Mettre à jour la liste des agents filtrés
        this._filteredAgents.set([...this.filteredAgents(), agent]);
      }
    }
  }

  /**
   * Soumet le formulaire pour créer/modifier un département
   */
  submitForm(): void {
    if (this.departementForm.invalid) {
      this.departementForm.markAllAsTouched();
      return;
    }
    
    this._submitting.set(true);
    
    const formValue = this.departementForm.value;
    
    if (this.isEditMode && this.departementId) {
      // Mode édition
      const updates = {
        nom: formValue.nom,
        description: formValue.description,
        actif: formValue.actif,
        agents: this.selectedAgents
      };
      
      this._departementService.updateDepartement(this.departementId, updates).pipe(
        finalize(() => this._submitting.set(false))
      ).subscribe({
        next: (updatedDepartement) => {
          this._notificationService.success(`Département "${updatedDepartement.nom}" modifié avec succès`);
          this.navigateBack();
        },
        error: (error) => {
          console.error('Erreur lors de la mise à jour du département', error);
          this._notificationService.error('Erreur lors de la mise à jour du département');
        }
      });
    } else {
      // Mode création
      const newDepartement = {
        nom: formValue.nom,
        description: formValue.description,
        actif: formValue.actif,
        agents: this.selectedAgents
      };
      
      this._departementService.addDepartement(newDepartement).pipe(
        finalize(() => this._submitting.set(false))
      ).subscribe({
        next: (createdDepartement) => {
          this._notificationService.success(`Département "${createdDepartement.nom}" créé avec succès`);
          this.navigateBack();
        },
        error: (error) => {
          console.error('Erreur lors de la création du département', error);
          this._notificationService.error('Erreur lors de la création du département');
        }
      });
    }
  }

  /**
   * Annule le formulaire et retourne à la liste des départements
   */
  cancelForm(): void {
    this.navigateBack();
  }

  /**
   * Navigue vers la liste des départements
   */
  navigateBack(): void {
    this._router.navigate(['/admin/departements']);
  }
}
