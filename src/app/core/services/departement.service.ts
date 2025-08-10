import { Injectable, signal } from '@angular/core';
import { Observable, of, map, switchMap, Subject } from 'rxjs';
import { delay, tap } from 'rxjs/operators';
import { UserService } from './user.service';
import { User } from '../models/user.model';

// Interfaces pour les données
export interface Agent {
  id: number;
  nom: string;
  prenom: string;
  email: string;
  role: string;
  actif: boolean;
}

export interface Departement {
  id: number;
  nom: string;
  description: string;
  actif: boolean;
  agents: Agent[];
  tickets?: any[];
}

@Injectable({
  providedIn: 'root'
})
export class DepartementService {
  // Subject pour notifier les changements de départements
  private _departementUpdated = new Subject<void>();
  
  // Observable exposé publiquement pour les mises à jour
  readonly departementUpdated$ = this._departementUpdated.asObservable();
  
  // Signal des agents disponibles (convertis depuis les utilisateurs)
  private _availableAgents = signal<Agent[]>([]);
  private _departements = signal<Departement[]>([
    {
      id: 1,
      nom: 'Service Technique',
      description: 'Assistance technique aux clients',
      actif: true,
      agents: [
        { id: 1, nom: 'Dupont', prenom: 'Jean', email: 'jean.dupont@example.com', role: 'Technicien', actif: true },
        { id: 2, nom: 'Martin', prenom: 'Sophie', email: 'sophie.martin@example.com', role: 'Technicien', actif: true }
      ],
      tickets: [{ id: 1 }, { id: 2 }, { id: 3 }]
    },
    {
      id: 2,
      nom: 'Commercial / Marketing',
      description: 'Gestion des ventes et relations clients',
      actif: true,
      agents: [
        { id: 3, nom: 'Petit', prenom: 'Michel', email: 'michel.petit@example.com', role: 'Commercial', actif: true }
      ],
      tickets: [{ id: 4 }]
    },
    {
      id: 3,
      nom: 'Service Administratif & Finance',
      description: 'Gestion administrative et financière',
      actif: true,
      agents: [],
      tickets: []
    }
  ]);

  constructor(private userService: UserService) {
    // Initialiser les agents disponibles au démarrage du service
    this.loadAvailableAgentsFromUsers();
  }

  // Accesseur public en lecture seule pour les départements
  get departements() {
    return this._departements.asReadonly();
  }
  
  // Accesseur public en lecture seule pour les agents disponibles
  get availableAgents() {
    return this._availableAgents.asReadonly();
  }
  
  /**
   * Charge les utilisateurs depuis UserService et les convertit en agents disponibles
   */
  loadAvailableAgentsFromUsers(): Observable<Agent[]> {
    return this.userService.getUsers().pipe(
      map(users => this.convertUsersToAgents(users)),
      tap(agents => {
        this._availableAgents.set(agents);
        console.log('Agents disponibles chargés depuis les utilisateurs:', agents);
      })
    );
  }
  
  /**
   * Convertit les utilisateurs en agents
   */
  private convertUsersToAgents(users: User[]): Agent[] {
    return users.map(user => ({
      id: user.id,
      nom: user.nom,
      prenom: user.prenom,
      email: user.email,
      role: user.role,
      actif: true // Par défaut, tous les utilisateurs sont considérés comme actifs
    }));
  }

  /**
   * Récupère tous les départements
   */
  getDepartements(): Observable<Departement[]> {
    // Simuler un appel API
    return of(this._departements()).pipe(
      delay(800) // Simuler la latence réseau
    );
  }

  /**
   * Récupère un département par son ID
   */
  getDepartementById(id: number): Observable<Departement | undefined> {
    const departement = this._departements().find(d => d.id === id);
    return of(departement).pipe(delay(300));
  }

  /**
   * Ajoute un nouveau département
   */
  addDepartement(departement: Omit<Departement, 'id'>): Observable<Departement> {
    const newId = Math.max(0, ...this._departements().map(d => d.id)) + 1;
    const newDepartement: Departement = {
      ...departement,
      id: newId,
      agents: departement.agents || [],
      tickets: departement.tickets || []
    };

    return of(newDepartement).pipe(
      delay(500),
      tap(() => {
        const currentDepartements = this._departements();
        this._departements.set([...currentDepartements, newDepartement]);
        console.log('Département ajouté:', newDepartement);
        console.log('Départements mis à jour:', this._departements());
        // Notifier que les départements ont été modifiés
        this._departementUpdated.next();
      })
    );
  }

  /**
   * Met à jour un département existant
   */
  updateDepartement(id: number, updates: Partial<Departement>): Observable<Departement> {
    const departementToUpdate = this._departements().find(d => d.id === id);
    
    if (!departementToUpdate) {
      throw new Error(`Département avec ID ${id} non trouvé`);
    }

    const updatedDepartement: Departement = {
      ...departementToUpdate,
      ...updates
    };

    return of(updatedDepartement).pipe(
      delay(500),
      tap(() => {
        const updatedDepartements = this._departements().map(d => 
          d.id === id ? updatedDepartement : d
        );
        this._departements.set(updatedDepartements);
        console.log('Département mis à jour:', updatedDepartement);
        // Notifier que les départements ont été modifiés
        this._departementUpdated.next();
      })
    );
  }

  /**
   * Supprime un département
   */
  deleteDepartement(id: number): Observable<boolean> {
    return of(true).pipe(
      delay(500),
      tap(() => {
        const filteredDepartements = this._departements().filter(d => d.id !== id);
        this._departements.set(filteredDepartements);
        console.log(`Département avec ID ${id} supprimé`);
        // Notifier que les départements ont été modifiés
        this._departementUpdated.next();
      })
    );
  }

  /**
   * Ajoute un agent à un département
   */
  addAgentToDepartement(departementId: number, agent: Agent): Observable<Agent> {
    const departement = this._departements().find(d => d.id === departementId);
    
    if (!departement) {
      throw new Error(`Département avec ID ${departementId} non trouvé`);
    }

    // Si l'agent n'a pas d'ID, on lui en génère un
    if (!agent.id) {
      const maxAgentId = Math.max(0, ...departement.agents.map(a => a.id));
      agent = { ...agent, id: maxAgentId + 1 };
    }

    return of(agent).pipe(
      delay(500),
      tap(() => {
        const updatedDepartements = this._departements().map(d => {
          if (d.id === departementId) {
            return {
              ...d,
              agents: [...d.agents, agent]
            };
          }
          return d;
        });
        
        this._departements.set(updatedDepartements);
        console.log(`Agent ajouté au département ${departementId}:`, agent);
        // Notifier que les départements ont été modifiés
        this._departementUpdated.next();
      })
    );
  }

  /**
   * Supprime un agent d'un département
   */
  removeAgentFromDepartement(departementId: number, agentId: number): Observable<boolean> {
    return of(true).pipe(
      delay(500),
      tap(() => {
        const updatedDepartements = this._departements().map(d => {
          if (d.id === departementId) {
            return {
              ...d,
              agents: d.agents.filter(a => a.id !== agentId)
            };
          }
          return d;
        });
        
        this._departements.set(updatedDepartements);
        console.log(`Agent ${agentId} retiré du département ${departementId}`);
        // Notifier que les départements ont été modifiés
        this._departementUpdated.next();
      })
    );
  }
}
