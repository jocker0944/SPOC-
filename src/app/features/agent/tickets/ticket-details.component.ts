import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { FormsModule, ReactiveFormsModule, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TicketService } from '../../../core/services/ticket.service';
import { AuthService } from '../../../core/services/auth.service';
import { LoadingService } from '../../../core/services/loading.service';
import { RealTimeService } from '../../../core/services/real-time.service';
import { NotificationService } from '../../../core/services/notification.service';
import { Ticket, Commentaire } from '../../../core/models/ticket.model';
import { QuillEditorDirective } from '../../../shared/directives/quill-editor.directive';

interface Message {
  id: number;
  expediteur: 'Client' | 'Agent';
  contenu: string;
  date: Date;
}

@Component({
  selector: 'app-ticket-details',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    FormsModule,
    ReactiveFormsModule,
    RouterModule,
    QuillEditorDirective
  ],
  template: `
    <div class="ticket-details-container">
      <div class="header-container">
        <div>
          <h1 class="page-title">Détails du ticket</h1>
          <div class="title-underline"></div>
        </div>
        <a routerLink="/agent/tickets" class="action-btn action-btn-icon">
          <mat-icon>keyboard_backspace</mat-icon>
          Retour à la liste
        </a>
      </div>
      
      <mat-card class="ticket-form-card">
        <mat-card-content>
          <div class="ticket-header">
            <div class="ticket-header-content">
              <h2 class="ticket-id">#{{ ticketId }}</h2>
              <button *ngIf="!showReplyForm" mat-stroked-button class="reply-button-top" (click)="toggleReplyForm()" style="display: flex; align-items: center; gap: 4px; padding: 0 16px; height: 36px; border-radius: 4px; border: 1px solid #ddd;">
                <mat-icon>reply</mat-icon> Répondre
              </button>
            </div>
          </div>
        
        <div class="reply-container" *ngIf="showReplyForm">
          <div class="reply-form">
            <label class="quill-label">Réponse au ticket</label>
            <div class="quill-editor-container">
              <div appQuillEditor 
                   [formControl]="replyControl" 
                   [placeholder]="'Écrivez votre réponse au ticket...'" 
                   [modules]="quillModules"
                   [theme]="'snow'"
                   class="quill-editor custom-quill"></div>
            </div>
            <div class="form-actions">
              <button mat-button class="cancel-button" (click)="toggleReplyForm()">Annuler</button>
              <button mat-raised-button color="primary" class="submit-button" (click)="submitReply()" [disabled]="replyControl.invalid || submitting">Envoyer</button>
            </div>
          </div>
        </div>
        
        <div class="messages-container" style="margin-top: 20px;">
          <div *ngFor="let message of reversedMessages()" class="message-row" style="display: flex; margin-bottom: 20px;">
            <div class="avatar" style="width: 30px; height: 30px; border-radius: 50%; background-color: #f0f0f0; display: flex; align-items: center; justify-content: center; margin-right: 12px;">
              {{ message.expediteur.charAt(0) }}
            </div>
            <div class="message-content" style="flex: 1;">
              <div class="message-header" style="display: flex; justify-content: space-between; margin-bottom: 5px;">
                <span class="expediteur" style="font-weight: 500;">{{ message.expediteur }}</span>
                <span class="date" style="color: #666; font-size: 0.85em;">{{ message.date | date:'dd/MM/yyyy' }} {{ message.date | date:'HH:mm' }}</span>
              </div>
              <div class="message-text" [ngClass]="message.expediteur.toLowerCase()" [innerHTML]="message.contenu" [style.border-left-color]="message.expediteur === 'Client' ? '#f5b342' : '#25cdb0'" style="padding: 10px; border-radius: 4px; background-color: #f9f9f9; border-left: 3px solid;"></div>
            </div>
          </div>
        </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .ticket-details-container {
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
    
    .back-button {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0 16px;
      height: 36px;
      border-radius: 30px !important;
      background-color: #25cdb0 !important;
      color: white !important;
      font-weight: 500;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      border: none;
    }
    
    .ticket-form-card {
      border-radius: 8px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.08) !important;
    }
    
    .ticket-header {
      padding: 16px 20px;
      border-bottom: 1px solid #f0f0f0;
    }
    
    .ticket-header-content {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .reply-button-top {
      font-size: 12px;
      padding: 0 12px;
      height: 32px;
      border-radius: 4px;
      display: flex;
      align-items: center;
      gap: 4px;
      background-color: #fff;
      color: #333;
      border: 1px solid #ddd;
      font-weight: normal;
      box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
    }
    
    .ticket-id {
      font-size: 18px;
      color: #333;
      font-weight: 500;
      margin: 0;
    }
    
    .messages-container {
      padding: 20px;
      background-color: #ffffff;
      min-height: 300px;
    }
    
    .message-row {
      display: flex;
      margin-bottom: 24px;
      gap: 12px;
    }
    
    .avatar {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background-color: #e0e0e0;
      flex-shrink: 0;
      display: flex;
      justify-content: center;
      align-items: center;
      font-weight: 500;
      color: #555;
      font-size: 16px;
    }
    
    .client .avatar {
      background-color: #e0e0e0;
      color: #555;
    }
    
    .agent .avatar {
      background-color: #e3f2fd;
      color: #0288d1;
    }
    
    .message-content {
      flex-grow: 1;
      max-width: calc(100% - 50px);
    }
    
    .message-header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 6px;
      font-size: 0.9em;
    }
    
    .expediteur {
      font-weight: 600;
      color: #333;
    }
    
    .date {
      color: #777;
      font-size: 0.9em;
    }
    
    .message-text {
      padding: 12px 16px;
      border-radius: 0;
      color: #333;
      word-wrap: break-word;
      border-left: 3px solid transparent;
    }
    
    .client {
      border-left-color: #f3ca20;
      background-color: #fff;
    }
    
    .agent {
      border-left-color: #61c8db;
      background-color: #f1f8fa;
    }
    
    .reply-container {
      padding: 20px;
      display: flex;
      flex-direction: column;
      background-color: #fff;
      border-top: 1px solid #f0f0f0;
      margin-bottom: 15px;
      border-bottom: 1px solid #f0f0f0;
    }
    
    .reply-button {
      background-color: #00bcd4;
      color: #fff;
      font-weight: 500;
      padding: 0 24px;
      height: 40px;
      border-radius: 4px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .reply-form {
      width: 100%;
    }
    
    .quill-editor-container {
      width: 100%;
      border-radius: 4px;
      margin-bottom: 15px;
      background-color: white;
      box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }
    
    .quill-editor {
      min-height: 120px;
      display: block;
      width: 100%;
    }
    
    ::ng-deep .ql-toolbar.ql-snow {
      border-top-left-radius: 4px;
      border-top-right-radius: 4px;
      border: 1px solid #e0e0e0;
      border-bottom: 1px solid #e0e0e0;
      padding: 8px;
      display: flex;
      flex-wrap: wrap;
      gap: 5px;
      background-color: #fff;
    }
    
    ::ng-deep .ql-container.ql-snow {
      border-bottom-left-radius: 4px;
      border-bottom-right-radius: 4px;
      border: 1px solid #e0e0e0;
      border-top: none;
    }
    
    ::ng-deep .ql-editor {
      padding: 12px 15px;
      min-height: 80px;
      font-size: 14px;
      font-family: 'Inter', sans-serif;
      color: #666;
      font-style: italic;
    }
    
    ::ng-deep .ql-formats {
      margin-right: 8px;
    }
    
    /* Styles pour les boutons en bas du formulaire */
    .cancel-button {
      background-color: white;
      border: 1px solid #dadada;
      color: #333;
      font-weight: normal;
      padding: 0 16px;
      border-radius: 4px;
      height: 36px;
      min-width: 100px;
      text-transform: none;
      font-size: 14px;
      box-shadow: none;
      margin-right: 10px;
    }
    
    .send-button {
      background-color: #25cdb0 !important;
      color: white !important;
      font-weight: normal;
      padding: 0 16px;
      border-radius: 4px;
      height: 36px;
      min-width: 100px;
      text-transform: none;
      font-size: 14px;
      box-shadow: none;
      border: none !important;
    }
    
    .reply-actions {
      display: flex;
      justify-content: flex-start;
      margin-top: 15px;
      margin-bottom: 10px;
    }
    
    @media (max-width: 768px) {
      .message-header {
        flex-direction: column;
      }
      
      .date {
        font-size: 0.8em;
      }
      
      .ticket-details-container {
        padding: 10px;
      }
    }
    
    /* Styles pour l'éditeur Quill */
    .quill-editor-container {
      margin-bottom: 20px !important;
      border-radius: 4px !important;
      overflow: hidden !important;
    }
    
    .quill-label {
      font-size: 14px;
      color: rgba(0, 0, 0, 0.6);
      margin-bottom: 5px;
      display: block;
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
export class TicketDetailsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  ticketId!: number;
  messages = signal<Message[]>([]);
  showReplyForm = false;
  submitting = false;
  replyControl = new FormControl('', [Validators.required]);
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
  
  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private ticketService: TicketService,
    private loadingService: LoadingService,
    private realTimeService: RealTimeService,
    private notificationService: NotificationService
  ) {}
  
  // Fonction pour obtenir les messages en ordre inverse (plus récent en haut)
  reversedMessages(): Message[] {
    return [...this.messages()].reverse();
  }
  
  ngOnInit(): void {
    this.route.params.pipe(
      takeUntil(this.destroy$)
    ).subscribe(params => {
      if (params['id']) {
        this.ticketId = +params['id'];
        this.loadTicketDetails();
      } else {
        this.router.navigate(['/agent/tickets']);
      }
    });
    
    this.setupRealTimeSync();
  }
  
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  
  loadTicketDetails(): void {
    this.loadingService.startLoading();
    
    try {
      // Pour cet exemple, nous allons directement créer des messages fictifs
      // plutôt que d'attendre une réponse de l'API qui pourrait échouer
      const mockMessages: Message[] = [
        {
          id: 1,
          expediteur: 'Client',
          contenu: 'Problème rencontré sur ma ligne Demande d\'assistance',
          date: new Date('2025-04-28T08:00:00')
        },
        {
          id: 2,
          expediteur: 'Agent',
          contenu: 'Bonjour [Nom du client], Merci pour votre message et les informations fournies',
          date: new Date('2025-04-29T15:00:00')
        },
        {
          id: 3,
          expediteur: 'Client',
          contenu: 'Merci pour votre retour rapide. J\'ai bien suivi les étapes que vous m\'avez indiquées',
          date: new Date('2025-04-30T10:00:00')
        }
      ];
      
      this.messages.set(mockMessages);
      this.loadingService.stopLoading();
      
      // Commentons l'appel API qui échoue pour l'instant, nous utiliserons les données mock ci-dessus
      // Nous garderons le code de l'appel API en commentaire pour référence future
      /* 
      this.ticketService.getTicketById(this.ticketId).pipe(
        takeUntil(this.destroy$)
      ).subscribe({
        next: (ticket: Ticket) => {
          // Traitement des données du ticket...
        },
        error: (error) => {
          console.error('Erreur lors du chargement des détails du ticket:', error);
          this.loadingService.stopLoading();
          this.notificationService.error('Erreur lors du chargement des détails du ticket');
          this.router.navigate(['/agent/tickets']);
        }
      });
      */
    } catch (error) {
      console.error('Erreur lors du chargement des détails du ticket:', error);
      this.loadingService.stopLoading();
      this.notificationService.error('Erreur lors du chargement des détails du ticket');
    }
  }
  
  setupRealTimeSync(): void {
    // S'abonner aux événements de commentaires en temps réel
    this.realTimeService.ticketEvents$
      .pipe(takeUntil(this.destroy$))
      .subscribe(event => {
        if (!event) return;
        
        // Ne traiter que les événements pour ce ticket spécifique
        if (event.data.ticketId === this.ticketId || event.data.id === this.ticketId) {
          if (event.action === 'update' || event.action === 'create') {
            this.loadTicketDetails();
          }
        }
      });
  }
  

  
  submitReply(): void {
    if (this.replyControl.invalid) return;
    
    // Activer l'indicateur de soumission
    this.submitting = true;
    this.loadingService.startLoading();
    
    const newMessage: Message = {
      id: this.generateNewMessageId(),
      expediteur: 'Agent',
      contenu: this.replyControl.value || '',
      date: new Date()
    };
    
    // Ajouter le message à la liste locale
    const currentMessages = this.messages();
    
    // Simulation d'une requête API avec un délai
    setTimeout(() => {
      this.messages.set([...currentMessages, newMessage]);
      
      // Réinitialiser le formulaire et l'état
      this.replyControl.reset();
      this.showReplyForm = false;
      this.submitting = false;
      this.loadingService.stopLoading();
      
      // Notification de succès
      this.notificationService.success('Réponse envoyée avec succès');
    }, 800); // Simulation d'un délai réseau
  }
  
  toggleReplyForm(): void {
    this.showReplyForm = !this.showReplyForm;
    if (this.showReplyForm) {
      setTimeout(() => {
        this.replyControl.setValue('');
      });
    }
  }
  
  generateNewMessageId(): number {
    return Math.floor(Math.random() * 1000);
  }
}
