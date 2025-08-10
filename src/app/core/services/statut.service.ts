import { Injectable, inject, signal, computed } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { delay, finalize, tap, catchError } from 'rxjs/operators';
import { toSignal } from '@angular/core/rxjs-interop';

export interface Statut {
  id: number;
  nom: string;
  description?: string;
  couleur: string;
  ordre: number;
  final: boolean;
}

/**
 * Service centralisé pour gérer les statuts dans l'application.
 * Utilise BehaviorSubject pour fournir un état réactif partagé entre les composants.
 */
@Injectable({
  providedIn: 'root'
})
export class StatutService {
  // BehaviorSubjects pour l'état interne
  private statutsSubject = new BehaviorSubject<Statut[]>([]);
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private errorSubject = new BehaviorSubject<string | null>(null);

  // Observables exposés publiquement
  readonly statuts$ = this.statutsSubject.asObservable();
  readonly loading$ = this.loadingSubject.asObservable();
  readonly error$ = this.errorSubject.asObservable();
  
  // Signaux réactifs pour une meilleure intégration avec les composants qui utilisent des signaux
  readonly statuts = toSignal(this.statuts$, { initialValue: [] as Statut[] });
  readonly loading = toSignal(this.loading$, { initialValue: false });
  readonly error = toSignal(this.error$, { initialValue: null as string | null });
  
  // Signal dérivé pour obtenir les statuts triés par ordre
  readonly statutsTries = computed(() => [...this.statuts()].sort((a, b) => a.ordre - b.ordre));

  // ID pour simuler un backend
  private lastId = 5;

  // Données initiales pour simuler une API
  private initialStatuts: Statut[] = [
    { id: 1, nom: 'Ouvert', description: 'Ticket ouvert en attente de traitement', couleur: '#28a745', ordre: 10, final: false },
    { id: 2, nom: 'En attente', description: 'Ticket en attente d\'information ou d\'action du client', couleur: '#ffc107', ordre: 20, final: false },
    { id: 3, nom: 'En cours', description: 'Ticket en cours de traitement par un agent', couleur: '#17a2b8', ordre: 30, final: false },
    { id: 4, nom: 'Fermé', description: 'Ticket résolu et fermé', couleur: '#6c757d', ordre: 40, final: true }
  ];

  constructor() {
    console.log('StatutService initialisé');
    // Charger les statuts au démarrage du service
    this.loadStatuts();
  }

  /**
   * Charge la liste des statuts depuis l'API (simulée)
   */
  loadStatuts(): void {
    console.log('StatutService: Chargement des statuts...');
    
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    // Simulation d'appel API avec délai
    of(this.initialStatuts)
      .pipe(
        delay(700), // Délai simulé
        tap(data => {
          console.log('StatutService: Statuts chargés avec succès', data);
          // Trie les statuts par ordre
          const sortedStatuts = [...data].sort((a, b) => a.ordre - b.ordre);
          this.statutsSubject.next(sortedStatuts);
        }),
        catchError(error => {
          console.error('StatutService: Erreur lors du chargement des statuts', error);
          this.errorSubject.next('Impossible de charger les statuts. Veuillez réessayer.');
          return of([]);
        }),
        finalize(() => {
          console.log('StatutService: Fin du chargement');
          this.loadingSubject.next(false);
        })
      )
      .subscribe();
  }

  /**
   * Crée un nouveau statut
   */
  createStatut(statutData: Omit<Statut, 'id'>): Observable<Statut> {
    this.loadingSubject.next(true);

    // Génère un ID unique
    this.lastId++;
    
    // Définir automatiquement l'ordre si non fourni
    let ordre = statutData.ordre;
    if (!ordre) {
      const currentStatuts = this.statutsSubject.value;
      ordre = currentStatuts.length > 0 
        ? Math.max(...currentStatuts.map(s => s.ordre)) + 10 
        : 10;
    }

    const newStatut: Statut = {
      ...statutData,
      ordre,
      id: this.lastId
    };

    return of(newStatut).pipe(
      delay(500),
      tap(statut => {
        // Ajoute le statut à la liste existante
        const currentStatuts = this.statutsSubject.value;
        const updatedStatuts = [...currentStatuts, statut].sort((a, b) => a.ordre - b.ordre);
        
        // Met à jour le BehaviorSubject avec la nouvelle liste et déclenche la réactivité
        this.statutsSubject.next(updatedStatuts);
        
        // Mettre à jour les données initiales pour conserver la cohérence sur les rechargements
        this.initialStatuts = [...updatedStatuts];
        
        console.log(`StatutService: Statut "${statut.nom}" créé avec succès`, statut);
      }),
      catchError(error => {
        console.error('StatutService: Erreur lors de la création du statut', error);
        this.errorSubject.next('Impossible de créer le statut. Veuillez réessayer.');
        throw error;
      }),
      finalize(() => {
        this.loadingSubject.next(false);
      })
    );
  }

  /**
   * Met à jour un statut existant
   */
  updateStatut(statut: Statut): Observable<Statut> {
    this.loadingSubject.next(true);

    return of(statut).pipe(
      delay(500),
      tap(updatedStatut => {
        // Remplace le statut dans la liste
        const currentStatuts = this.statutsSubject.value;
        const updatedStatuts = currentStatuts.map(s => 
          s.id === updatedStatut.id ? updatedStatut : s
        ).sort((a, b) => a.ordre - b.ordre);
        
        // Met à jour le BehaviorSubject avec la nouvelle liste
        this.statutsSubject.next(updatedStatuts);
        
        // Mettre à jour les données initiales pour conserver la cohérence
        this.initialStatuts = [...updatedStatuts];
        
        // Notifier les consommateurs de ce service avec une force de propagation maximale
        setTimeout(() => {
          // Force le déclenchement d'un nouveau cycle de détection de changements
          this.statutsSubject.next([...updatedStatuts]);
        }, 0);
        
        console.log(`StatutService: Statut "${updatedStatut.nom}" mis à jour avec succès`, updatedStatut);
      }),
      catchError(error => {
        console.error('StatutService: Erreur lors de la mise à jour du statut', error);
        this.errorSubject.next('Impossible de mettre à jour le statut. Veuillez réessayer.');
        throw error;
      }),
      finalize(() => {
        this.loadingSubject.next(false);
      })
    );
  }

  /**
   * Supprime un statut
   */
  deleteStatut(id: number): Observable<boolean> {
    this.loadingSubject.next(true);

    return of(true).pipe(
      delay(500),
      tap(() => {
        const currentStatuts = this.statutsSubject.value;
        const statut = currentStatuts.find(s => s.id === id);
        const updatedStatuts = currentStatuts.filter(s => s.id !== id);
        
        // Met à jour le BehaviorSubject avec la nouvelle liste
        this.statutsSubject.next(updatedStatuts);
        
        // Mettre à jour les données initiales pour conserver la cohérence
        this.initialStatuts = [...updatedStatuts];
        
        // Force une propagation complète pour s'assurer que tous les composants sont notifiés
        setTimeout(() => {
          this.statutsSubject.next([...updatedStatuts]);
        }, 0);
        
        console.log(`StatutService: Statut ${statut?.nom || '#' + id} supprimé avec succès`);
      }),
      catchError(error => {
        console.error('StatutService: Erreur lors de la suppression du statut', error);
        this.errorSubject.next('Impossible de supprimer le statut. Veuillez réessayer.');
        throw error;
      }),
      finalize(() => {
        this.loadingSubject.next(false);
      })
    );
  }
}
