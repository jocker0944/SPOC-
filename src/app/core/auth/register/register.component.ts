import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NotificationService } from '../../services/notification.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LoadingService } from '../../services/loading.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-register',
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
    MatProgressSpinnerModule
  ],
  template: `
    <div class="register-container" [class.fade-in]="true">
      <div class="register-content">
        <div class="logo-container">
          <img src="assets/img/logo-spoc.png" alt="SPOC Technologies" class="logo" onerror="this.src='assets/img/logo-placeholder.png'" />
        </div>
        
        <div class="auth-card">
          <div class="card-header">
            <h3>Créer un compte</h3>
            <p>Complétez le formulaire pour accéder à l'application</p>
          </div>

          <form [formGroup]="registerForm" (ngSubmit)="onSubmit()" class="auth-form">
            <!-- Nom et Prénom -->
            <div class="form-row">
              <mat-form-field appearance="outline">
                <mat-label>Nom</mat-label>
                <input matInput formControlName="nom" type="text">
                <mat-error *ngIf="registerForm.get('nom')?.hasError('required')">
                  Le nom est requis
                </mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Prénom</mat-label>
                <input matInput formControlName="prenom" type="text">
                <mat-error *ngIf="registerForm.get('prenom')?.hasError('required')">
                  Le prénom est requis
                </mat-error>
              </mat-form-field>
            </div>
            
            <!-- Le champ nom d'utilisateur a été supprimé -->
            
            <!-- Email -->
            <mat-form-field appearance="outline">
              <mat-label>Email</mat-label>
              <input matInput formControlName="email" type="email" autocomplete="email">
              <mat-icon matSuffix>email</mat-icon>
              <mat-error *ngIf="registerForm.get('email')?.hasError('required')">
                L'email est requis
              </mat-error>
              <mat-error *ngIf="registerForm.get('email')?.hasError('email')">
                L'email doit être valide
              </mat-error>
            </mat-form-field>
            
            <!-- Mot de passe -->
            <div class="form-row">
              <mat-form-field appearance="outline">
                <mat-label>Mot de passe</mat-label>
                <input matInput formControlName="password" [type]="hidePassword() ? 'password' : 'text'" autocomplete="new-password">
                <mat-icon matSuffix (click)="togglePasswordVisibility()" class="cursor-pointer">
                  {{hidePassword() ? 'visibility_off' : 'visibility'}}
                </mat-icon>
                <mat-error *ngIf="registerForm.get('password')?.hasError('required')">
                  Le mot de passe est requis
                </mat-error>
                <mat-error *ngIf="registerForm.get('password')?.hasError('minlength')">
                 
                </mat-error>
                <mat-hint align="start" *ngIf="!registerForm.get('password')?.touched">
                  
                </mat-hint>
              </mat-form-field>

              <!-- Confirmer le mot de passe -->
              <mat-form-field appearance="outline">
                <mat-label>Confirmer</mat-label>
                <input matInput formControlName="confirmPassword" [type]="hidePassword() ? 'password' : 'text'" autocomplete="new-password">
                <mat-icon matSuffix (click)="togglePasswordVisibility()" class="cursor-pointer">
                  {{hidePassword() ? 'visibility_off' : 'visibility'}}
                </mat-icon>
                <mat-hint align="start" *ngIf="!registerForm.get('confirmPassword')?.touched">
              
                </mat-hint>
                <mat-error *ngIf="registerForm.get('confirmPassword')?.hasError('required')">
                  La confirmation est requise
                </mat-error>
                <mat-error *ngIf="registerForm.hasError('passwordMismatch') && !registerForm.get('confirmPassword')?.hasError('required')">
                  Les mots de passe ne correspondent pas
                </mat-error>
              </mat-form-field>
            </div>
            
            <div class="form-actions">
              <button 
                type="submit" 
                class="spoc-button" 
                [disabled]="registerForm.invalid || loading()">
                <mat-spinner *ngIf="loading()" diameter="20" color="accent"></mat-spinner>
                <span *ngIf="!loading()">Créer un compte</span>
              </button>
            </div>
          </form>
          
          <div class="form-footer">
            <div class="account-link-container">Vous avez déjà un compte ? <a routerLink="/auth/login" class="register-link">Se connecter</a></div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .register-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      width: 100%;
      background-color: #f5f7fa;
      background-image: linear-gradient(135deg, rgba(26, 43, 71, 0.03) 0%, rgba(37, 205, 176, 0.03) 100%);
      padding: 20px;
      opacity: 0; /* Commencer invisible pour l'animation */
      transition: opacity 0.4s ease-in;
    }
    
    .fade-in {
      opacity: 1;
    }
    
    .register-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 100%;
      max-width: 480px;
      animation: fadeIn 0.6s ease-out;
    }
    
    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }
    
    .logo-container {
      margin-bottom: 30px;
      text-align: center;
    }
    
    .logo {
      width: 220px;
      height: auto;
      filter: drop-shadow(0 2px 5px rgba(0, 0, 0, 0.1));
    }
    
    .app-name {
      margin-top: 4px;
      font-size: 1.5rem;
      font-weight: 600;
      color: #333366;
    }
    
    .auth-card {
      width: 100%;
      background-color: white;
      border-radius: 10px;
      box-shadow: 0 5px 25px rgba(0, 86, 179, 0.1);
      padding: 35px;
      position: relative;
      overflow: hidden;
    }
    
    .auth-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 5px;
      background: linear-gradient(to right, #1ba2b8, #25cdb0);
    }
    
    .card-header {
      text-align: center;
      margin-bottom: 24px;
    }
    
    .card-header h3 {
      margin: 0 0 8px 0;
      font-size: 1.75rem;
      color: #1a2b47;
      font-weight: 600;
    }
    
    .card-header p {
      margin: 0;
      color: #666;
      font-size: 0.95rem;
    }
    
    .auth-form {
      margin-bottom: 20px;
    }
    
    mat-form-field {
      width: 100%;
      margin-bottom: 16px;
    }
    
    .form-row {
      display: flex;
      gap: 16px;
      margin-bottom: 16px;
    }
    
    .form-row mat-form-field {
      flex: 1;
    }
    
    .form-actions {
      margin-top: 12px;
      display: flex;
      justify-content: center;
    }
    
    .spoc-button {
      padding: 10px 24px;
      border: none;
      border-radius: 24px;
      background: linear-gradient(to right, #1a2b47, #25cdb0);
      color: white;
      font-weight: 500;
      letter-spacing: 0.5px;
      transition: var(--transition);
      cursor: pointer;
      position: relative;
      overflow: hidden;
      width: 100%;
      height: 45px;
      display: flex;
      align-items: center;
      justify-content: center;
    }
    
    .spoc-button:hover:not([disabled]) {
      background: linear-gradient(to right, #25cdb0, #1a2b47);
      box-shadow: 0 4px 8px rgba(26, 43, 71, 0.2);
    }
    
    .spoc-button[disabled] {
      opacity: 0.7;
      cursor: not-allowed;
    }
    
    .form-footer {
      display: flex;
      justify-content: center;
      margin-top: 24px;
      text-align: center;
    }
    
    .account-link-container {
      display: flex;
      align-items: center;
      gap: 8px;
      color: #666;
    }
    
    .spoc-link {
      color: #1a2b47;
      text-decoration: none;
      font-weight: 500;
      transition: color 0.2s ease;
    }
    
    .spoc-link:hover {
      color: #25cdb0;
    }
    
    .register-link {
      color: #1a2b47;
      text-decoration: none;
      font-weight: 500;
      transition: all 0.2s ease;
      display: inline-block;
      border-radius: 20px;
      padding: 8px 16px;
      background: linear-gradient(to right, rgba(26, 43, 71, 0.1) 0%, rgba(37, 205, 176, 0.1) 100%);
    }
    
    .register-link:hover {
      color: #25cdb0;
      background: linear-gradient(to right, rgba(26, 43, 71, 0.15) 0%, rgba(37, 205, 176, 0.15) 100%);
    }
    
    .cursor-pointer {
      cursor: pointer;
    }
    
    .tagline {
      margin-top: 16px;
      color: #e74c3c;
      font-size: 0.95rem;
      font-style: italic;
      font-weight: 500;
    }
    
    @media (max-width: 480px) {
      .register-content {
        padding: 0 16px;
      }
      
      .auth-card {
        padding: 24px 16px;
      }
      
      .logo {
        max-width: 160px;
      }
      
      .form-row {
        flex-direction: column;
        gap: 0;
      }
    }
    
    h1 {
      font-size: 3rem;
      margin: 0;
      padding: 0;
      color: white;
      text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
      letter-spacing: 1px;
    }
    
    .text-blue {
      font-weight: 600;
    }
    
    .auth-form {
      margin-bottom: 24px;
    }
    
    .form-row {
      display: flex;
      gap: 16px;
      margin-bottom: 0;
      flex-wrap: wrap;
    }
    
    .form-row mat-form-field {
      flex: 1 0 200px;
      min-width: 0;
    }
    
    .full-width {
      width: 100%;
      margin-bottom: 16px;
    }
    
    .spoc-button-primary {
      background: linear-gradient(45deg, #0056b3, #00b0c8);
      color: white;
      padding: 12px 36px;
      border-radius: 50px;
      font-weight: 500;
      transition: all 0.3s ease;
      min-width: 180px;
      display: flex;
      align-items: center;
      justify-content: center;
      border: none;
      font-size: 1rem;
    }
    
    .spoc-button-primary:hover:not([disabled]) {
      box-shadow: 0 6px 16px rgba(0, 86, 179, 0.3);
      transform: translateY(-2px);
      background: linear-gradient(45deg, #00b0c8, #0056b3);
    }
    
    .form-footer {
      text-align: center;
      border-top: 1px solid #eee;
      padding-top: 16px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
    }
    
    .form-footer p {
      margin: 0;
      color: #6c757d;
    }
    
    .spoc-link {
      color: #0056b3;
      font-weight: 500;
      text-decoration: none;
      transition: all 0.2s ease;
    }
    
    .spoc-link:hover {
      color: #00b0c8;
      text-decoration: none;
    }
    
    @media (max-width: 600px) {
      .form-actions {
        flex-direction: column;
        gap: 16px;
      }
      
      .spoc-button-primary {
        width: 100%;
      }
      
      .logo {
        max-width: 150px;
        height: 80px;
      }
      
      h1 {
        font-size: 1.6rem;
      }
    }
  `]
})
export class RegisterComponent {
  registerForm: FormGroup;
  loading = signal<boolean>(false);
  hidePassword = signal<boolean>(true);
  
  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private loadingService: LoadingService,
    private router: Router,
    private notificationService: NotificationService,
    private route: ActivatedRoute
  ) {
    // Initialiser le formulaire d'inscription
    this.registerForm = this.fb.group({
      nom: ['', [Validators.required]],
      prenom: ['', [Validators.required]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, this.passwordStrengthValidator()]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
    
    // Vérifier s'il y a des données préfill à appliquer
    this.route.queryParams.subscribe(params => {
      const prefillEmail = params['prefill'];
      
      if (prefillEmail) {
        // Pré-remplir l'email s'il a été passé depuis la page de connexion
        this.registerForm.patchValue({ 
          email: prefillEmail 
        });
        
        // Mettre le focus sur le champ suivant
        setTimeout(() => {
          const inputElement = document.querySelector('input[formControlName="nom"]') as HTMLInputElement;
          inputElement?.focus();
        }, 500);
      }
    });
    
    // Ajouter une animation d'entrée
    setTimeout(() => {
      document.querySelector('.register-container')?.classList.add('fade-in');
    }, 100);
  }
  
  // Basculer la visibilité du mot de passe
  togglePasswordVisibility(): void {
    this.hidePassword.update(value => !value);
  }
  
  // Validation personnalisée pour la complexité du mot de passe
  passwordStrengthValidator() {
    return (control: { value: string }) => {
      const passwordCheck = this.authService.checkPasswordStrength(control.value);
      return !passwordCheck.valid ? { passwordStrength: passwordCheck.message } : null;
    };
  }
  
  // Validation personnalisée pour vérifier que les mots de passe correspondent
  passwordMatchValidator(formGroup: FormGroup) {
    const password = formGroup.get('password')?.value;
    const confirmPassword = formGroup.get('confirmPassword')?.value;
    
    if (password !== confirmPassword) {
      formGroup.get('confirmPassword')?.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    } else {
      return null;
    }
  }
  
  // Soumettre le formulaire d'inscription
  onSubmit(): void {
    if (this.registerForm.valid) {
      const { nom, prenom, email, password } = this.registerForm.value;
      
      this.loading.set(true);
      this.loadingService.startLoading();
      
      // Typer explicitement avec le type union requis
      const role: 'administrateur' | 'client' | 'agent' = 'client';
      
      const newUser: Omit<User, 'dateCreation' | 'dateModification'> = {
        id: 0, // Sera généré par le service
        username: email.split('@')[0], // Générer un nom d'utilisateur à partir de l'email
        email,
        password,
        role,
        nom,
        prenom,
        departementId: null
      };
      
      this.authService.register(newUser).subscribe({
        next: (user: User) => {
          this.loading.set(false);
          this.loadingService.stopLoading();
          
          // Afficher un message de succès
          this.notificationService.success('Compte créé avec succès ! Redirection vers la page de connexion...');
          
          // Ajouter un délai avant de rediriger vers la page de connexion
          setTimeout(() => {
            this.router.navigate(['/auth/login'], { 
              queryParams: { 
                newAccount: 'true',
                email: email
              }
            });
          }, 2000);
        },
        error: (error: Error) => {
          this.loading.set(false);
          this.loadingService.stopLoading();
          this.notificationService.error(error.message || 'Échec de l\'inscription. Veuillez réessayer.');
        }
      });
    } else {
      // Marquer tous les champs comme touchés pour afficher les erreurs
      Object.keys(this.registerForm.controls).forEach(key => {
        const control = this.registerForm.get(key);
        control?.markAsTouched();
      });
      
      this.notificationService.error('Veuillez corriger les erreurs dans le formulaire');
    }
  }
}
