import { Injectable, signal, computed, OnDestroy, inject } from '@angular/core';
import { Observable, of, throwError, map, BehaviorSubject, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { toSignal } from '@angular/core/rxjs-interop';
import { delay, tap } from 'rxjs/operators';
import { RealTimeService } from './real-time.service';
import { Ticket, Statut, Etiquette, Commentaire } from '../models/ticket.model';
import { UserService } from './user.service';
import { User } from '../models/user.model';
import { DepartementService, Departement } from './departement.service';
import { StatutService } from './statut.service';
import { PrioriteService } from './priorite.service';
import { Priorite as AdminPriorite } from '../models/priorite.model';

// Définition de l'interface Priorite utilisée par ce service (compatible avec ticket.model)
interface Priorite {
  id: number;
  nom: string;
  description?: string;
  couleur: string;
  niveau: number;
  icone: string;
}

@Injectable({
  providedIn: 'root'
})
export class TicketService implements OnDestroy {
  // Subject pour la gestion des souscriptions
  private destroy$ = new Subject<void>();
  
  // Injection des services
  private statutService = inject(StatutService);
  private prioriteService = inject(PrioriteService);
  private realTimeService = inject(RealTimeService);
  // BehaviorSubjects pour une gestion réactive des données
  private statutsSubject = new BehaviorSubject<Statut[]>([
    { id: 1, nom: 'Ouvert', description: 'Ticket nouvellement créé', couleur: '#17a2b8', ordre: 1, final: false },
    { id: 2, nom: 'En attente', description: 'Ticket en attente de traitement', couleur: '#ffc107', ordre: 2, final: false },
    { id: 3, nom: 'En cours', description: 'Ticket en cours de traitement', couleur: '#fd7e14', ordre: 3, final: false },
    { id: 4, nom: 'Résolu', description: 'Ticket résolu', couleur: '#28a745', ordre: 4, final: true },
    { id: 5, nom: 'Fermé', description: 'Ticket fermé', couleur: '#6c757d', ordre: 5, final: true }
  ]);
  
  // BehaviorSubject pour les priorités (sera synchronisé avec PrioriteService)
  private prioritesSubject = new BehaviorSubject<Priorite[]>([]);
  
  // BehaviorSubject pour les agents
  private agentsSubject = new BehaviorSubject<any[]>([]);
  
  // BehaviorSubject pour les départements
  private departementsSubject = new BehaviorSubject<any[]>([]);
  
  // Observables exposés publiquement
  readonly statuts$ = this.statutsSubject.asObservable();
  readonly priorites$ = this.prioritesSubject.asObservable();
  readonly agents$ = this.agentsSubject.asObservable();
  readonly departements$ = this.departementsSubject.asObservable();
  
  // Signaux réactifs pour une meilleure intégration avec les composants qui utilisent des signaux
  readonly statuts = toSignal(this.statuts$, { initialValue: [] as Statut[] });
  readonly priorites = toSignal(this.priorites$, { initialValue: [] as Priorite[] });
  

  
  ngOnDestroy(): void {
    // Nettoyage des souscriptions à la destruction du service
    this.destroy$.next();
    this.destroy$.complete();
  }
  
  // Accès aux données internes
  private get _statuts(): Statut[] { return this.statutsSubject.value; }
  private get _priorites(): Priorite[] { return this.prioritesSubject.value; }

  // Données fictives pour les étiquettes
  private etiquettes: Etiquette[] = [
    { id: 1, nom: 'Bug', description: 'Problème technique', couleur: '#dc3545' },
    { id: 2, nom: 'Amélioration', description: 'Suggestion d\'amélioration', couleur: '#28a745' },
    { id: 3, nom: 'Question', description: 'Demande d\'information', couleur: '#17a2b8' },
    { id: 4, nom: 'Documentation', description: 'Problème de documentation', couleur: '#6610f2' },
    { id: 5, nom: 'Fibre optique', description: 'Lié à la fibre optique', couleur: '#fd7e14' },
    { id: 6, nom: 'Réseau', description: 'Problème réseau', couleur: '#20c997' }
  ];

  // Données fictives pour les agents
  private agents = [
    { id: 1, nom: 'Dupont Jean', email: 'jean.dupont@spoc.fr', departementId: 1, role: 'Technicien' },
    { id: 2, nom: 'Martin Sophie', email: 'sophie.martin@spoc.fr', departementId: 1, role: 'Technicien Senior' },
    { id: 3, nom: 'Martin', email: 'martin@spoc.fr', departementId: 1, role: 'Technicien Senior' },
    { id: 4, nom: 'Petit Julie', email: 'julie.petit@spoc.fr', departementId: 2, role: 'Chargé de clientèle' },
    { id: 5, nom: 'Dubois Marc', email: 'marc.dubois@spoc.fr', departementId: 3, role: 'Agent de facturation' },
    { id: 6, nom: 'Leroy Emma', email: 'emma.leroy@spoc.fr', departementId: 3, role: 'Comptable' }
  ];
  
  // Données fictives pour les clients
  private clients = [
    { id: 1, nom: 'Entreprise ABC', email: 'contact@abc.fr', telephone: '01 23 45 67 89', type: 'Entreprise' },
    { id: 2, nom: 'Société XYZ', email: 'info@xyz.fr', telephone: '01 98 76 54 32', type: 'Entreprise' },
    { id: 3, nom: 'Dupont Marie', email: 'marie.dupont@email.com', telephone: '06 12 34 56 78', type: 'Particulier' },
    { id: 4, nom: 'Martin Jacques', email: 'jacques.martin@email.com', telephone: '06 98 76 54 32', type: 'Particulier' }
  ];
  
  // Données fictives pour les départements
  private departements = [
    { id: 1, nom: 'Technique', description: 'Support technique et maintenance' },
    { id: 2, nom: 'Commercial / Marketing (Cabinet)', description: 'Relations commerciales et marketing' },
    { id: 3, nom: 'Administratif & Financier (Cabinet)', description: 'Gestion administrative et financière' }
  ];

  // Données fictives pour les tickets
  private tickets: Ticket[] = [
    {
      id: 1,
      titre: 'Problème de connexion fibre optique',
      description: 'Le client signale une perte de connexion intermittente depuis hier soir.',
      dateCreation: new Date('2025-06-25T10:30:00'),
      statutId: 1,
      prioriteId: 3,
      departementId: 1,
      clientId: 2,
      agentId: 4, // Agent "Agent Intervention" assigné au ticket
      etiquettes: [1, 5]
    },
    {
      id: 2,
      titre: 'Installation nouvelle ligne fibre',
      description: 'Demande d\'installation d\'une nouvelle ligne fibre pour un client professionnel.',
      dateCreation: new Date('2025-06-27T14:15:00'),
      statutId: 2,
      prioriteId: 2,
      departementId: 2,
      clientId: 3,
      agentId: 4, // Agent "Agent Intervention" assigné au ticket
      etiquettes: [5, 6]
    },
    {
      id: 3,
      titre: 'Débit internet faible',
      description: 'Le client se plaint d\'un débit internet plus faible que prévu dans son contrat.',
      dateCreation: new Date('2025-06-28T09:45:00'),
      statutId: 3, // Résolu
      prioriteId: 2,
      departementId: 1,
      clientId: 2,
      agentId: 4, // Agent "Agent Intervention" assigné au ticket
      etiquettes: [1, 5, 6]
    },
    {
      id: 4,
      titre: 'Demande d\'information sur offres fibre',
      description: 'Le client souhaite des informations sur les différentes offres fibre disponibles.',
      dateCreation: new Date('2025-06-30T11:20:00'),
      statutId: 1,
      prioriteId: 1,
      departementId: 3,
      clientId: 5,
      agentId: undefined, // Non assigné
      etiquettes: [3]
    },
    {
      id: 5,
      titre: 'Box défectueuse',
      description: 'Le client signale que sa box ne s\'allume plus depuis ce matin.',
      dateCreation: new Date('2025-07-01T08:10:00'),
      statutId: 1, // Ouvert - statut logique pour un ticket non assigné
      prioriteId: 3,
      departementId: 1,
      clientId: 6,
      agentId: undefined, // Non assigné
      etiquettes: [1, 5]
    },
    {
      id: 6,
      titre: 'Configuration email professionnel',
      description: 'Aide à la configuration d\'un compte email professionnel.',
      dateCreation: new Date('2025-07-02T16:30:00'),
      statutId: 3, // Résolu
      prioriteId: 1,
      departementId: 2,
      clientId: 1,
      agentId: 4, // Agent "Agent Intervention" assigné au ticket
      etiquettes: [2]
    },
    {
      id: 7,
      titre: 'Problème de réception TV',
      description: 'Le client ne reçoit plus certaines chaînes depuis hier.',
      dateCreation: new Date('2025-07-03T14:20:00'),
      statutId: 3, // Résolu
      prioriteId: 2,
      departementId: 1,
      clientId: 7,
      agentId: 4, // Agent "Agent Intervention" assigné au ticket
      etiquettes: [1, 4]
    }
  ];

  constructor(
    private userService: UserService,
    private departementService: DepartementService
  ) {
    // S'abonner aux événements de tickets en temps réel
    this.realTimeService.ticketEvents$
      .pipe(takeUntil(this.destroy$))
      .subscribe(event => {
        if (!event) return;
        
        console.log('TicketService: �%vénement ticket reçu', event);
        
        // Traiter les événements de tickets
        switch(event.action) {
          case 'create':
            // Ajouter le nouveau ticket
            this.handleRemoteTicketCreate(event.data);
            break;
          case 'update':
            // Mettre à jour le ticket existant
            this.handleRemoteTicketUpdate(event.data);
            break;
          case 'delete':
            // Supprimer le ticket
            this.handleRemoteTicketDelete(event.data.id);
            break;
        }
      });
    // S'abonner aux changements des priorités dans le PrioriteService
    this.prioriteService.priorites$
      .pipe(
        takeUntil(this.destroy$),
        map((priorites: AdminPriorite[]) => {
          // Convertir les priorités du format AdminPriorite vers le format Priorite
          return priorites.map(p => ({
            id: p.id || 0, // Si l'ID est undefined, utiliser 0 (ne devrait pas arriver en pratique)
            nom: p.nom,
            niveau: p.niveau,
            couleur: p.couleur,
            icone: p.icone,
            description: p.description
          } as Priorite));
        })
      )
      .subscribe(priorites => {
        console.log('TicketService: Synchronisation des priorités depuis PrioriteService', priorites);
        this.prioritesSubject.next(priorites);
      });

    // S'abonner aux changements de statuts du StatutService
    this.statutService.statuts$
      .pipe(takeUntil(this.destroy$))
      .subscribe(statuts => {
        if (statuts && statuts.length > 0) {
          console.log('TicketService: Mise à jour des statuts depuis StatutService', statuts);
          // Mettre à jour le BehaviorSubject local avec les statuts du StatutService
          this.statutsSubject.next(statuts);
        }
      });
      
    // S'abonner aux changements des départements dans le DepartementService
    this.departementService.departementUpdated$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        console.log('TicketService: Départements mis à jour, rechargement');
        // Actualiser les départements dans notre service
        this.loadDepartements();
        // Actualiser aussi les agents car leurs départements peuvent avoir changé
        this.loadAgents();
      });
    
    // S'abonner aux changements des utilisateurs dans le UserService
    this.userService.userUpdated$
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        console.log('TicketService: Utilisateurs mis à jour, rechargement des agents');
        // Actualiser les agents car de nouveaux agents peuvent avoir été ajoutés
        this.loadAgents();
      });
      
    // Initialisation des BehaviorSubjects au démarrage
    this.loadAgents();
    this.loadDepartements();
  }

  /**
   * Enrichit les tickets avec des informations supplémentaires
   * @param tickets Les tickets à enrichir
   * @returns Les tickets enrichis
   */
  private enrichTickets(tickets: Ticket[]): Ticket[] {
    return tickets.map(ticket => ({
      ...ticket,
      // Vous pouvez ajouter des propriétés supplémentaires ici si nécessaire
    }));
  }

  /**
   * Gère la création d'un nouveau ticket reçu via le service temps réel
   * @param ticket Le ticket à ajouter
   */
  private handleRemoteTicketCreate(ticket: Ticket): void {
    // Vérifier que le ticket n'existe pas déjà
    const exists = this.tickets.some(t => t.id === ticket.id);
    if (!exists) {
      this.tickets.push(ticket);
      console.log('TicketService: Nouveau ticket ajouté via temps réel', ticket);
    }
  }
  
  /**
   * Gère la mise à jour d'un ticket reçu via le service temps réel
   * @param ticket Le ticket mis à jour
   */
  private handleRemoteTicketUpdate(ticket: Ticket): void {
    const index = this.tickets.findIndex(t => t.id === ticket.id);
    if (index !== -1) {
      this.tickets[index] = ticket;
      console.log('TicketService: Ticket mis à jour via temps réel', ticket);
    }
  }
  
  /**
   * Gère la suppression d'un ticket reçu via le service temps réel
   * @param ticketId L'identifiant du ticket supprimé
   */
  private handleRemoteTicketDelete(ticketId: number): void {
    const index = this.tickets.findIndex(t => t.id === ticketId);
    if (index !== -1) {
      this.tickets.splice(index, 1);
      console.log('TicketService: Ticket supprimé via temps réel', ticketId);
    }
  }
  
  /**
   * Récupère tous les tickets avec options de filtrage, pagination et tri
   * @param page Page actuelle (0-based)
   * @param pageSize Nombre d'éléments par page
   * @param searchTerm Terme de recherche optionnel
   * @param sortField Champ de tri
   * @param sortDirection Direction du tri ('asc' ou 'desc')
   * @param filters Filtres optionnels (statut, priorité, département, assignation)
   */
  getTickets(
    page = 0, 
    pageSize = 10, 
    searchTerm?: string | null, 
    sortField = 'dateCreation', 
    sortDirection = 'desc',
    filters?: {status?: number; priority?: number; department?: number; assigned?: boolean}
  ): Observable<{tickets: Ticket[], totalItems: number}> {
    // Commencer avec tous les tickets
    let filteredTickets = [...this.tickets];
    
    // Appliquer les filtres si fournis
    if (filters) {
      if (filters.status !== undefined) {
        filteredTickets = filteredTickets.filter(ticket => ticket.statutId === filters.status);
      }
      
      if (filters.priority !== undefined) {
        filteredTickets = filteredTickets.filter(ticket => ticket.prioriteId === filters.priority);
      }
      
      if (filters.department !== undefined) {
        filteredTickets = filteredTickets.filter(ticket => ticket.departementId === filters.department);
      }
      
      if (filters.assigned !== undefined) {
        filteredTickets = filteredTickets.filter(ticket => 
          filters.assigned ? ticket.agentId !== undefined : ticket.agentId === undefined
        );
      }
    }
    
    // Appliquer la recherche si un terme est fourni
    if (searchTerm) {
      const search = searchTerm.toLowerCase();
      filteredTickets = filteredTickets.filter(ticket =>
        ticket.titre.toLowerCase().includes(search) ||
        (ticket.description ? ticket.description.toLowerCase().includes(search) : false) ||
        ticket.id.toString().includes(search)
      );
    }
    
    // Trier les tickets
    const sortedTickets = filteredTickets.sort((a, b) => {
      if (sortField === 'dateCreation') {
        return sortDirection === 'asc' ? a.dateCreation.getTime() - b.dateCreation.getTime() : b.dateCreation.getTime() - a.dateCreation.getTime();
      } else {
        // Vous pouvez ajouter d'autres champs de tri ici si nécessaire
        return 0;
      }
    });
    
    // Paginer les tickets
    const paginatedTickets = sortedTickets.slice(page * pageSize, (page + 1) * pageSize);
    
    // Enrichir les tickets
    const enrichedTickets = this.enrichTickets(paginatedTickets);
    
    // Retourner les tickets enrichis et le nombre total d'éléments
    return of({ tickets: enrichedTickets, totalItems: filteredTickets.length }).pipe(delay(800)); // Simule le délai réseau
  }

  /**
   * Récupère un ticket par son ID
   */
  getTicketById(id: number): Observable<Ticket> {
    const ticket = this.tickets.find(t => t.id === id);
    
    if (ticket) {
      return of(ticket).pipe(delay(500)); // Simule le délai réseau
    } else {
      return throwError(() => new Error('Ticket non trouvé'));
    }
  }

  /**
   * Crée un nouveau ticket
   */
  createTicket(ticket: Omit<Ticket, 'id' | 'dateCreation'>): Observable<Ticket> {
    const newTicket: Ticket = {
      ...ticket,
      id: this.generateNewId(),
      dateCreation: new Date()
    };
    
    this.tickets.push(newTicket);
    
    // �%mettre l'événement de création en temps réel
    this.realTimeService.emitTicketEvent(newTicket.id, 'create', newTicket);
    
    return of(newTicket).pipe(delay(800)); // Simuler latence réseau
  }

  /**
   * Récupère le nom d'un client par son ID
   */
  getClientName(id: number): string {
    const client = this.clients.find(c => c.id === id);
    return client ? client.nom : `Client #${id}`;
  }

  /**
   * Récupère le nom d'un département par son ID
   * Utilise les données du DepartementService pour garantir la cohérence
   */
  getDepartementName(id: number): string {
    // Récupérer les départements depuis le subject pour avoir les données à jour
    const departements = this.departementsSubject.getValue();
    const departement = departements.find(d => d.id === id);
    return departement ? departement.nom : `Département #${id}`;
  }

  /**
   * Récupère le nom d'un agent par son ID
   */
  getAgentName(id: number): string {
    const agent = this.agents.find(a => a.id === id);
    return agent ? agent.nom : `Agent #${id}`;
  }

  /**
   * Met à jour un ticket existant
   */
  updateTicket(id: number, ticket: Partial<Ticket>): Observable<Ticket> {
    const index = this.tickets.findIndex(t => t.id === id);
    
    if (index !== -1) {
      const updatedTicket = {
        ...this.tickets[index],
        ...ticket,
        dateModification: new Date()
      };
      
      this.tickets[index] = updatedTicket;
      
      // �%mettre l'événement de mise à jour en temps réel
      this.realTimeService.emitTicketEvent(id, 'update', updatedTicket);
      
      return of(updatedTicket).pipe(delay(800)); // Simuler latence réseau
    } else {
      return throwError(() => new Error('Ticket non trouvé'));
    }
  }

  /**
   * Supprime un ticket
   */
  deleteTicket(id: number): Observable<void> {
    const index = this.tickets.findIndex(t => t.id === id);
    
    if (index !== -1) {
      const ticketToDelete = this.tickets[index];
      this.tickets.splice(index, 1);
      
      // �%mettre l'événement de suppression en temps réel
      this.realTimeService.emitTicketEvent(id, 'delete', { id });
      
      return of(void 0).pipe(delay(800)); // Simuler latence réseau
    } else {
      return throwError(() => new Error('Ticket non trouvé'));
    }
  }

  /**
   * Récupère tous les statuts
   */
  getStatuts(): Observable<Statut[]> {
    // Utilise le BehaviorSubject au lieu des données en dur
    return this.statuts$.pipe(delay(500)); // Simule le délai réseau
  }

  /**
   * Récupère toutes les priorités
   */
  getPriorites(): Observable<Priorite[]> {
    // Utilise le BehaviorSubject au lieu des données en dur
    return this.priorites$.pipe(delay(500)); // Simule le délai réseau
  }
  
  /**
   * Ajoute une nouvelle priorité
   */
  addPriorite(priorite: Priorite): Observable<Priorite> {
    // Récupérer la liste actuelle des priorités
    const currentPriorites = this._priorites;
    
    // Vérifier si l'ID existe déjà
    if (currentPriorites.find(p => p.id === priorite.id)) {
      return throwError(() => new Error('Une priorité avec cet ID existe déjà'));
    }
    
    // Ajouter la nouvelle priorité
    const updatedPriorites = [...currentPriorites, {...priorite}];
    
    // Trier les priorités par niveau
    const sortedPriorites = updatedPriorites.sort((a, b) => b.niveau - a.niveau);
    
    // Mettre à jour le BehaviorSubject
    this.prioritesSubject.next(sortedPriorites);
    
    // Force un cycle de détection de changements pour s'assurer que tous les composants sont notifiés
    setTimeout(() => {
      this.prioritesSubject.next([...sortedPriorites]);
    }, 0);
    
    return of(priorite).pipe(
      delay(500), // Simule le délai réseau
      tap(() => console.log(`Priorité ${priorite.nom} ajoutée avec succès`))
    );
  }
  
  // Les méthodes assignTicketToAgent et getTicketsByAgent sont maintenant implémentées plus bas dans le fichier
  // avec des versions plus complètes incluant l'enrichissement des données
  
  /**
   * Met à jour une priorité existante
   */
  updatePriorite(priorite: Priorite): Observable<Priorite> {
    // Récupérer la liste actuelle des priorités
    const currentPriorites = this._priorites;
    const index = currentPriorites.findIndex(p => p.id === priorite.id);
    
    if (index === -1) {
      return throwError(() => new Error('Priorité non trouvée'));
    }
    
    // Créer une nouvelle liste avec la priorité mise à jour
    const updatedPriorites = currentPriorites.map(p => 
      p.id === priorite.id ? {...priorite} : p
    );
    
    // Trier les priorités par niveau
    const sortedPriorites = updatedPriorites.sort((a, b) => b.niveau - a.niveau);
    
    // Mettre à jour le BehaviorSubject
    this.prioritesSubject.next(sortedPriorites);
    
    // Force un cycle de détection de changements pour s'assurer que tous les composants sont notifiés
    setTimeout(() => {
      this.prioritesSubject.next([...sortedPriorites]);
    }, 0);
    
    return of(priorite).pipe(
      delay(500), // Simule le délai réseau
      tap(() => console.log(`Priorité ${priorite.nom} mise à jour avec succès`))
    );
  }
  
  /**
   * Supprime une priorité
   */
  deletePriorite(id: number): Observable<void> {
    // Récupérer la liste actuelle des priorités
    const currentPriorites = this._priorites;
    const index = currentPriorites.findIndex(p => p.id === id);
    
    if (index === -1) {
      return throwError(() => new Error('Priorité non trouvée'));
    }
    
    const prioriteToDelete = currentPriorites[index];
    
    // Créer une nouvelle liste sans la priorité supprimée
    const updatedPriorites = currentPriorites.filter(p => p.id !== id);
    
    // Mettre à jour le BehaviorSubject
    this.prioritesSubject.next(updatedPriorites);
    
    // Force un cycle de détection de changements pour s'assurer que tous les composants sont notifiés
    setTimeout(() => {
      this.prioritesSubject.next([...updatedPriorites]);
    }, 0);
    
    return of(void 0).pipe(
      delay(500), // Simule le délai réseau
      tap(() => console.log(`Priorité ${prioriteToDelete?.nom || '#' + id} supprimée avec succès`))
    );
  }

  /**
   * Récupère toutes les étiquettes
   */
  getEtiquettes(): Observable<Etiquette[]> {
    return of(this.etiquettes).pipe(delay(500)); // Simule le délai réseau
  }

  /**
   * Récupère uniquement les utilisateurs ayant un rôle d'agent pour l'assignation
   */
  getAgents(): Observable<any[]> {
    // Actualiser les données puis retourner l'observable
    this.loadAgents();
    return this.agents$;
  }
  
  // Charge les agents depuis les données et les envoie dans le BehaviorSubject
  loadAgents(): void {
    // Au lieu d'utiliser directement les données fictives, nous utilisons le DepartementService
    // pour obtenir les agents avec leurs départements
    
    // Récupérer les départements depuis DepartementService pour obtenir les agents associés
    this.departementService.getDepartements().pipe(
      delay(300),
      map(departements => {
        // Extraire tous les agents de tous les départements et ajouter l'ID du département
        const allAgents: any[] = [];
        departements.forEach(departement => {
          if (departement.agents && departement.agents.length > 0) {
            // Ajouter le departementId à chaque agent
            const agentsWithDept = departement.agents.map(agent => ({
              ...agent,
              departementId: departement.id,
              departementNom: departement.nom
            }));
            allAgents.push(...agentsWithDept);
          }
        });
        console.log('Tous les agents récupérés des départements:', allAgents);
        return allAgents;
      })
    ).subscribe(agents => {
      console.log('Mise à jour des agents dans TicketService avec departementId:', agents);
      this.agentsSubject.next(agents);
    });
  }

  /**
   * Récupère tous les clients
   */
  getClients(): Observable<any[]> {
    return of(this.clients).pipe(delay(500)); // Simule le délai réseau
  }

  /**
   * Récupère tous les départements (depuis DepartementService)
   */
  getDepartements(): Observable<any[]> {
    // Actualiser les données puis retourner l'observable
    this.loadDepartements();
    return this.departements$;
  }
  
  // Charge les départements depuis le DepartementService et les envoie dans le BehaviorSubject
  loadDepartements(): void {
    // Utiliser les départements du DepartementService
    this.departementService.getDepartements().pipe(
      map((departements: Departement[]) => {
        // Simplifier la structure pour l'interface d'assignation si nécessaire
        return departements.map(dept => ({
          id: dept.id,
          nom: dept.nom,
          description: dept.description
        }));
      }),
      delay(300) // Garder un léger délai pour la simulation
    ).subscribe(departements => {
      this.departementsSubject.next(departements);
    });
  }

  /**
   * Génère un nouvel ID unique pour un ticket
   */
  private generateNewId(): number {
    const maxId = this.tickets.reduce(
      (max, ticket) => (ticket.id > max ? ticket.id : max),
      0
    );
    
    return maxId + 1;
  }

  /**
   * Retourne les statistiques des tickets pour un agent spécifique
   * @param agentId ID de l'agent pour filtrer les statistiques
   */
  /**
   * Retourne les statistiques des tickets pour un client spécifique
   * @param clientId ID du client pour filtrer les statistiques
   */
  getClientTicketsStats(clientId: number): Observable<{ open: number; pending: number; resolved: number; total: number }> {
    // Filtrer les tickets du client spécifié
    const clientTickets = this.tickets.filter(t => t.clientId === clientId);
    
    const stats = {
      open: clientTickets.filter(t => t.statutId === 1).length,
      pending: clientTickets.filter(t => t.statutId === 2).length,
      resolved: clientTickets.filter(t => [4, 5].includes(t.statutId || 0)).length,
      total: clientTickets.length
    };
    
    return of(stats).pipe(delay(800)); // Simule le délai réseau
  }
  
  /**
   * Récupère les tickets récents d'un client spécifique (limité à 5 tickets)
   * @param clientId ID du client
   */
  getClientRecentTickets(clientId: number): Observable<Ticket[]> {
    // Filtrer les tickets du client spécifié
    const clientTickets = this.tickets
      .filter(t => t.clientId === clientId)
      .sort((a, b) => new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime())
      .slice(0, 5); // Limiter à 5 tickets récents
    
    // Ajouter des données enrichies pour le composant
    const enrichedTickets = clientTickets.map(ticket => {
      const statut = this.statutsSubject.getValue().find(s => s.id === ticket.statutId);
      const priorite = this.prioritesSubject.getValue().find(p => p.id === ticket.prioriteId);
      const agent = ticket.agentId ? { id: ticket.agentId, nom: `Agent ${ticket.agentId}` } : undefined;
      
      return {
        ...ticket,
        statut,
        priorite,
        agentNom: agent?.nom
      };
    });
    
    return of(enrichedTickets).pipe(delay(800)); // Simule le délai réseau
  }
  
  getTicketStats(agentId?: number): Observable<{ assigned: number; pending: number; resolved: number; total: number; unassigned: number }> {
    let stats;
    
    if (agentId) {
      // Pour un agent spécifique : statistiques globales mais avec ses tickets assignés
      stats = {
        assigned: this.tickets.filter(t => t.agentId === agentId).length, // Tickets assignés à CET agent
        unassigned: this.tickets.filter(t => t.agentId === null || t.agentId === undefined).length, // Tous les tickets non assignés
        pending: this.tickets.filter(t => t.statutId === 2).length, // Tous les tickets en attente (statutId 2 = En attente)
        resolved: this.tickets.filter(t => t.statutId === 3).length, // Tous les tickets résolus (statutId 3 = Résolu)
        total: this.tickets.length // Tous les tickets
      };
    } else {
      // Statistiques globales
      stats = {
        assigned: this.tickets.filter(t => t.agentId !== null && t.agentId !== undefined).length,
        unassigned: this.tickets.filter(t => t.agentId === null || t.agentId === undefined).length,
        pending: this.tickets.filter(t => t.statutId === 2).length, // Tous les tickets en attente (statutId 2 = En attente)
        resolved: this.tickets.filter(t => t.statutId === 3).length, // Tous les tickets résolus (statutId 3 = Résolu)
        total: this.tickets.length
      };
    }
    
    return of(stats).pipe(delay(800)); // Simule le délai réseau
  }
  
  /**
   * Récupère les tickets assignés à un agent spécifique, avec pagination et filtres
   * @param agentId ID de l'agent
   * @param page Numéro de page (commence à 0)
   * @param pageSize Nombre d'éléments par page
   * @param searchTerm Terme de recherche optionnel
   * @param statusFilter Filtre de statut optionnel
   * @param priorityFilter Filtre de priorité optionnel
   */
  getTicketsByAgent(agentId: number, page: number = 0, pageSize: number = 10, 
                     searchTerm: string = '', statusFilter: string = '', priorityFilter: string = ''): Observable<{tickets: Ticket[], total: number}> {
    // Filtrer d'abord par agent
    let ticketsFiltered = this.tickets.filter(t => t.agentId === agentId);
    
    // Appliquer le filtre de recherche
    if (searchTerm && searchTerm.trim() !== '') {
      const search = searchTerm.toLowerCase();
      ticketsFiltered = ticketsFiltered.filter(ticket => 
        ticket.titre.toLowerCase().includes(search) || 
        (ticket.clientId && ticket.clientId.toString().includes(search)) ||
        (ticket.id && ticket.id.toString().includes(search))
      );
    }
    
    // Appliquer le filtre de statut
    if (statusFilter && statusFilter !== '') {
      switch(statusFilter) {
        case 'open':
          ticketsFiltered = ticketsFiltered.filter(ticket => ticket.statutId === 1);
          break;
        case 'assigned':
          ticketsFiltered = ticketsFiltered.filter(ticket => ticket.statutId === 2);
          break;
        case 'pending':
          ticketsFiltered = ticketsFiltered.filter(ticket => ticket.statutId === 3);
          break;
        case 'closed':
          ticketsFiltered = ticketsFiltered.filter(ticket => ticket.statutId === 5);
          break;
      }
    }
    
    // Appliquer le filtre de priorité
    if (priorityFilter && priorityFilter !== '') {
      switch(priorityFilter) {
        case 'low':
          ticketsFiltered = ticketsFiltered.filter(ticket => ticket.prioriteId === 1);
          break;
        case 'medium':
          ticketsFiltered = ticketsFiltered.filter(ticket => ticket.prioriteId === 2);
          break;
        case 'high':
          ticketsFiltered = ticketsFiltered.filter(ticket => ticket.prioriteId === 3);
          break;
        case 'critical':
          ticketsFiltered = ticketsFiltered.filter(ticket => ticket.prioriteId === 4);
          break;
      }
    }
    
    const start = page * pageSize;
    const end = start + pageSize;
    const paginatedTickets = ticketsFiltered.slice(start, end);
    
    // Ajouter des données enrichies pour le composant
    const enrichedTickets = paginatedTickets.map(ticket => {
      const statut = this.statutsSubject.getValue().find(s => s.id === ticket.statutId);
      const priorite = this.prioritesSubject.getValue().find(p => p.id === ticket.prioriteId);
      const client = { id: ticket.clientId, nom: `Client ${ticket.clientId}` };
      
      return {
        ...ticket,
        statut,
        priorite,
        clientNom: client.nom
      };
    });
    
    return of({ tickets: enrichedTickets, total: ticketsFiltered.length }).pipe(delay(800));
  }
  
  /**
   * Récupère les tickets non assignés, avec pagination
   * @param page Numéro de page (commence à 0)
   * @param pageSize Nombre d'éléments par page
   */
  getUnassignedTickets(page: number = 0, pageSize: number = 10): Observable<{tickets: Ticket[], total: number}> {
    const ticketsFiltered = this.tickets.filter(t => t.agentId === undefined || t.agentId === null);
    const start = page * pageSize;
    const end = start + pageSize;
    const paginatedTickets = ticketsFiltered.slice(start, end);
    
    // Ajouter des données enrichies pour le composant
    const enrichedTickets = paginatedTickets.map(ticket => {
      const statut = this.statutsSubject.getValue().find(s => s.id === ticket.statutId);
      const priorite = this.prioritesSubject.getValue().find(p => p.id === ticket.prioriteId);
      const client = { id: ticket.clientId, nom: `Client ${ticket.clientId}` };
      
      return {
        ...ticket,
        statut,
        priorite,
        clientNom: client.nom
      };
    });
    
    return of({ tickets: enrichedTickets, total: ticketsFiltered.length }).pipe(delay(800));
  }
  
  /**
   * Assigne un ticket à un agent spécifique
   * @param ticketId ID du ticket à assigner
   * @param agentId ID de l'agent qui recevra le ticket
   */
  assignTicketToAgent(ticketId: number, agentId: number): Observable<Ticket> {
    const ticketIndex = this.tickets.findIndex(t => t.id === ticketId);
    
    if (ticketIndex === -1) {
      return throwError(() => new Error('Ticket non trouvé'));
    }
    
    // Mise à jour du ticket
    this.tickets[ticketIndex] = {
      ...this.tickets[ticketIndex],
      agentId,
      dateModification: new Date()
    };
    
    return of(this.tickets[ticketIndex]).pipe(delay(800));
  }
  
  /**
   * Récupère les tickets d'un département spécifique, avec pagination
   * @param departementId ID du département
   * @param page Numéro de page (commence à 0)
   * @param pageSize Nombre d'éléments par page
   */
  getTicketsByDepartement(departementId: number, page: number = 0, pageSize: number = 10): Observable<{tickets: Ticket[], total: number}> {
    // Obtenir les agents du département
    const agents = this.agentsSubject.getValue().filter(a => a.departementId === departementId);
    const agentIds = agents.map(a => a.id);
    
    // Filtrer les tickets assignés aux agents de ce département
    const ticketsFiltered = this.tickets.filter(t => 
      t.agentId !== undefined && agentIds.includes(t.agentId)
    );
    
    const start = page * pageSize;
    const end = start + pageSize;
    const paginatedTickets = ticketsFiltered
      .sort((a, b) => new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime())
      .slice(start, end);
    
    // Ajouter des données enrichies pour le composant
    const enrichedTickets = paginatedTickets.map(ticket => {
      const statut = this.statutsSubject.getValue().find(s => s.id === ticket.statutId);
      const priorite = this.prioritesSubject.getValue().find(p => p.id === ticket.prioriteId);
      const agent = this.agentsSubject.getValue().find(a => a.id === ticket.agentId);
      const client = { id: ticket.clientId, nom: `Client ${ticket.clientId}` };
      
      return {
        ...ticket,
        statut,
        priorite,
        clientNom: client.nom,
        agentNom: agent ? `${agent.prenom} ${agent.nom}` : 'Non assigné'
      };
    });
    
    return of({ tickets: enrichedTickets, total: ticketsFiltered.length }).pipe(delay(800));
  }
  
  /**
   * Récupère les statistiques des tickets pour un département spécifique
   * @param departementId ID du département
   */
  getDepartementStatistics(departementId: number): Observable<{
    enAttente: number;
    enCours: number;
    resolus: number;
    total: number;
  }> {
    // Obtenir les agents du département
    const agents = this.agentsSubject.getValue().filter(a => a.departementId === departementId);
    const agentIds = agents.map(a => a.id);
    
    // Filtrer les tickets assignés aux agents de ce département
    const departementTickets = this.tickets.filter(t => 
      t.agentId !== undefined && agentIds.includes(t.agentId)
    );
    
    const stats = {
      enAttente: departementTickets.filter(t => t.statutId === 1).length,
      enCours: departementTickets.filter(t => t.statutId === 2).length,
      resolus: departementTickets.filter(t => [3, 4, 5].includes(t.statutId || 0)).length,
      total: departementTickets.length
    };
    
    return of(stats).pipe(delay(800));
  }
  
  /**
   * Récupère la charge de travail des agents (nombre de tickets par agent)
   */
  getAgentWorkloads(): Observable<any[]> {
    const agents = this.agentsSubject.getValue();
    
    // Calculer la charge de travail pour chaque agent
    const workloads = agents.map(agent => {
      const ticketsAssigned = this.tickets.filter(t => t.agentId === agent.id).length;
      const ticketsEnCours = this.tickets.filter(t => t.agentId === agent.id && t.statutId === 2).length;
      const ticketsResolus = this.tickets.filter(t => t.agentId === agent.id && [3, 4, 5].includes(t.statutId || 0)).length;
      
      return {
        ...agent,
        assigned: ticketsAssigned,
        inProgress: ticketsEnCours,
        resolved: ticketsResolus,
        total: ticketsAssigned
      };
    });
    
    return of(workloads).pipe(delay(800));
  }
  
  /**
   * Récupère les tickets récents, avec pagination
   * @param page Numéro de page (commence à 0)
   * @param pageSize Nombre d'éléments par page
   */
  getRecentTickets(page: number = 0, pageSize: number = 10): Observable<{tickets: Ticket[], total: number}> {
    const start = page * pageSize;
    const end = start + pageSize;
    
    // Trier les tickets par date de création (plus récent d'abord)
    const paginatedTickets = [...this.tickets]
      .sort((a, b) => new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime())
      .slice(start, end);
    
    // Ajouter des données enrichies pour le composant
    const enrichedTickets = paginatedTickets.map(ticket => {
      const statut = this.statutsSubject.getValue().find(s => s.id === ticket.statutId);
      const priorite = this.prioritesSubject.getValue().find(p => p.id === ticket.prioriteId);
      const agent = this.agentsSubject.getValue().find(a => a.id === ticket.agentId);
      const client = { id: ticket.clientId, nom: `Client ${ticket.clientId}` };
      
      return {
        ...ticket,
        statut,
        priorite,
        clientNom: client.nom,
        agentNom: agent ? `${agent.prenom} ${agent.nom}` : 'Non assigné'
      };
    });
    
    return of({ tickets: enrichedTickets, total: this.tickets.length }).pipe(delay(800));
  }
  
  /**
   * Récupère tous les statuts de tickets (alias de getStatuts pour compatibilité)
   */
  getAllStatuses(): Observable<Statut[]> {
    return this.getStatuts();
  }
  
  /**
   * Récupère toutes les priorités de tickets (alias de getPriorites pour compatibilité)
   */
  getAllPriorities(): Observable<Priorite[]> {
    return this.getPriorites();
  }
  
  /**
   * Récupère tous les tickets avec pagination, recherche et tri
   * @param page Numéro de page (commence à 0)
   * @param pageSize Nombre d'éléments par page
   * @param searchTerm Terme de recherche optionnel
   */
  
  /**
   * Récupère les tickets d'un client spécifique avec pagination et filtres
   * @param clientId ID du client
   * @param page Page demandée (commence à 0)
   * @param pageSize Nombre d'éléments par page
   * @param searchTerm Terme de recherche (optionnel)
   * @param sortField Champ de tri (optionnel)
   * @param sortDirection Direction de tri (asc/desc) (optionnel)
   */
  getClientTickets(
    clientId: number,
    page: number = 0,
    pageSize: number = 10,
    searchTerm: string = '',
    sortField: string = 'dateCreation',
    sortDirection: string = 'desc'
  ): Observable<{tickets: Ticket[], totalItems: number}> {
    let filteredTickets = [...this.tickets]
      .filter(ticket => ticket.clientId === clientId);
      
    // Filtrer par terme de recherche si fourni
    if (searchTerm.trim()) {
      const search = searchTerm.toLowerCase();
      filteredTickets = filteredTickets.filter(ticket => 
        ticket.titre.toLowerCase().includes(search) ||
        ticket.description.toLowerCase().includes(search)
      );
    }
    
    // Trier les résultats
    filteredTickets.sort((a, b) => {
      let comparison = 0;
      
      // Tri par champ spécifique
      if (sortField === 'dateCreation') {
        comparison = new Date(a.dateCreation).getTime() - new Date(b.dateCreation).getTime();
      } else if (sortField === 'titre') {
        comparison = a.titre.localeCompare(b.titre);
      } else if (sortField === 'statutId') {
        comparison = a.statutId - b.statutId;
      } else if (sortField === 'prioriteId') {
        const aPriority = a.prioriteId ?? 0;
        const bPriority = b.prioriteId ?? 0;
        comparison = aPriority - bPriority;
      }
      
      // Inverser pour tri descendant
      return sortDirection === 'asc' ? comparison : -comparison;
    });
    
    // Calculer pagination
    const startIndex = page * pageSize;
    const paginatedTickets = filteredTickets.slice(startIndex, startIndex + pageSize);
    
    // Enrichir les tickets avec les informations de statut, priorité, etc.
    const enrichedTickets = paginatedTickets.map(ticket => {
      const statut = this.statutsSubject.getValue().find(s => s.id === ticket.statutId);
      const priorite = this.prioritesSubject.getValue().find(p => p.id === ticket.prioriteId);
      const agent = this.agentsSubject.getValue().find(a => a.id === ticket.agentId);
      
      return {
        ...ticket,
        statut,
        priorite,
        agentNom: agent ? `${agent.prenom} ${agent.nom}` : 'Non assigné'
      };
    });
    
    return of({
      tickets: enrichedTickets,
      totalItems: filteredTickets.length
    }).pipe(delay(500)); // Simuler un délai réseau
  }
}
