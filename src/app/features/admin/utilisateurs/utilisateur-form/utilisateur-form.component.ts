import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

// Material imports
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { NotificationService } from '../../../../core/services/notification.service';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';

// Services et modèles
import { LoadingService } from '../../../../core/services/loading.service';
import { UserService } from 'src/app/core/services/user.service';
import { DepartementService, Departement } from '../../../../core/services/departement.service';
import { Observable, of, delay, catchError, finalize, tap } from 'rxjs';
import { User, Role } from '../../../../core/models/user.model';
import { UtilisateurAdmin } from '../utilisateurs.component';

@Component({
  selector: 'app-utilisateur-form',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatCheckboxModule,
    MatTooltipModule,
    MatDividerModule
  ],
  templateUrl: './utilisateur-form.component.html',
  styleUrls: ['./utilisateur-form.component.scss']
})
export class UtilisateurFormComponent implements OnInit {
  private loadingService = inject(LoadingService);
  private userService = inject(UserService);
  private departementService = inject(DepartementService);
  private formBuilder = inject(FormBuilder);
  private notificationService = inject(NotificationService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // Signaux pour stocker les données
  roles = signal<Role[]>([]);
  departements = signal<any[]>([]);
  loading = signal<boolean>(false);
  isEditMode = signal<boolean>(false);
  userId = signal<number | null>(null);
  
  // Formulaire
  utilisateurForm!: FormGroup;

  ngOnInit(): void {
    this.initializeForm();
    this.loadRoles();
    this.loadDepartements();

    // Vérifier si nous sommes en mode édition
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode.set(true);
      this.userId.set(+id);
      this.loadUtilisateur(+id);
    }
  }

  initializeForm(): void {
    this.utilisateurForm = this.formBuilder.group({
      nom: ['', [Validators.required]],
      prenom: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      username: ['', [Validators.required]],
      password: ['', this.isEditMode() ? [] : [Validators.required, Validators.minLength(8)]],
      roleId: [null, [Validators.required]],
      departementId: [null, [Validators.required]],
      actif: [true]
    });
  }

  loadUtilisateur(id: number): void {
    this.loading.set(true);
    this.loadingService.startLoading();
    
    // Appel au service pour récupérer l'utilisateur
    this.userService.getUserById(id).pipe(
      tap((utilisateur: User | undefined) => {
        if (utilisateur) {
          // Mise à jour du formulaire avec les données de l'utilisateur
          this.utilisateurForm.patchValue({
            nom: utilisateur.nom,
            prenom: utilisateur.prenom,
            email: utilisateur.email,
            username: utilisateur.username,
            roleId: (utilisateur as UtilisateurAdmin).roleId,
            departementId: utilisateur.departementId,
            actif: (utilisateur as UtilisateurAdmin).actif
          });
          
          // En mode édition, le champ mot de passe est facultatif
          this.utilisateurForm.get('password')?.setValidators([]);
          this.utilisateurForm.get('password')?.updateValueAndValidity();
        }
      }),
      catchError((error: Error) => {
        this.notificationService.error('Erreur lors du chargement des données de l\'utilisateur');
        console.error('Erreur lors du chargement de l\'utilisateur', error);
        return of(null);
      }),
      finalize(() => {
        this.loading.set(false);
        this.loadingService.stopLoading();
      })
    ).subscribe();
  }

  loadRoles(): void {
    // Appel au service
    this.userService.getRoles().pipe(
      tap((roles: Role[]) => {
        this.roles.set(roles);
      }),
      catchError((error: Error) => {
        console.error('Erreur lors du chargement des rôles', error);
        return of([]);
      })
    ).subscribe();
  }

  loadDepartements(): void {
    // Utiliser le service de départements pour charger les départements réels
    this.loading.set(true);
    
    this.departementService.getDepartements().pipe(
      tap((departements: Departement[]) => {
        // Sélectionner uniquement les propriétés nécessaires pour le select
        const simplifiedDepts = departements.map(dept => ({
          id: dept.id,
          nom: dept.nom
        }));
        
        this.departements.set(simplifiedDepts);
        console.log('Départements chargés:', simplifiedDepts);
      }),
      catchError((error: Error) => {
        console.error('Erreur lors du chargement des départements', error);
        this.notificationService.error('Erreur lors du chargement des départements');
        return of([]);
      }),
      finalize(() => {
        this.loading.set(false);
      })
    ).subscribe();
  }

  onSubmit(): void {
    if (this.utilisateurForm.invalid) {
      // Marquer tous les champs comme touchés pour afficher les erreurs
      Object.keys(this.utilisateurForm.controls).forEach(key => {
        const control = this.utilisateurForm.get(key);
        control?.markAsTouched();
      });
      return;
    }

    this.loading.set(true);
    this.loadingService.startLoading();

    const userData = this.utilisateurForm.value;
    
    // Si le mot de passe est vide en mode édition, le retirer des données
    if (this.isEditMode() && !userData.password) {
      delete userData.password;
    }
    
    // Simulation d'un appel API pour la création ou la mise à jour
    const apiCall = this.isEditMode() && this.userId() 
      ? this.userService.updateUser(this.userId()!, userData)
      : this.userService.createUser(userData);

    apiCall.pipe(
      tap((response) => {
        // Vérifier si l'utilisateur est un agent et a un département assigné
        // Si oui, l'ajouter automatiquement comme agent au département
        const roleId = userData.roleId;
        const departementId = userData.departementId;
        
        // Rôle 2 (agent) doit être ajouté comme agent au département
        const isAgentRole = roleId === 2 || roleId === 4;
        
        if (response) {
          // Si nous sommes en mode édition, nous devons gérer le cas où le rôle ou le département a changé
          if (this.isEditMode()) {
            // Si l'utilisateur n'est plus un agent ou a changé de département, le retirer de l'ancien département
            this.userService.getUserById(response.id).subscribe(oldUserData => {
              if (oldUserData) {
                const oldDepartementId = oldUserData.departementId;
                const oldRole = oldUserData.role;
                const wasAgent = oldRole === 'agent';
                
                // Si était un agent et a changé de département ou n'est plus un agent
                if (wasAgent && oldDepartementId && (oldDepartementId !== departementId || !isAgentRole)) {
                  // Retirer l'agent de l'ancien département
                  this.departementService.removeAgentFromDepartement(oldDepartementId, response.id)
                    .subscribe({
                      next: () => console.log(`Agent retiré du département ${oldDepartementId}`),
                      error: err => console.error(`Erreur lors du retrait de l'agent du département ${oldDepartementId}`, err)
                    });
                }
              }
            });
          }
          
          // Si l'utilisateur est un agent et a un département assigné, l'ajouter au département
          if (isAgentRole && departementId) {
            // Créer un objet agent à partir de l'utilisateur créé/mis à jour
            const agent = {
              id: response.id,
              nom: response.nom,
              prenom: response.prenom,
              email: response.email,
              role: response.role,
              actif: true
            };
            
            // Ajouter l'agent au département
            this.departementService.addAgentToDepartement(departementId, agent)
              .subscribe({
                next: (addedAgent) => {
                  console.log(`Utilisateur ajouté comme agent au département ${departementId}`, addedAgent);
                },
                error: (err) => {
                  console.error(`Erreur lors de l'ajout comme agent au département ${departementId}`, err);
                }
              });
          }
        }
        
        const successMessage = this.isEditMode() 
          ? `L'utilisateur a été mis à jour avec succès.`
          : `L'utilisateur a été créé avec succès.`;
        
        this.notificationService.success(successMessage);
        this.router.navigate(['/admin/utilisateurs']);
      }),
      catchError((error) => {
        const errorMessage = this.isEditMode()
          ? `Erreur lors de la mise à jour de l'utilisateur.`
          : `Erreur lors de la création de l'utilisateur.`;
        
        this.notificationService.error(errorMessage);
        console.error('Erreur:', error);
        return of(null);
      }),
      finalize(() => {
        this.loading.set(false);
        this.loadingService.stopLoading();
      })
    ).subscribe();
  }

  goBack(): void {
    this.router.navigate(['/admin/utilisateurs']);
  }

  get formControls() {
    return this.utilisateurForm.controls;
  }
}
