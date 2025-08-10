import { Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { NotificationService } from '../../../core/services/notification.service';
import { MatTabsModule } from '@angular/material/tabs';
import { User } from '../../../core/models/user.model';
import { AuthService } from '../../../core/services/auth.service';
import { Subject, takeUntil } from 'rxjs';
import { LoadingService } from '../../../core/services/loading.service';

@Component({
  selector: 'app-agent-account-settings',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatTabsModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatIconModule,
    MatDividerModule
  ],
  template: `
    <div class="settings-container">
      <h1 class="page-title">Paramètres du compte</h1>
      <div class="title-underline"></div>
      
      <div class="settings-content">
        <mat-card class="settings-card">
          <mat-tab-group animationDuration="200ms">
            <!-- Informations personnelles -->
            <mat-tab label="Informations personnelles">
              <div class="tab-content">
                <form [formGroup]="profileForm" (ngSubmit)="saveProfile()" class="profile-form">
                  <div class="avatar-container">
                    <div class="avatar">
                      <span class="avatar-text">{{ getInitials() }}</span>
                    </div>
                  </div>
                  
                  <div class="form-row">
                    <mat-form-field appearance="outline">
                      <mat-label>Prénom</mat-label>
                      <input matInput formControlName="prenom" placeholder="Votre prénom">
                      <mat-error *ngIf="profileForm.get('prenom')?.hasError('required')">
                        Le prénom est obligatoire
                      </mat-error>
                    </mat-form-field>
                    
                    <mat-form-field appearance="outline">
                      <mat-label>Nom</mat-label>
                      <input matInput formControlName="nom" placeholder="Votre nom">
                      <mat-error *ngIf="profileForm.get('nom')?.hasError('required')">
                        Le nom est obligatoire
                      </mat-error>
                    </mat-form-field>
                  </div>
                  
                  <div class="form-row">
                    <mat-form-field appearance="outline">
                      <mat-label>Adresse email</mat-label>
                      <input matInput formControlName="email" placeholder="Votre adresse email">
                      <mat-error *ngIf="profileForm.get('email')?.hasError('required')">
                        L'adresse email est obligatoire
                      </mat-error>
                      <mat-error *ngIf="profileForm.get('email')?.hasError('email')">
                        Veuillez saisir une adresse email valide
                      </mat-error>
                    </mat-form-field>
                    
                    <mat-form-field appearance="outline">
                      <mat-label>Téléphone</mat-label>
                      <input matInput formControlName="telephone" placeholder="Votre numéro de téléphone">
                    </mat-form-field>
                  </div>
                  
                  <div class="form-row">
                    <mat-form-field appearance="outline">
                      <mat-label>Département</mat-label>
                      <input matInput formControlName="departement" placeholder="Votre département" readonly>
                    </mat-form-field>
                    
                    <mat-form-field appearance="outline">
                      <mat-label>Rôle</mat-label>
                      <input matInput formControlName="role" placeholder="Votre rôle" readonly>
                    </mat-form-field>
                  </div>
                  
                  <div class="form-actions">
                    <button type="button" mat-stroked-button (click)="resetProfileForm()">
                      Annuler
                    </button>
                    <button type="submit" mat-raised-button color="primary" [disabled]="profileForm.invalid || !profileForm.dirty">
                      Enregistrer
                    </button>
                  </div>
                </form>
              </div>
            </mat-tab>
            
            <!-- Changer le mot de passe -->
            <mat-tab label="Mot de passe">
              <div class="tab-content">
                <form [formGroup]="passwordForm" (ngSubmit)="changePassword()" class="password-form">
                  <mat-form-field appearance="outline">
                    <mat-label>Mot de passe actuel</mat-label>
                    <input matInput type="password" formControlName="currentPassword" placeholder="Votre mot de passe actuel">
                    <mat-error *ngIf="passwordForm.get('currentPassword')?.hasError('required')">
                      Le mot de passe actuel est obligatoire
                    </mat-error>
                  </mat-form-field>
                  
                  <mat-form-field appearance="outline">
                    <mat-label>Nouveau mot de passe</mat-label>
                    <input matInput type="password" formControlName="newPassword" placeholder="Votre nouveau mot de passe">
                    <mat-error *ngIf="passwordForm.get('newPassword')?.hasError('required')">
                      Le nouveau mot de passe est obligatoire
                    </mat-error>
                    <mat-error *ngIf="passwordForm.get('newPassword')?.hasError('minlength')">
                      Le mot de passe doit contenir au moins 8 caractères
                    </mat-error>
                  </mat-form-field>
                  
                  <mat-form-field appearance="outline">
                    <mat-label>Confirmer le nouveau mot de passe</mat-label>
                    <input matInput type="password" formControlName="confirmPassword" placeholder="Confirmez votre nouveau mot de passe">
                    <mat-error *ngIf="passwordForm.get('confirmPassword')?.hasError('required')">
                      La confirmation du mot de passe est obligatoire
                    </mat-error>
                    <mat-error *ngIf="passwordForm.get('confirmPassword')?.hasError('passwordMismatch')">
                      Les mots de passe ne correspondent pas
                    </mat-error>
                  </mat-form-field>
                  
                  <div class="form-actions">
                    <button type="button" mat-stroked-button (click)="resetPasswordForm()">
                      Annuler
                    </button>
                    <button type="submit" mat-raised-button color="primary" [disabled]="passwordForm.invalid || !passwordForm.dirty">
                      Changer le mot de passe
                    </button>
                  </div>
                </form>
              </div>
            </mat-tab>
            
            <!-- Préférences de notification -->
            <mat-tab label="Notifications">
              <div class="tab-content">
                <form [formGroup]="notificationsForm" (ngSubmit)="saveNotificationPreferences()" class="notifications-form">
                  <div class="notification-option">
                    <div class="notification-info">
                      <h3>Notifications par email</h3>
                      <p>Recevoir des notifications par email pour les nouveaux tickets non assignés</p>
                    </div>
                    <div class="notification-control">
                      <button type="button" mat-icon-button [color]="notificationsForm.get('emailEnabled')?.value ? 'accent' : ''"
                              (click)="toggleNotification('emailEnabled')">
                        <mat-icon>{{ notificationsForm.get('emailEnabled')?.value ? 'toggle_on' : 'toggle_off' }}</mat-icon>
                      </button>
                    </div>
                  </div>
                  
                  <mat-divider></mat-divider>
                  
                  <div class="notification-option">
                    <div class="notification-info">
                      <h3>Notifications dans l'application</h3>
                      <p>Afficher des notifications dans l'application pour les mises à jour de tickets</p>
                    </div>
                    <div class="notification-control">
                      <button type="button" mat-icon-button [color]="notificationsForm.get('appEnabled')?.value ? 'accent' : ''"
                              (click)="toggleNotification('appEnabled')">
                        <mat-icon>{{ notificationsForm.get('appEnabled')?.value ? 'toggle_on' : 'toggle_off' }}</mat-icon>
                      </button>
                    </div>
                  </div>
                  
                  <mat-divider></mat-divider>
                  
                  <div class="notification-option">
                    <div class="notification-info">
                      <h3>Alertes de nouveaux tickets</h3>
                      <p>Recevoir une alerte lorsque de nouveaux tickets sont créés</p>
                    </div>
                    <div class="notification-control">
                      <button type="button" mat-icon-button [color]="notificationsForm.get('newTicketAlerts')?.value ? 'accent' : ''"
                              (click)="toggleNotification('newTicketAlerts')">
                        <mat-icon>{{ notificationsForm.get('newTicketAlerts')?.value ? 'toggle_on' : 'toggle_off' }}</mat-icon>
                      </button>
                    </div>
                  </div>
                  
                  <mat-divider></mat-divider>
                  
                  <div class="form-actions">
                    <button type="submit" mat-raised-button color="primary" [disabled]="!notificationsForm.dirty">
                      Enregistrer les préférences
                    </button>
                  </div>
                </form>
              </div>
            </mat-tab>
          </mat-tab-group>
        </mat-card>
      </div>
    </div>
  `,
  styles: [`
    .settings-container {
      padding: 16px;
      max-width: 1024px;
      margin: 0 auto;
    }
    
    .page-title {
      margin: 0;
      padding: 0;
      line-height: 1.2;
      font-size: 1.85rem;
      font-weight: 600;
      color: #1a2b47;
    }
    
    .title-underline {
      display: block;
      width: 68px;
      height: 4px;
      background: linear-gradient(to right, #1a2b47, #25cdb0);
      margin-top: 5px;
      margin-bottom: 30px;
    }
    
    .settings-card {
      border-radius: 8px;
      overflow: hidden;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    }
    
    .tab-content {
      padding: 24px;
    }
    
    .avatar-container {
      display: flex;
      justify-content: center;
      margin-bottom: 24px;
    }
    
    .avatar {
      width: 100px;
      height: 100px;
      border-radius: 50%;
      background: linear-gradient(135deg, #1a2b47, #25cdb0);
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.2);
    }
    
    .avatar-text {
      color: white;
      font-size: 36px;
      font-weight: 500;
    }
    
    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
      margin-bottom: 16px;
    }
    
    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 16px;
      margin-top: 24px;
    }
    
    .password-form, .notifications-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }
    
    .notification-option {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 16px 0;
    }
    
    .notification-info h3 {
      margin: 0 0 8px;
      font-size: 16px;
      color: #1a2b47;
    }
    
    .notification-info p {
      margin: 0;
      color: #637085;
      font-size: 14px;
    }
    
    .notification-control .mat-icon {
      font-size: 40px;
      width: 40px;
      height: 40px;
    }
    
    @media (max-width: 768px) {
      .form-row {
        grid-template-columns: 1fr;
      }
    }
  `]
})
export class AgentAccountSettingsComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private loadingService = inject(LoadingService);
  private notificationService = inject(NotificationService);
  private destroy$ = new Subject<void>();
  
  // Formulaires
  profileForm!: FormGroup;
  passwordForm!: FormGroup;
  notificationsForm!: FormGroup;
  
  // État de l'utilisateur
  currentUser = signal<User | null>(null);
  
  ngOnInit(): void {
    this.initForms();
    this.loadUserProfile();
  }
  
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  
  initForms(): void {
    // Formulaire du profil
    this.profileForm = this.fb.group({
      prenom: ['', Validators.required],
      nom: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      telephone: [''],
      departement: [{value: '', disabled: true}],
      role: [{value: '', disabled: true}]
    });
    
    // Formulaire du mot de passe
    this.passwordForm = this.fb.group({
      currentPassword: ['', Validators.required],
      newPassword: ['', [Validators.required, Validators.minLength(8)]],
      confirmPassword: ['', Validators.required]
    });
    
    // Validation de correspondance des mots de passe
    this.passwordForm.get('confirmPassword')?.valueChanges.subscribe(value => {
      const newPassword = this.passwordForm.get('newPassword')?.value;
      if (value !== newPassword) {
        this.passwordForm.get('confirmPassword')?.setErrors({ passwordMismatch: true });
      }
    });
    
    // Formulaire des notifications
    this.notificationsForm = this.fb.group({
      emailEnabled: [true],
      appEnabled: [true],
      newTicketAlerts: [true]
    });
  }
  
  loadUserProfile(): void {
    this.loadingService.startLoading();
    
    const user = this.authService.currentUser();
    if (user) {
        this.currentUser.set(user);
        
        // Remplir le formulaire du profil
        this.profileForm.patchValue({
          prenom: user.prenom,
          nom: user.nom,
          email: user.email,
          telephone: user.telephone || '',
          departement: user.departementId ? String(user.departementId) : 'Non assigné',
          role: user.role || 'Agent'
        });
        
        // Réinitialiser l'état dirty du formulaire
        this.profileForm.markAsPristine();
        
        // Charger les préférences de notification (à adapter selon l'API)
        // Exemple : this.loadNotificationPreferences(user.id);
      }
      
      this.loadingService.stopLoading();
  }
  
  getInitials(): string {
    const user = this.currentUser();
    if (!user) return '';
    
    return `${user.prenom?.charAt(0) || ''}${user.nom?.charAt(0) || ''}`;
  }
  
  saveProfile(): void {
    if (this.profileForm.valid) {
      this.loadingService.startLoading();
      
      const user = this.currentUser();
      if (!user) return;
      
      const updatedUser = {
        ...user,
        prenom: this.profileForm.get('prenom')?.value,
        nom: this.profileForm.get('nom')?.value,
        email: this.profileForm.get('email')?.value,
        telephone: this.profileForm.get('telephone')?.value
      };
      
      this.authService.updateUserProfile(updatedUser)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (result) => {
            this.notificationService.success('Profil mis à jour avec succès');
            this.profileForm.markAsPristine();
            this.loadingService.stopLoading();
          },
          error: (error) => {
            console.error('Erreur lors de la mise à jour du profil:', error);
            this.notificationService.error('Erreur lors de la mise à jour du profil');
            this.loadingService.stopLoading();
          }
        });
    }
  }
  
  resetProfileForm(): void {
    const user = this.currentUser();
    if (user) {
      this.profileForm.patchValue({
        prenom: user.prenom,
        nom: user.nom,
        email: user.email,
        telephone: user.telephone || '',
        departement: 'Non assigné', // On utilise un champ temporaire
        role: user.role || 'Agent'
      });
      this.profileForm.markAsPristine();
    }
  }
  
  changePassword(): void {
    if (this.passwordForm.valid) {
      this.loadingService.startLoading();
      
      const user = this.currentUser();
      if (!user) return;
      
      const passwordData = {
        userId: user.id,
        currentPassword: this.passwordForm.get('currentPassword')?.value,
        newPassword: this.passwordForm.get('newPassword')?.value
      };
      
      this.authService.changePassword(passwordData)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.notificationService.success('Mot de passe changé avec succès');
            this.resetPasswordForm();
            this.loadingService.stopLoading();
          },
          error: (error) => {
            console.error('Erreur lors du changement de mot de passe:', error);
            this.notificationService.error('Erreur lors du changement de mot de passe');
            this.loadingService.stopLoading();
          }
        });
    }
  }
  
  resetPasswordForm(): void {
    this.passwordForm.reset();
    this.passwordForm.markAsPristine();
  }
  
  toggleNotification(controlName: string): void {
    const control = this.notificationsForm.get(controlName);
    if (control) {
      control.setValue(!control.value);
      this.notificationsForm.markAsDirty();
    }
  }
  
  saveNotificationPreferences(): void {
    if (this.notificationsForm.valid) {
      this.loadingService.startLoading();
      
      const user = this.currentUser();
      if (!user) return;
      
      const preferences = {
        emailNotifications: this.notificationsForm.get('emailEnabled')?.value || false,
        pushNotifications: this.notificationsForm.get('appEnabled')?.value || false,
        smsNotifications: this.notificationsForm.get('newTicketAlerts')?.value || false
      };
      
      this.authService.updateNotificationPreferences(preferences)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.notificationService.success('Préférences de notification mises à jour');
            this.notificationsForm.markAsPristine();
            this.loadingService.stopLoading();
          },
          error: (error) => {
            console.error('Erreur lors de la mise à jour des préférences:', error);
            this.notificationService.error('Erreur lors de la mise à jour des préférences');
            this.loadingService.stopLoading();
          }
        });
    }
  }
}
