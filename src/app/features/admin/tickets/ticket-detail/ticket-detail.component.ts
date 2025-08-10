import { Component, OnInit, OnDestroy, inject, signal, AfterViewInit, ViewChild, ElementRef, Renderer2 } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, of } from 'rxjs';
import { takeUntil, delay, tap, catchError, finalize } from 'rxjs/operators';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { NotificationService } from '../../../../core/services/notification.service';
import { MatSelectModule } from '@angular/material/select';
import { MatMenuModule } from '@angular/material/menu';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { FormsModule } from '@angular/forms';
import { TicketService } from '../../../../core/services/ticket.service';
import { ConfirmDialogComponent } from '../../../../shared/components/confirm-dialog/confirm-dialog.component';
import { CommentService } from '../../../../core/services/comment.service';
import { LoadingService } from '../../../../core/services/loading.service';
import { RealTimeService } from '../../../../core/services/real-time.service';
import { Ticket, Statut, Priorite, Etiquette, Commentaire, PieceJointe, Agent } from '../../../../core/models/ticket.model';
import { QuillEditorDirective } from '../../../../shared/directives/quill-editor.directive';

@Component({
  selector: 'app-ticket-detail',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatChipsModule,
    MatDividerModule,
    MatTabsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatMenuModule,
    MatProgressSpinnerModule,
    FormsModule,
    QuillEditorDirective,
    MatTooltipModule,
    MatDialogModule
  ],
  templateUrl: './ticket-detail.component.html',
  styleUrls: ['./ticket-detail.component.scss']
})
export class TicketDetailComponent implements OnInit, AfterViewInit, OnDestroy {
  // Subject pour la gestion des souscriptions
  private destroy$ = new Subject<void>();
  
  // Configuration de l'éditeur Quill
  quillModules = {
    toolbar: [
      ['bold', 'italic', 'underline', 'strike'],
      ['blockquote', 'code-block'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'script': 'sub'}, { 'script': 'super' }],
      [{ 'indent': '-1'}, { 'indent': '+1' }],
      [{ 'direction': 'rtl' }],
      [{ 'header': [1, 2, false] }],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'font': [] }],
      [{ 'align': [] }],
      ['clean'],
      ['link', 'image']
    ]
  };

  // Signals pour stocker les données réactives
  ticket = signal<Ticket | null>(null);
  statuts = signal<Statut[]>([]);
  priorites = signal<Priorite[]>([]);
  etiquettes = signal<Etiquette[]>([]);
  comments = signal<Commentaire[]>([]);
  agents = signal<Agent[]>([]);
  agentsFiltered = signal<Agent[]>([]);
  departements = signal<any[]>([]);
  error = signal<string | null>(null);
  
  // Propriétés pour les actions
  selectedStatus: number | null = null;
  selectedPriority: number | null = null;
  newComment: string = '';
  
  // Propriétés pour la réponse
  showReplyEditor: boolean = false;
  replyContent: string = '';
  
  private activatedRoute = inject(ActivatedRoute);
  private router = inject(Router);
  private ticketService = inject(TicketService);
  private loadingService = inject(LoadingService);
  private notificationService = inject(NotificationService);
  private dialog = inject(MatDialog);
  private renderer = inject(Renderer2);
  private commentService = inject(CommentService);
  private realTimeService = inject(RealTimeService);
  
  constructor() {}
  
  ngOnInit(): void {
    // Chargement des données initiales
    this.loadTicket();
    this.loadStatuts();
    this.loadPriorites();
    this.loadEtiquettes();
    this.loadAgents();
    this.loadDepartements();
    
    // S'abonner aux événements de commentaires en temps réel
    this.realTimeService.commentEvents$
      .pipe(takeUntil(this.destroy$))
      .subscribe(event => {
        if (!event || !this.ticket()) return;
        
        const ticketId = this.ticket()!.id;
        
        // Ne traiter que les événements concernant le ticket actuel
        if (event.data.ticketId !== ticketId) return;
        
        console.log('Événement commentaire reçu pour le ticket courant:', event);
        
        // Actualiser les commentaires du ticket
        this.refreshComments();
        
        // Afficher une notification d'activité
        const action = event.action === 'create' ? 'ajouté' : event.action === 'update' ? 'modifié' : 'supprimé';
        const role = event.userRole === 'administrateur' ? 'Admin' : 
                    event.userRole === 'agent' ? 'Agent' : 'Client';
                    
        this.notificationService.info(`${role} a ${action} un commentaire`);
      });
      
    // S'abonner aux événements de tickets en temps réel
    this.realTimeService.ticketEvents$
      .pipe(takeUntil(this.destroy$))
      .subscribe(event => {
        if (!event || !this.ticket()) return;
        
        const ticketId = this.ticket()!.id;
        
        // Ne traiter que les événements concernant le ticket actuel
        if (event.data.id !== ticketId) return;
        
        console.log('Événement ticket reçu pour le ticket courant:', event);
        
        if (event.action === 'update') {
          // Actualiser les détails du ticket sans recharger la page
          this.ticket.set(event.data);
          
          // Mettre à jour les sélections
          this.selectedStatus = event.data.statutId;
          this.selectedPriority = event.data.prioriteId;
          
          // Afficher une notification
          const role = event.userRole === 'administrateur' ? 'Admin' : 
                      event.userRole === 'agent' ? 'Agent' : 'Client';
                      
          this.notificationService.info(`${role} a mis à jour le ticket`);
        } else if (event.action === 'delete') {
          // Rediriger vers la liste si le ticket est supprimé
          this.notificationService.info('Ce ticket a été supprimé');
          this.router.navigate(['/admin/tickets']);
        }
      });
    
    // Vérifier si le ticket vient d'être créé
    this.activatedRoute.queryParams.subscribe((params: {[key: string]: string}) => {
      if (params['created'] === 'true') {
        setTimeout(() => {
          this.notificationService.success('Ticket créé avec succès! Vous visualisez maintenant les détails du nouveau ticket.');
        }, 500);
      }
    });
  }
  
  ngAfterViewInit(): void {
    // Aucune action requise après l'initialisation de la vue
  }
  
  ngOnDestroy(): void {
    // Se désabonner de la salle de socket.io pour ce ticket
    if (this.ticket()) {
      this.realTimeService.leaveRoom(`ticket-${this.ticket()!.id}`);
    }
    
    this.destroy$.next();
    this.destroy$.complete();
  }
  
  /**
   * Charge les commentaires via le service de commentaires
   */
  private loadComments(ticketId: number): void {
    this.commentService.getCommentsByTicketId(ticketId)
      .pipe(takeUntil(this.destroy$))
      .subscribe(comments => {
        // Mettre à jour le signal avec les commentaires récupérés
        this.comments.set(comments);
      });
  }
  
  /**
   * Rafraîchit la liste des commentaires
   */
  refreshComments(): void {
    if (!this.ticket()) return;
    this.commentService.refreshComments(this.ticket()!.id);
  }
  
  /**
   * Charge les informations du ticket
   */
  private loadTicket(): void {
    const id = Number(this.activatedRoute.snapshot.paramMap.get('id'));
    if (!id) {
      this.error.set('ID de ticket invalide');
      return;
    }
    
    this.loadingService.startLoading();
    
    this.ticketService.getTicketById(id).pipe(
      delay(800), // Délai simulé pour l'API
      takeUntil(this.destroy$),
      tap((ticket: Ticket) => {
        // Mettre à jour le signal avec les données du ticket
        this.ticket.set(ticket);
        
        // Charger les commentaires du ticket via le service de commentaires
        this.loadComments(id);
        
        // Préremplir les sélections actuelles
        this.selectedStatus = ticket.statutId;
        this.selectedPriority = ticket.prioriteId ?? null;
        
        // Rejoindre la salle de socket.io pour ce ticket
        this.realTimeService.joinRoom(`ticket-${ticket.id}`);
      }),
      catchError(error => {
        console.error('Erreur lors du chargement du ticket', error);
        this.error.set('Impossible de charger les informations du ticket. Veuillez réessayer plus tard.');
        return of(null);
      }),
      finalize(() => {
        this.loadingService.stopLoading();
      })
    ).subscribe();
  }
  
  /**
   * Charge les statuts disponibles
   */
  loadStatuts(): void {
    // S'abonner au flux réactif des statuts pour être notifié des changements en temps réel
    this.ticketService.statuts$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: Statut[]) => {
          console.log('TicketDetail - Statuts mis à jour:', data);
          this.statuts.set(data);
        },
        error: () => this.notificationService.error('Erreur lors du chargement des statuts')
      });
  }
  
  /**
   * Charge les priorités disponibles
   */
  loadPriorites(): void {
    // S'abonner au flux réactif des priorités pour être notifié des changements en temps réel
    this.ticketService.priorites$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: Priorite[]) => {
          console.log('TicketDetail - Priorités mises à jour:', data);
          this.priorites.set(data);
        },
        error: () => this.notificationService.error('Erreur lors du chargement des priorités')
      });
  }
  
  /**
   * Charge les étiquettes disponibles
   */
  loadEtiquettes(): void {
    this.ticketService.getEtiquettes().subscribe({
      next: (data) => this.etiquettes.set(data),
      error: () => this.error.set('Erreur lors du chargement des étiquettes')
    });
  }
  
  /**
   * Charge les agents disponibles
   */
  loadAgents(): void {
    this.ticketService.getAgents().subscribe({
      next: (data) => {
        this.agents.set(data);
        this.filterAgentsByDepartment();
      },
      error: () => this.error.set('Erreur lors du chargement des agents')
    });
  }

  /**
   * Charge les départements disponibles
   */
  loadDepartements(): void {
    this.ticketService.getDepartements().subscribe({
      next: (data) => {
        this.departements.set(data);
        this.filterAgentsByDepartment();
      },
      error: () => this.error.set('Erreur lors du chargement des départements')
    });
  }

  /**
   * Filtre les agents par département du ticket actuel
   */
  filterAgentsByDepartment(): void {
    if (!this.ticket() || !this.agents().length) {
      this.agentsFiltered.set(this.agents());
      return;
    }

    const departementId = this.ticket()?.departementId;
    if (!departementId) {
      this.agentsFiltered.set(this.agents());
      return;
    }

    const filteredAgents = this.agents().filter(agent => 
      agent.departementId === departementId
    );
    this.agentsFiltered.set(filteredAgents);
  }

  /**
   * Gère le changement de département
   */
  onDepartmentChange(departementId: number): void {
    if (this.ticket()) {
      this.ticket()!.departementId = departementId;
      // Réinitialiser l'agent assigné car il pourrait ne plus être valide pour le nouveau département
      this.ticket()!.agentId = undefined;
      this.filterAgentsByDepartment();
    }
  }

  /**
   * Gère le changement de statut
   */
  onStatusChange(statutId: number): void {
    if (this.ticket()) {
      this.ticket()!.statutId = statutId;
      // Sauvegarder le changement de statut
      this.ticketService.updateTicket(this.ticket()!.id, this.ticket()!).subscribe({
        next: (updatedTicket) => {
          console.log('Statut mis à jour avec succès:', statutId);
          this.notificationService.success('Statut mis à jour avec succès');
        },
        error: (error) => {
          console.error('Erreur lors de la mise à jour du statut:', error);
          this.notificationService.error('Erreur lors de la mise à jour du statut');
        }
      });
    }
  }
  
  /**
   * Récupère l'objet statut correspondant au statutId du ticket
   */
  currentStatus() {
    if (!this.ticket() || !this.statuts().length) {
      return null;
    }
    return this.statuts().find(statut => statut.id === this.ticket()!.statutId);
  }

  /**
   * Affiche/masque l'éditeur de réponse
   */
  toggleReplyEditor(): void {
    this.showReplyEditor = !this.showReplyEditor;
    if (!this.showReplyEditor) {
      this.replyContent = '';
    } else {
      // Scroll automatique vers l'éditeur de réponse après un court délai
      setTimeout(() => {
        this.scrollToReplyEditor();
      }, 100);
    }
  }

  /**
   * Fait défiler la page vers l'éditeur de réponse
   */
  private scrollToReplyEditor(): void {
    const replyEditor = document.querySelector('.reply-editor');
    if (replyEditor) {
      replyEditor.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'start',
        inline: 'nearest'
      });
    }
  }

  /**
   * Envoie la réponse
   */
  sendReply(): void {
    // Vérification plus robuste du contenu HTML pour Quill
    const isEmpty = !this.replyContent || 
                   this.replyContent.trim() === '' || 
                   this.replyContent.trim() === '<p><br></p>';
                   
    if (!this.ticket() || isEmpty) return;
    
    this.loadingService.startLoading();
    
    const commentData = {
      ticketId: this.ticket()!.id,
      contenu: this.replyContent,
      dateCreation: new Date(),
      utilisateurId: 1, // ID de l'utilisateur connecté (admin)
    };
    
    this.commentService.addComment(commentData).pipe(
      tap(() => {
        this.replyContent = '';
        this.showReplyEditor = false;
        this.notificationService.success('Réponse envoyée avec succès', { autoClose: true, duration: 3000 });
        
        // Forcer le rechargement des commentaires pour actualiser la discussion
        this.commentService.refreshComments(this.ticket()!.id);
      }),
      catchError((error: any) => {
        console.error('Erreur lors de l\'envoi de la réponse', error);
        this.notificationService.error('Erreur lors de l\'envoi de la réponse');
        return of(null);
      }),
      finalize(() => {
        this.loadingService.stopLoading();
      })
    ).subscribe();
  }

  /**
   * Annule la réponse
   */
  cancelReply(): void {
    this.replyContent = '';
    this.showReplyEditor = false;
  }

  /**
   * TrackBy function pour optimiser le rendu des commentaires
   */
  trackByCommentId(index: number, comment: any): number {
    return comment.id;
  }

  /**
   * Filtre les commentaires pour ne montrer que ceux entre admin et agent assigné
   */
  getAdminAgentComments(): any[] {
    if (!this.ticket() || !this.ticket()?.agentId) {
      console.log('Aucun ticket ou agent assigné');
      return [];
    }

    const adminId = 1; // ID de l'administrateur
    const agentId = this.ticket()!.agentId;
    const clientId = this.ticket()!.clientId;
    
    console.log(`Filtrage commentaires - Ticket ID: ${this.ticket()!.id}, Agent ID: ${agentId}, Admin ID: ${adminId}, Client ID: ${clientId}`);
    console.log('Commentaires bruts:', this.comments());

    const filteredComments = this.comments().filter(comment => {
      // EXCLURE explicitement les commentaires du client
      if (comment.utilisateurId === clientId) {
        console.log(`Exclu commentaire client ID: ${comment.utilisateurId}`);
        return false;
      }
      
      // EXCLURE les commentaires avec rôle "client"
      if (comment.utilisateurRole && comment.utilisateurRole.toLowerCase() === 'client') {
        console.log(`Exclu commentaire rôle client: ${comment.utilisateurRole}`);
        return false;
      }
      
      // INCLURE seulement les commentaires de l'admin ou de l'agent assigné
      const isAdminOrAgent = comment.utilisateurId === adminId || comment.utilisateurId === agentId;
      console.log(`Commentaire ID ${comment.id} - Utilisateur ID: ${comment.utilisateurId}, Inclus: ${isAdminOrAgent}`);
      return isAdminOrAgent;
    }).sort((a, b) => {
      // Trier par date de création (plus récent en bas)
      return new Date(a.dateCreation).getTime() - new Date(b.dateCreation).getTime();
    });
    
    console.log('Commentaires filtrés:', filteredComments);
    return filteredComments;
  }

  /**
   * Obtient le rôle de l'auteur du commentaire (pour discussion admin-agent uniquement)
   */
  getCommentAuthorRole(comment: any): string {
    // Pour la discussion admin-agent, on ne devrait avoir que ces deux rôles
    if (comment.utilisateurId === 1) { // ID admin
      return 'admin';
    } else if (comment.utilisateurId === this.ticket()?.agentId) {
      return 'agent';
    }
    
    // Si ce n'est ni admin ni agent assigné, c'est une erreur de filtrage
    // On retourne 'support' par défaut mais cela ne devrait pas arriver
    return 'support';
  }

  /**
   * Obtient l'initiale de l'auteur du commentaire
   */
  getCommentAuthorInitial(comment: any): string {
    const role = this.getCommentAuthorRole(comment);
    
    if (role === 'admin') {
      return 'A';
    } else if (role === 'agent') {
      return 'G';
    } else if (role === 'client') {
      return 'C';
    }
    
    return 'S';
  }

  /**
   * Obtient le nom de l'auteur du commentaire (pour discussion admin-agent uniquement)
   */
  getCommentAuthorName(comment: any): string {
    // Pour la discussion admin-agent, identification stricte
    if (comment.utilisateurId === 1) { // ID admin
      return 'Administrateur';
    } else if (comment.utilisateurId === this.ticket()?.agentId) {
      return this.getAgentName(comment.utilisateurId);
    }
    
    // Si ce n'est ni admin ni agent assigné, retourner un nom générique
    return 'Support';
  }

  /**
   * Obtient le label du rôle de l'auteur du commentaire
   */
  getCommentAuthorRoleLabel(comment: any): string {
    const role = this.getCommentAuthorRole(comment);
    
    switch (role) {
      case 'admin':
        return 'Administrateur';
      case 'agent':
        return 'Agent';
      case 'client':
        return 'Client';
      default:
        return 'Support';
    }
  }
  
  /**
   * Obtient le nom du statut actuel du ticket
   */
  getStatusName(): string {
    if (!this.ticket()) return '';
    const status = this.statuts().find(s => s.id === this.ticket()?.statutId);
    return status ? status.nom : 'Inconnu';
  }
  
  /**
   * Obtient la couleur du statut actuel du ticket
   */
  getStatusColor(): string {
    if (!this.ticket()) return '#cccccc';
    const status = this.statuts().find(s => s.id === this.ticket()?.statutId);
    return status ? status.couleur : '#cccccc';
  }
  
  /**
   * Obtient le nom de la priorité actuelle du ticket
   */
  getPriorityName(): string {
    if (!this.ticket()) return '';
    const priority = this.priorites().find(p => p.id === this.ticket()?.prioriteId);
    return priority ? priority.nom : 'Inconnue';
  }
  
  /**
   * Obtient la couleur de la priorité actuelle du ticket
   */
  getPriorityColor(): string {
    if (!this.ticket()) return '#cccccc';
    const priority = this.priorites().find(p => p.id === this.ticket()?.prioriteId);
    return priority ? priority.couleur : '#cccccc';
  }
  
  /**
   * Obtient le nom d'une étiquette à partir de son ID
   */
  getEtiquetteName(id: number): string {
    const etiquette = this.etiquettes().find(e => e.id === id);
    return etiquette ? etiquette.nom : 'Inconnue';
  }
  
  /**
   * Obtient la couleur d'une étiquette à partir de son ID
   */
  getEtiquetteColor(id: number): string {
    const etiquette = this.etiquettes().find(e => e.id === id);
    return etiquette ? etiquette.couleur : '#cccccc';
  }
  
  /**
   * Obtient le nom d'un agent à partir de son ID
   */
  getAgentName(id?: number): string {
    if (!id) return 'Non assigné';
    const agent = this.agents().find(a => a.id === id);
    return agent ? agent.nom : `Agent #${id}`;
  }
  
  /**
   * Obtient le rôle d'un agent à partir de son ID
   */
  getAgentRole(id?: number): string {
    if (!id) return '';
    const agent = this.agents().find(a => a.id === id);
    return agent ? agent.role : '';
  }

  /**
   * Obtient le nom du client à partir de son ID
   */
  getClientName(id?: number): string {
    if (!id) return 'Non spécifié';
    // Logique pour obtenir le nom du client
    return 'Société XYZ'; // À remplacer par la vraie logique
  }
  
  /**
   * Détermine si le composant est utilisé dans un contexte client
   * en analysant l'URL courante du routeur
   */
  isClientContext(): boolean {
    const url = this.router.url;
    return url.includes('/client/');
  }

  /**
   * Obtient le nom du département à partir de son ID
   */
  getDepartementName(id?: number): string {
    if (!id) return 'Département inconnu';
    // Récupère le département depuis le service
    return this.ticketService.getDepartementName(id);
  }

  /**
   * Calcule la couleur de texte optimale (noir ou blanc) pour un fond donné
   * pour garantir une bonne lisibilité (contraste)
   */
  getContrastColor(hexColor: string): string {
    // Retire le # si présent
    hexColor = hexColor.replace('#', '');
    
    // Convertit le code hexadécimal en RGB
    const r = parseInt(hexColor.substr(0, 2), 16);
    const g = parseInt(hexColor.substr(2, 2), 16);
    const b = parseInt(hexColor.substr(4, 2), 16);
    
    // Calcule la luminosité perçue (formule standard)
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    
    // Retourne du blanc pour les couleurs sombres et du noir pour les claires
    return luminance > 0.5 ? '#000000' : '#ffffff';
  }

  // La méthode formatFileSize a été supprimée car la fonctionnalité de pièces jointes a été retirée
  
  /**
   * Change le statut du ticket
   */
  changeStatus(statusId: number): void {
    if (!this.ticket() || this.ticket()?.statutId === statusId) return;
    
    this.loadingService.startLoading();
    
    this.ticketService.updateTicket(this.ticket()!.id, { statutId: statusId }).subscribe({
      next: (updatedTicket) => {
        this.ticket.set(updatedTicket);
        this.selectedStatus = updatedTicket.statutId;
        
        this.notificationService.success('Statut mis à jour avec succès', { autoClose: true, duration: 3000 });
        
        this.loadingService.stopLoading();
      },
      error: (error) => {
        this.notificationService.error('Erreur lors de la mise à jour du statut');
        
        this.loadingService.stopLoading();
      }
    });
  }
  
  /**
   * Change la priorité du ticket
   */
  changePriority(priorityId: number): void {
    if (!this.ticket() || this.ticket()?.prioriteId === priorityId) return;
    
    this.loadingService.startLoading();
    
    this.ticketService.updateTicket(this.ticket()!.id, { prioriteId: priorityId }).subscribe({
      next: (updatedTicket) => {
        this.ticket.set(updatedTicket);
        this.selectedPriority = updatedTicket.prioriteId ?? null;
        
        this.notificationService.success('Priorité mise à jour avec succès', { autoClose: true, duration: 3000 });
        
        this.loadingService.stopLoading();
      },
      error: (error) => {
        this.notificationService.error('Erreur lors de la mise à jour de la priorité');
        
        this.loadingService.stopLoading();
      }
    });
  }
  
  /**
   * Ouvre la boîte de dialogue pour assigner le ticket à un agent
   */
  showAssignDialog(): void {
    // Dans une application réelle, nous afficherions une boîte de dialogue
    // Pour le prototype, nous assignons directement à l'agent #4
    if (!this.ticket()) return;
    
    this.loadingService.startLoading();
    
    this.ticketService.updateTicket(this.ticket()!.id, { agentId: 4 }).subscribe({
      next: (updatedTicket) => {
        this.ticket.set(updatedTicket);
        
        this.notificationService.success('Ticket assigné avec succès', { autoClose: true, duration: 3000 });
        
        this.loadingService.stopLoading();
      },
      error: (error) => {
        this.notificationService.error('Erreur lors de l\'assignation du ticket');
        
        this.loadingService.stopLoading();
      }
    });
  }
  
  /**
   * Gère les changements de contenu dans l'éditeur Quill
   */
  onCommentContentChanged(event: any): void {
    // On peut utiliser cet événement pour déterminer si le commentaire est vide ou non
    const isEmpty = !event.text || event.text.trim() === '' || event.text.trim() === '<p><br></p>';
    // Vous pouvez mettre à jour l'état du bouton d'envoi ici si nécessaire
  }

  /**
   * Ajoute un nouveau commentaire avec gestion réactive
   */
  addComment(): void {
    // Vérification plus robuste du contenu HTML pour Quill
    const isEmpty = !this.newComment || 
                   this.newComment.trim() === '' || 
                   this.newComment.trim() === '<p><br></p>';
                   
    if (!this.ticket() || isEmpty) return;
    
    this.loadingService.startLoading();
    
    // Création d'un nouvel objet commentaire sans l'ID
    // L'ID sera généré par le service
    const commentData = {
      ticketId: this.ticket()!.id,
      contenu: this.newComment,
      dateCreation: new Date(),
      utilisateurId: 1, // ID de l'utilisateur connecté
    };
    
    // Utiliser le service de commentaires pour ajouter le commentaire
    this.commentService.addComment(commentData).pipe(
      tap(() => {
        this.newComment = ''; // Réinitialisation du champ
        
        this.notificationService.success('Commentaire ajouté avec succès', { autoClose: true, duration: 3000 });
      }),
      catchError((error) => {
        console.error('Erreur lors de l\'ajout du commentaire', error);
        this.notificationService.error('Erreur lors de l\'ajout du commentaire');
        return of(null);
      }),
      finalize(() => {
        this.loadingService.stopLoading();
      })
    ).subscribe();
  }
  
  /**
   * Supprime un commentaire
   * Cette méthode est accessible uniquement aux administrateurs et agents
   */
  deleteComment(commentId: number): void {
    // Vérification si l'utilisateur est en contexte client
    if (this.isClientContext()) {
      this.notificationService.error("Vous n'êtes pas autorisé à supprimer des commentaires", { autoClose: true, duration: 3000 });
      return;
    }
    
    if (!this.ticket()) return;
    
    if (confirm('Êtes-vous sûr de vouloir supprimer ce commentaire ? Cette action est irréversible.')) {
      this.loadingService.startLoading();
      
      // Utiliser le service de commentaires pour supprimer le commentaire
      this.commentService.deleteComment(commentId, this.ticket()!.id).pipe(
        tap(() => {
          this.notificationService.success('Commentaire supprimé avec succès', { autoClose: true, duration: 3000 });
        }),
        catchError((error) => {
          console.error('Erreur lors de la suppression du commentaire', error);
          this.notificationService.error('Erreur lors de la suppression du commentaire');
          return of(null);
        }),
        finalize(() => {
          this.loadingService.stopLoading();
        })
      ).subscribe();
    }
  }

  /**
   * Marque le ticket comme résolu et redirige vers la liste
   */
  closeTicket(): void {
    if (!this.ticket()) return;
    
    this.loadingService.startLoading();
    
    // Trouver l'ID du statut "Résolu" (généralement ID 3 ou 4)
    const resolvedStatus = this.statuts().find(s => s.nom.toLowerCase().includes('résolu') || s.nom.toLowerCase().includes('fermé'));
    const resolvedStatusId = resolvedStatus ? resolvedStatus.id : 3; // Fallback à 3 si pas trouvé
    
    // Créer une copie du ticket avec le nouveau statut
    const updatedTicket = {
      ...this.ticket()!,
      statutId: resolvedStatusId
    };
    
    // Mettre à jour le ticket
    this.ticketService.updateTicket(this.ticket()!.id, updatedTicket).subscribe({
      next: () => {
        this.notificationService.success('Ticket marqué comme résolu', { autoClose: true, duration: 3000 });
        this.loadingService.stopLoading();
        
        // Détermine le préfixe de route en fonction du contexte de navigation
        const url = this.router.url;
        const isClientContext = url.includes('/client/');
        const routePrefix = isClientContext ? '/client' : '/admin';
        
        // Redirection vers la liste des tickets
        this.router.navigate([`${routePrefix}/tickets`]);
      },
      error: (error) => {
        this.notificationService.error('Erreur lors de la fermeture du ticket');
        this.loadingService.stopLoading();
      }
    });
  }

  /**
   * Navigue vers la page d'édition du ticket
   */
  editTicket(): void {
    if (!this.ticket()) return;
    
    // Détermine le préfixe de route en fonction du contexte de navigation
    const url = this.router.url;
    const isClientContext = url.includes('/client/');
    const routePrefix = isClientContext ? '/client' : '/admin';
    
    // Navigation vers la page d'édition avec le bon préfixe
    this.router.navigate([`${routePrefix}/tickets/edit`, this.ticket()!.id]);
  }
  
  /**
   * Affiche une boîte de dialogue de confirmation pour la suppression du ticket
   */
  confirmDeleteTicket(): void {
    if (!this.ticket()) return;
    
    // Utiliser MatDialog au lieu de confirm natif pour une meilleure UX
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      data: {
        title: 'Confirmation de suppression',
        message: 'Êtes-vous sûr de vouloir supprimer ce ticket ? Cette action est irréversible.',
        confirmText: 'Supprimer',
        cancelText: 'Annuler'
      }
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.deleteTicket();
      }
    });
  }
  
  /**
   * Supprime le ticket
   */
  deleteTicket(): void {
    if (!this.ticket()) return;
    
    this.loadingService.startLoading();
    
    // Détermine le préfixe de route en fonction du contexte de navigation
    const url = this.router.url;
    const isClientContext = url.includes('/client/');
    const routePrefix = isClientContext ? '/client' : '/admin';
    
    this.ticketService.deleteTicket(this.ticket()!.id).subscribe({
      next: () => {
        this.notificationService.success('Ticket supprimé avec succès', { autoClose: true, duration: 3000 });
        
        this.loadingService.stopLoading();
        // Redirection avec le bon préfixe
        this.router.navigate([`${routePrefix}/tickets`]);
      },
      error: (error) => {
        this.notificationService.error('Erreur lors de la suppression du ticket');
        
        this.loadingService.stopLoading();
      }
    });
  }
}
