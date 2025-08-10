import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Subject, takeUntil } from 'rxjs';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { NotificationService } from '../../../../core/services/notification.service';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDividerModule } from '@angular/material/divider';

// Utilisation de notre directive personnalisée pour Quill
import { QuillEditorDirective } from '../../../../shared/directives/quill-editor.directive';

import { TicketService } from '../../../../core/services/ticket.service';
import { LoadingService } from '../../../../core/services/loading.service';
import { EtiquetteService } from '../../../../core/services/etiquette.service';
import { StatutService } from '../../../../core/services/statut.service';
import { AuthService } from '../../../../core/services/auth.service';
import { Ticket, Priorite } from '../../../../core/models/ticket.model';
import { Etiquette } from '../../../../core/services/etiquette.service';
import { Statut } from '../../../../core/services/statut.service';

@Component({
  selector: 'app-ticket-form',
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
    MatChipsModule,

    MatProgressSpinnerModule,
    MatTooltipModule,
    MatDividerModule,
    QuillEditorDirective, // Utilisation de notre directive personnalisée pour l'éditeur
  ],
  templateUrl: './ticket-form.component.html',
  styleUrls: ['./ticket-form.component.scss']
})
export class TicketFormComponent implements OnInit, OnDestroy {
  private fb = inject(FormBuilder);
  private ticketService = inject(TicketService);
  private loadingService = inject(LoadingService);
  private etiquetteService = inject(EtiquetteService);
  private statutService = inject(StatutService);
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  // Signaux
  ticket = signal<Ticket | null>(null);
  isEditing = signal<boolean>(false);
  loading = signal<boolean>(false);
  error = signal<string | null>(null);
  statuts = signal<Statut[]>([]);
  priorites = signal<Priorite[]>([]);
  etiquettes = signal<Etiquette[]>([]);
  agents = signal<any[]>([]);            // Tous les agents disponibles
  agentsFiltered = signal<any[]>([]);    // Agents filtrés par département
  clients = signal<any[]>([]);
  departements = signal<any[]>([]);
  selectedEtiquettes = signal<number[]>([]);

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
    this.loadFormData();
    
    // Vérifier si nous sommes en mode édition
    const ticketId = this.route.snapshot.params['id'];
    if (ticketId) {
      this.isEditing.set(true);
      this.loadTicket(+ticketId);
    }
  }

  initForm(): void {
    this.ticketForm = this.fb.group({
      sujet: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(100)]],
      corps: ['', [Validators.required, Validators.minLength(10)]],
      statutId: [1, Validators.required], // Par défaut "Nouveau"
      prioriteId: [2, Validators.required], // Par défaut "Moyenne"
      departementId: [1, Validators.required], // Service
      agentId: [null, Validators.required] // Agent assigné
      // etiquettes sera géré séparément
    });
    
    // Écoute des changements de département pour filtrer les agents disponibles
    this.ticketForm.get('departementId')?.valueChanges.subscribe(departementId => {
      this.filterAgentsByDepartment(departementId);
    });
  }

  loadFormData(): void {
    this.loading.set(true);
    this.error.set(null);

    // Chargement des statuts en utilisant le nouveau service partagé
    this.statutService.statuts$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data: Statut[]) => {
          this.statuts.set(data);
        },
        error: (err: Error) => {
          this.handleError('Impossible de charger les statuts');
        }
      });
    
    // Déclencher le chargement des statuts
    this.statutService.loadStatuts();

    // Charger les priorités
    this.ticketService.getPriorites().subscribe({
      next: (data: Priorite[]) => this.priorites.set(data),
      error: (err: Error) => this.handleError('Impossible de charger les priorités')
    });

    // Charger les étiquettes en utilisant le nouveau service partagé
    this.etiquetteService.etiquettes$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.etiquettes.set(data);
        },
        error: (err: Error) => this.handleError('Impossible de charger les étiquettes')
      });
    
    // Déclencher le chargement des étiquettes
    this.etiquetteService.loadEtiquettes();
  
    // S'abonner aux agents pour les mises à jour en temps réel
    this.ticketService.agents$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          console.log('Mise à jour des agents dans TicketFormComponent:', data);
          this.agents.set(data);
          // Initialiser également les agents filtrés avec tous les agents
          // ou appliquer le filtre actuel si un département est sélectionné
          const departementId = this.ticketForm.get('departementId')?.value;
          if (departementId) {
            this.filterAgentsByDepartment(departementId);
          } else {
            this.agentsFiltered.set(data);
          }
        },
        error: (err: Error) => this.handleError('Impossible de charger les agents')
      });
      
    // Déclencher le chargement initial des agents
    this.ticketService.getAgents();  // Cela va charger les données et les envoyer dans le BehaviorSubject

    // Charger les clients
    this.ticketService.getClients().subscribe({
      next: (data) => {
        this.clients.set(data);
      },
      error: (err: Error) => this.handleError('Impossible de charger les clients')
    });

    // S'abonner aux départements pour les mises à jour en temps réel
    this.ticketService.departements$
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          console.log('Mise à jour des départements dans TicketFormComponent:', data);
          this.departements.set(data);
          this.loading.set(false); // Terminé le chargement après le dernier appel API
        },
        error: (err: Error) => this.handleError('Impossible de charger les départements')
      });
      
    // Déclencher le chargement initial des départements
    this.ticketService.getDepartements();  // Cela va charger les données et les envoyer dans le BehaviorSubject
  }

  loadTicket(id: number): void {
    this.loading.set(true);
    this.error.set(null);

    this.ticketService.getTicketById(id).subscribe({
      next: (data: Ticket) => {
        this.ticket.set(data);
        this.patchForm(data);
        this.loading.set(false);
      },
      error: (err: Error) => {
        this.handleError('Impossible de charger le ticket');
        
        // Déterminer si nous sommes dans un contexte admin ou agent en examinant l'URL courante
        const currentUrl = this.router.url;
        if (currentUrl.includes('/agent/')) {
          this.router.navigate(['/agent/tickets']);
        } else {
          this.router.navigate(['/admin/tickets']);
        }
      }
    });
  }

  patchForm(ticket: Ticket): void {
    this.ticketForm.patchValue({
      sujet: ticket.titre,
      corps: ticket.description,
      statutId: ticket.statutId,
      prioriteId: ticket.prioriteId,
      departementId: ticket.departementId,
      agentId: ticket.agentId || null
    });

    this.selectedEtiquettes.set([...ticket.etiquettes]);
  }

  toggleEtiquette(etiquetteId: number): void {
    const current = this.selectedEtiquettes();
    if (current.includes(etiquetteId)) {
      // Retirer l'étiquette
      this.selectedEtiquettes.set(current.filter(id => id !== etiquetteId));
    } else {
      // Ajouter l'étiquette
      this.selectedEtiquettes.set([...current, etiquetteId]);
    }
  }

  isEtiquetteSelected(etiquetteId: number): boolean {
    return this.selectedEtiquettes().includes(etiquetteId);
  }

  onSubmit(): void {
    if (this.ticketForm.invalid) {
      // Marquer tous les contrôles comme touchés pour afficher les erreurs
      Object.keys(this.ticketForm.controls).forEach(key => {
        const control = this.ticketForm.get(key);
        control?.markAsTouched();
      });
      return;
    }
    
    // Afficher le chargement
    this.loading.set(true);
    
    const formData = this.ticketForm.value;
    const isClient = this.isClientContext();
    
    // Préparer les données à envoyer
    // Adapter les noms des champs pour correspondre au modèle Ticket
    const ticketData: Partial<Ticket> = {
      titre: formData.sujet,
      description: formData.corps, // Corps est mappé à description dans le modèle
      // Si contexte client et création de ticket, assigner des valeurs par défaut
      // pour les champs masqués (ou garder les valeurs existantes en mode édition)
      statutId: isClient && !this.isEditing() ? 1 : formData.statutId, // Par défaut: statut "Nouveau"
      prioriteId: isClient && !this.isEditing() ? 2 : formData.prioriteId, // Par défaut: priorité "Moyenne"
      departementId: formData.departementId,
      // En contexte client, utiliser l'ID du client connecté, sinon undefined pour admin
      clientId: isClient ? this.authService.currentUser()?.id : undefined,
      agentId: formData.agentId,
      // Propriété calculée en dehors du modèle
      etiquettes: this.selectedEtiquettes()
    };

    if (this.isEditing()) {
      // Mode édition
      const updatedTicket = {
        ...this.ticket(),
        ...ticketData
      } as Ticket;

      this.ticketService.updateTicket(updatedTicket.id, updatedTicket).subscribe({
        next: (data: Ticket) => this.handleSuccess('Ticket mis à jour avec succès', data.id),
        error: (err: Error) => this.handleError('Erreur lors de la mise à jour du ticket')
      });
    } else {
      // Mode création
      this.ticketService.createTicket(ticketData as Ticket).subscribe({
        next: (data: Ticket) => this.handleSuccess('Ticket créé avec succès', data.id),
        error: (err: Error) => this.handleError('Erreur lors de la création du ticket')
      });
    }
  }

  handleSuccess(message: string, ticketId?: number): void {
    this.loading.set(false);
    // Force l'auto-fermeture avec une durée courte
    this.notificationService.success(message, { autoClose: true, duration: 3000 });
    
    // Détermine le préfixe de route en fonction du contexte de navigation
    const url = this.router.url;
    const isClientContext = url.includes('/client/');
    const routePrefix = isClientContext ? '/client' : '/admin';
    
    // Suite logique après création/modification d'un ticket
    if (ticketId) {
      // Rediriger vers la page de détails du ticket avec le bon préfixe
      this.router.navigate([`${routePrefix}/tickets`, ticketId], {
        queryParams: { created: true }
      });
    } else {
      // Fallback vers la liste des tickets avec refresh
      this.router.navigate([`${routePrefix}/tickets`], { 
        queryParams: { refresh: new Date().getTime() } 
      });
    }
  }

  /**
   * Filtre les agents disponibles en fonction du département sélectionné
   * @param departementId L'ID du département sélectionné
   */
  filterAgentsByDepartment(departementId: number | null): void {
    console.log('Filtrage des agents par département:', departementId);
    console.log('Liste complète des agents:', this.agents());
    
    if (!departementId) {
      // Si aucun département n'est sélectionné, afficher tous les agents
      console.log('Aucun département sélectionné, affichage de tous les agents');
      this.agentsFiltered.set(this.agents());
      return;
    }
    
    // Filtrer les agents qui appartiennent au département sélectionné
    const filteredAgents = this.agents().filter(agent => {
      console.log('Vérification de l\'agent:', agent);
      return agent.departementId === departementId;
    });
    
    console.log('Agents filtrés pour le département ' + departementId + ':', filteredAgents);
    
    this.agentsFiltered.set(filteredAgents);
    
    // Réinitialiser l'agent sélectionné si l'agent actuel n'appartient pas au département
    const currentAgentId = this.ticketForm.get('agentId')?.value;
    if (currentAgentId) {
      const agentBelongsToDepartment = filteredAgents.some(agent => agent.id === currentAgentId);
      if (!agentBelongsToDepartment) {
        console.log('L\'agent sélectionné n\'appartient pas au département, réinitialisation');
        this.ticketForm.patchValue({ agentId: null });
      }
    }
  }

  handleError(message: string): void {
    this.error.set(message);
    this.loading.set(false);
    this.notificationService.error(message);
  }

  /**
   * Détermine si le composant est utilisé dans un contexte client
   * @returns true si le composant est dans le contexte client, false sinon
   */
  isClientContext(): boolean {
    const url = this.router.url;
    return url.includes('/client/');
  }

  // Getters pour les validations du formulaire
  get sujetControl() { 
    return this.ticketForm.get('sujet'); 
  }

  get corpsControl() { 
    return this.ticketForm.get('corps'); 
  }

  get statutIdControl() { 
    return this.ticketForm.get('statutId'); 
  }
  get prioriteIdControl() { return this.ticketForm.get('prioriteId'); }
  get departementIdControl() { return this.ticketForm.get('departementId'); }
  get agentIdControl() { return this.ticketForm.get('agentId'); }
  
  ngOnDestroy(): void {
    // Émettre une valeur pour se désabonner de tous les observables
    this.destroy$.next();
    this.destroy$.complete();
  }
}
