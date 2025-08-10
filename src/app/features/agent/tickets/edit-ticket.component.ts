import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, FormControl, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { NotificationService } from '../../../core/services/notification.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

// Utilisation de notre directive personnalisée pour Quill
import { QuillEditorDirective } from '../../../shared/directives/quill-editor.directive';

import { TicketService } from '../../../core/services/ticket.service';
import { LoadingService } from '../../../core/services/loading.service';
import { Ticket } from '../../../core/models/ticket.model';
import { TicketsRefreshService } from '../../../core/services/tickets-refresh.service';

@Component({
  selector: 'app-edit-ticket',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    QuillEditorDirective, // Utilisation de notre directive personnalisée pour l'éditeur
  ],
  template: `
    <div class="edit-ticket-container">
      <div class="header-container">
        <div>
          <h1 class="page-title">Modifier un ticket</h1>
          <div class="title-underline"></div>
        </div>
        <a routerLink="/agent/tickets" class="action-btn action-btn-icon">
          <mat-icon>keyboard_backspace</mat-icon>
          Retour à la liste
        </a>
      </div>

      <mat-card *ngIf="loading()">
        <mat-card-content>
          <div class="loading-container">
            <mat-spinner diameter="50"></mat-spinner>
            <p>Chargement du ticket...</p>
          </div>
        </mat-card-content>
      </mat-card>

      <mat-card *ngIf="!loading() && ticketForm" class="ticket-form-card">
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
                [formControl]="descriptionControl" 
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
                Enregistrer les modifications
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
    
    .loading-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 40px;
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
  `]
})
export class EditTicketComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private ticketService = inject(TicketService);
  private loadingService = inject(LoadingService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private notificationService = inject(NotificationService);
  private ticketsRefreshService = inject(TicketsRefreshService);

  // Signaux
  loading = signal<boolean>(true);
  error = signal<string | null>(null);
  submitting = false;
  ticket = signal<Ticket | null>(null);
  
  // FormControl séparé pour l'éditeur Quill
  descriptionControl = new FormControl('', [Validators.required]);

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
  
  // Formulaire
  ticketForm!: FormGroup;
  
  // Subject pour gérer les désabonnements
  private destroy$ = new Subject<void>();

  ngOnInit(): void {
    this.initForm();
    
    // Récupérer l'ID du ticket depuis l'URL
    this.route.params.pipe(takeUntil(this.destroy$)).subscribe(params => {
      if (params['id']) {
        this.loadTicket(+params['id']);
      } else {
        this.handleError('ID de ticket non trouvé');
        this.router.navigate(['/agent/tickets']);
      }
    });
  }
  
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  
  initForm(): void {
    this.ticketForm = this.fb.group({
      objet: ['', [Validators.required]],
      service: ['technique', [Validators.required]],
      description: this.descriptionControl // Utiliser notre contrôle séparé
    });
  }
  
  loadTicket(id: number): void {
    this.loading.set(true);
    
    this.ticketService.getTicketById(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (ticket: Ticket) => {
          this.ticket.set(ticket);
          this.patchForm(ticket);
          this.loading.set(false);
        },
        error: (error) => {
          console.error('Erreur lors du chargement du ticket:', error);
          this.handleError('Impossible de charger le ticket');
          this.router.navigate(['/agent/tickets']);
        }
      });
  }
  
  patchForm(ticket: Ticket): void {
    // Adapter les propriétés du ticket au formulaire
    this.ticketForm.patchValue({
      objet: ticket.titre,
      priorite: ticket.prioriteId,
      service: 'technique' // Valeur par défaut pour le service
    });
    
    // Mettre à jour directement le contrôle de description
    this.descriptionControl.setValue(ticket.description);
  }
  

  
  onSubmit(): void {
    if (this.ticketForm.invalid) {
      return;
    }
    
    const ticketId = this.ticket()?.id;
    if (!ticketId) {
      this.handleError('ID du ticket manquant');
      return;
    }
    
    this.submitting = true;
    this.loadingService.startLoading();
    
    const updatedTicket = {
      id: ticketId,
      titre: this.ticketForm.get('objet')?.value || '',
      description: this.descriptionControl.value || '', // Garantir une string non null
      service: this.ticketForm.get('service')?.value || 'technique'
    };
    
    this.ticketService.updateTicket(ticketId, updatedTicket)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: () => {
          this.loadingService.stopLoading();
          this.submitting = false;
          this.notificationService.success('Ticket modifié avec succès');
          
          // Notifier le service de rafraîchissement
          this.ticketsRefreshService.refreshTickets();
          
          // Rediriger vers la liste des tickets
          this.router.navigate(['/agent/tickets']);
        },
        error: (error) => {
          console.error('Erreur lors de la mise à jour du ticket:', error);
          this.loadingService.stopLoading();
          this.submitting = false;
          this.handleError('Impossible de modifier le ticket');
        }
      });
  }
  
  handleError(message: string): void {
    this.error.set(message);
    this.notificationService.error(message);
  }
}
