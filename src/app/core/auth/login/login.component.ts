import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NotificationService } from '../../services/notification.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { LoadingService } from '../../services/loading.service';

@Component({
  selector: 'app-login',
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
    MatCheckboxModule
  ],
  providers: [],
  template: `
    <div class="login-container">
      <div class="login-content">
        <div class="logo-container">
          <img src="assets/img/logo-spoc.png" alt="SPOC Technologies" class="logo" onerror="this.src='assets/img/logo-placeholder.png'" />
        </div>
        
        <div class="auth-card">
          <div class="card-header">
            <h3>Connexion</h3>
            <p>Entrez vos identifiants pour accéder à votre espace</p>
          </div>
          
          <form [formGroup]="loginForm" (ngSubmit)="onSubmit()" class="auth-form">
            <mat-form-field appearance="outline">
              <mat-label>Identifiant ou email</mat-label>
              <input matInput formControlName="username" type="text">
              <mat-icon matSuffix>person</mat-icon>
              <mat-error *ngIf="loginForm.get('username')?.hasError('required')">
                L'identifiant ou l'email est requis
              </mat-error>
            </mat-form-field>
            
            <mat-form-field appearance="outline">
              <mat-label>Mot de passe</mat-label>
              <input matInput formControlName="password" [type]="hidePassword() ? 'password' : 'text'">
              <mat-icon matSuffix (click)="togglePasswordVisibility()" class="cursor-pointer">
                {{hidePassword() ? 'visibility_off' : 'visibility'}}
              </mat-icon>
              <mat-error *ngIf="loginForm.get('password')?.hasError('required')">
                Le mot de passe est requis
              </mat-error>
              <mat-error *ngIf="loginForm.get('password')?.hasError('minlength')">
                Le mot de passe doit contenir au moins 6 caractères
              </mat-error>
            </mat-form-field>
            
            <div class="remember-me-container">
              <mat-checkbox formControlName="rememberMe" class="remember-me-checkbox">
                Se souvenir de moi
              </mat-checkbox>
            </div>
            
            <div class="form-actions">
              <button 
                type="submit" 
                class="spoc-button" 
                [disabled]="loginForm.invalid || loading()">
                <mat-spinner *ngIf="loading()" diameter="20" color="accent"></mat-spinner>
                <span *ngIf="!loading()">Se connecter</span>
              </button>
            </div>
          </form>
          
          <div class="form-footer">
            <div class="account-link-container">Vous n'avez pas de compte ? <a routerLink="/auth/register" class="register-link">Créer un compte</a></div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      width: 100%;
      background-color: #f5f7fa;
      background-image: linear-gradient(135deg, rgba(26, 43, 71, 0.03) 0%, rgba(37, 205, 176, 0.03) 100%);
      padding: 20px;
    }
    
    .login-content {
      display: flex;
      flex-direction: column;
      align-items: center;
      width: 100%;
      max-width: 420px;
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
      font-size: 0.9rem;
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
    
    @keyframes fadeOut {
      from { opacity: 1; }
      to { opacity: 0; }
    }
    
    .fade-out {
      animation: fadeOut 0.3s forwards;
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
      .login-content {
        padding: 0 16px;
      }
      
      .auth-card {
        padding: 24px 16px;
      }
      
      .logo {
        max-width: 160px;
      }
    }
    
    .remember-me-container {
      display: flex;
      align-items: center;
      margin-bottom: 15px;
    }
    
    /* Style pour la checkbox */
    ::ng-deep .mat-mdc-checkbox .mdc-checkbox .mdc-checkbox__native-control:enabled:checked ~ .mdc-checkbox__background,
    ::ng-deep .mat-mdc-checkbox .mdc-checkbox .mdc-checkbox__native-control:enabled:indeterminate ~ .mdc-checkbox__background {
      background-color: #1a2b47 !important;
      border-color: #1a2b47 !important;
    }
    
    /* Style pour le ripple effect */
    ::ng-deep .mat-mdc-checkbox .mat-ripple-element {
      background-color: #1a2b47 !important;
    }
    
    /* Style pour la focus indication */
    ::ng-deep .mat-mdc-checkbox.mat-accent .mdc-checkbox__native-control:enabled:focus ~ .mdc-checkbox__ripple {
      background-color: rgba(37, 205, 176, 0.1) !important;
    }
    
    ::ng-deep .remember-me-checkbox .mat-mdc-checkbox-touch-target {
      font-size: 14px;
    }
    
    ::ng-deep .remember-me-checkbox .mdc-checkbox__background {
      border-width: 1px;
    }
    
    ::ng-deep .remember-me-checkbox .mdc-form-field {
      color: #5c5c5c;
    }
  `]
})
export class LoginComponent {
  loginForm: FormGroup;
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
    // Initialiser le formulaire de connexion
    this.loginForm = this.fb.group({
      username: ['', [Validators.required]],
      password: ['', [Validators.required]],
      rememberMe: [false]
    });
    
    // Vérifier si l'utilisateur vient de s'inscrire
    this.route.queryParams.subscribe(params => {
      const isNewAccount = params['newAccount'] === 'true';
      const email = params['email'];

      if (isNewAccount && email) {
        // Pré-remplir l'email
        this.loginForm.patchValue({ username: email });

        // Afficher un message de bienvenue
        setTimeout(() => {
          this.notificationService.success('Votre compte a été créé avec succès! Vous pouvez maintenant vous connecter.');
        }, 500);
      }

      if (params['registered'] === 'success') {
        this.notificationService.success('Inscription réussie ! Vous pouvez maintenant vous connecter.');
      }
    });

    // Vérifier si l'utilisateur avait activé "Se souvenir de moi" lors d'une connexion précédente
    const rememberedUser = localStorage.getItem('rememberUser');
    const rememberedUsername = localStorage.getItem('rememberedUsername');

    if (rememberedUser === 'true' && rememberedUsername) {
      // Pré-remplir le nom d'utilisateur
      this.loginForm.patchValue({
        username: rememberedUsername,
        rememberMe: true
      });
    }
  }

  // Basculer la visibilité du mot de passe
  togglePasswordVisibility(): void {
    this.hidePassword.update(value => !value);
  }

  // Soumettre le formulaire de connexion
  onSubmit(): void {
    if (this.loginForm.valid) {
      const { username, password } = this.loginForm.value;
      const rememberMe = this.loginForm.get('rememberMe')?.value;
      
      this.loading.set(true);
      this.loadingService.startLoading();
      
      this.authService.login(username, password).subscribe({
        next: (user) => {
          // Si "Se souvenir de moi" est activé, stocker cette préférence
          if (rememberMe) {
            localStorage.setItem('rememberUser', 'true');
            localStorage.setItem('rememberedUsername', username);
          } else {
            // Effacer les données mémorisées si "Se souvenir de moi" est désactivé
            localStorage.removeItem('rememberUser');
            localStorage.removeItem('rememberedUsername');
          }
          
          this.loading.set(false);
          this.loadingService.stopLoading();
          // La redirection est gérée dans le service d'authentification
        },
        error: (error: Error) => {
          this.loading.set(false);
          this.loadingService.stopLoading();
          this.notificationService.error(error.message || 'Échec de la connexion');
        }
      });
    }
  }
}
