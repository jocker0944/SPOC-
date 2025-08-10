import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatCardModule } from '@angular/material/card';
import { FormsModule, ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { TicketService } from '../../../core/services/ticket.service';
import { NotificationService } from '../../../core/services/notification.service';
import { LoadingService } from '../../../core/services/loading.service';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';
import { QuillEditorDirective } from '../../../shared/directives/quill-editor.directive';
import { Router } from '@angular/router';
import { TicketsRefreshService } from '../../../core/services/tickets-refresh.service';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-create-ticket',
  standalone: true,
  imports: [
    CommonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatCardModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    QuillEditorDirective
  ],
  template: `
    <div class="edit-ticket-container">
      <div class="header-container">
        <div>
          <h1 class="page-title">Nouveau ticket</h1>
          <div class="title-underline"></div>
        </div>
        <a routerLink="/agent/tickets" class="action-btn action-btn-icon">
          <mat-icon>keyboard_backspace</mat-icon>
          Retour à la liste
        </a>
      </div>
      
      <mat-card class="ticket-form-card">
        <mat-card-content>
          <form [formGroup]="ticketForm" (ngSubmit)="onSubmit()" class="ticket-form">
            <mat-form-field appearance="outline" class="form-field">
              <mat-label>Objet</mat-label>
              <input matInput formControlName="objet" placeholder="Entrez l'objet du ticket">
              <mat-error *ngIf="ticketForm.get('objet')?.hasError('required')">
                L'objet est requis
              </mat-error>
            </mat-form-field>
            
            <mat-form-field appearance="outline" class="form-field">
              <mat-label>Département</mat-label>
              <mat-select formControlName="service">
                <mat-option value="technique">Service Technique</mat-option>
                <mat-option value="commercial">Commercial / Marketing</mat-option>
                <mat-option value="administratif">Service Administratif & Finance</mat-option>
              </mat-select>
              <mat-error *ngIf="ticketForm.get('service')?.hasError('required')">
                Le département est requis
              </mat-error>
            </mat-form-field>

            <div class="quill-editor-container form-field">
              <label class="quill-label">Description du ticket</label>
              <div 
                appQuillEditor 
                formControlName="description" 
                [placeholder]="'Écrivez la description détaillée du ticket...'"
                [theme]="'snow'" 
                [modules]="quillModules"
                class="quill-editor custom-quill">
              </div>
              <mat-error *ngIf="ticketForm.get('description')?.hasError('required') && ticketForm.get('description')?.touched">
                La description est requise
              </mat-error>
            </div>

            <div class="form-actions">
              <button type="button" mat-button routerLink="/agent/tickets">
                Annuler
              </button>
              <button 
                type="submit" 
                mat-raised-button 
                color="primary" 
                [disabled]="ticketForm.invalid || submitting"
                style="background-color: #25cdb0;"
              >
                Créer ticket
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .edit-ticket-container {
      padding: 20px;
      max-width: 900px;
      margin: 0 auto;
    }
    
    .header-container {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }
    
    .page-title {
      font-size: 24px;
      font-weight: 500;
      margin-bottom: 5px;
      color: #333;
    }
    
    .title-underline {
      height: 3px;
      width: 40px;
      background-color: #25cdb0;
      margin-bottom: 20px;
    }
    
    .ticket-form-card {
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08) !important;
    }
    
    .ticket-form {
      display: flex;
      flex-direction: column;
    }
    
    .form-field {
      margin-bottom: 15px;
    }
    
    .quill-editor-container {
      margin-bottom: 20px;
    }
    
    .quill-label {
      font-size: 14px;
      color: rgba(0, 0, 0, 0.6);
      margin-bottom: 5px;
      display: block;
    }
    
    .quill-editor {
      border: 1px solid #e0e0e0;
      border-radius: 4px;
      min-height: 200px;
    }
    
    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
      margin-top: 20px;
    }
    
    /* Styles pour Quill Editor */
    ::ng-deep .ql-toolbar.ql-snow {
      border-top-left-radius: 4px;
      border-top-right-radius: 4px;
    }
    
    ::ng-deep .ql-container.ql-snow {
      border-bottom-left-radius: 4px;
      border-bottom-right-radius: 4px;
    }
    
    /* Solution complète pour l'éditeur Quill sans espace indésirable */
    .quill-editor-container {
      margin-bottom: 20px !important;
      border-radius: 4px !important;
      overflow: hidden !important;
    }
    
    ::ng-deep .custom-quill {
      display: block !important;
      overflow: hidden !important;
    }
    
    /* Style de la barre d'outils */
    ::ng-deep .ql-toolbar.ql-snow {
      border: 1px solid #e0e0e0 !important;
      border-bottom: none !important;
      border-top-left-radius: 4px !important;
      border-top-right-radius: 4px !important;
      padding: 8px !important;
    }
    
    /* Style du conteneur principal */
    ::ng-deep .ql-container.ql-snow {
      border: 1px solid #e0e0e0 !important;
      border-top: none !important;
      border-bottom-left-radius: 4px !important;
      border-bottom-right-radius: 4px !important;
      height: auto !important;
    }
    
    /* Style de l'éditeur */
    ::ng-deep .ql-editor {
      padding: 12px 15px !important;
      min-height: 120px !important;
      max-height: 300px !important;
    }
    
    /* Suppression de tous les éléments indésirables */
    ::ng-deep .ql-container:after,
    ::ng-deep .ql-container:before,
    ::ng-deep .ql-editor:after,
    ::ng-deep .ql-editor:before,
    ::ng-deep .ql-tooltip,
    ::ng-deep .ql-clipboard {
      display: none !important;
    }
    
    /* Styles pour le placeholder - sans le trait vertical */
    ::ng-deep .ql-editor.ql-blank::before {
      font-style: italic;
      color: rgba(0, 0, 0, 0.6);
      font-family: inherit;
      pointer-events: none;
      
      /* Positionnement optimal */
      position: absolute;
      left: 15px;
      right: 15px;
      
      /* Suppression spécifique du trait vertical */
      border: none !important; 
      border-left: none !important;
      padding-left: 0 !important;
    }
    
    .create-btn {
      background-color: #25cdb0;
      color: white;
      padding: 0 24px;
    }
    
    ::ng-deep .mat-form-field-appearance-outline .mat-form-field-outline {
      color: #ddd;
    }
    
    ::ng-deep .mat-form-field-appearance-outline.mat-focused .mat-form-field-outline {
      color: #25cdb0;
    }
    
    @media (max-width: 768px) {
      .create-ticket-container {
        padding: 15px;
      }
      
      .header-container {
        flex-direction: column;
        align-items: flex-start;
        gap: 15px;
      }
    }
  `]
})
export class CreateTicketComponent implements OnInit, OnDestroy {
  private ticketService = inject(TicketService);
  private notificationService = inject(NotificationService);
  private loadingService = inject(LoadingService);
  private router = inject(Router);
  private ticketsRefreshService = inject(TicketsRefreshService);
  private authService = inject(AuthService);
  private destroy$ = new Subject<void>();
  
  submitting = false; // Indicateur pour désactiver le bouton pendant la soumission
  
  ticketForm = new FormGroup({
    objet: new FormControl('', [Validators.required]),
    service: new FormControl('technique', [Validators.required]),
    description: new FormControl('', [Validators.required])
  });
  
  // Configuration de l'éditeur Quill
  quillModules = {
    toolbar: [
      ['bold', 'italic', 'underline', 'strike'],
      ['blockquote', 'code-block'],
      [{ 'header': 1 }, { 'header': 2 }],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'script': 'sub'}, { 'script': 'super' }],
      [{ 'indent': '-1'}, { 'indent': '+1' }],
      [{ 'direction': 'rtl' }],
      [{ 'size': ['small', false, 'large', 'huge'] }],
      [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'font': [] }],
      [{ 'align': [] }],
      ['clean'],
      ['link', 'image']
    ]
  };
  
  ngOnInit(): void {
    // Initialisation si nécessaire
  }
  
  onSubmit(): void {
    if (this.ticketForm.valid) {
      // Désactiver le bouton pendant la soumission
      this.submitting = true;
      this.loadingService.startLoading();
      
      // Récupérer l'utilisateur connecté
      const currentUser = this.authService.currentUser();
      if (!currentUser) {
        this.notificationService.error('Erreur: Utilisateur non authentifié');
        this.loadingService.stopLoading();
        this.submitting = false; // Réactiver le bouton
        return;
      }
      
      // Créer le nouveau ticket avec les données du formulaire
      const newTicket = {
        titre: this.ticketForm.value.objet || '', // 'titre' et non 'objet' comme dans le modèle Ticket
        description: this.ticketForm.value.description || '', 
        departementId: this.ticketForm.value.service ? parseInt(this.ticketForm.value.service) : 1, // Convertir en nombre
        statutId: 1, // Statut 'Ouvert' par défaut
        clientId: 1, // Client par défaut pour la démo
        agentId: currentUser.id, // Assigner le ticket à l'agent connecté
        etiquettes: []  // Pas d'étiquettes pour l'instant
      };
      
      // Appeler le service pour créer réellement le ticket
      this.ticketService.createTicket(newTicket).subscribe({
        next: (createdTicket) => {
          console.log('Ticket créé avec succès:', createdTicket);
          this.loadingService.stopLoading();
          this.submitting = false; // Réactiver le bouton
          
          // Notifier le service de rafraîchissement
          this.ticketsRefreshService.refreshTickets();
          
          this.notificationService.success('Ticket créé avec succès');
          
          // Rediriger vers la liste des tickets
          this.router.navigate(['/agent/tickets']);
        },
        error: (error) => {
          console.error('Erreur lors de la création du ticket:', error);
          this.loadingService.stopLoading();
          this.submitting = false; // Réactiver le bouton
          
          this.notificationService.error('Erreur lors de la création du ticket');
        }
      });
      
      /* Code commenté pour l'API réelle
      this.ticketService.createTicket(newTicket)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: () => {
            this.loadingService.stopLoading();
            this.notificationService.success('Ticket créé avec succès');
            this.router.navigate(['/agent/tickets']);
          },
          error: (error) => {
            this.loadingService.stopLoading();
            console.error('Erreur lors de la création du ticket:', error);
            this.notificationService.error('Erreur lors de la création du ticket');
          }
        });
      */
    }
  }
  
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
