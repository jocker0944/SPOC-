import { Injectable, signal, OnDestroy, inject } from '@angular/core';
import { Observable, of, BehaviorSubject, Subject } from 'rxjs';
import { takeUntil, delay } from 'rxjs/operators';
import { toSignal } from '@angular/core/rxjs-interop';
import { Statut } from '../models/ticket.model';
import { StatutService } from './statut.service';

/**
 * Service spécialisé pour gérer les statuts des tickets
 * Optimisé pour le tree-shaking
 */
@Injectable({
  providedIn: 'root'
})
export class TicketStatutService implements OnDestroy {
  private destroy$ = new Subject<void>();
  private statutService = inject(StatutService);
  
  // BehaviorSubject pour les statuts
  private statutsSubject = new BehaviorSubject<Statut[]>([
    { id: 1, nom: 'Ouvert', description: 'Ticket nouvellement créé', couleur: '#17a2b8', ordre: 1, final: false },
    { id: 2, nom: 'En attente', description: 'Ticket en attente de traitement', couleur: '#ffc107', ordre: 2, final: false },
    { id: 3, nom: 'En cours', description: 'Ticket en cours de traitement', couleur: '#fd7e14', ordre: 3, final: false },
    { id: 4, nom: 'Résolu', description: 'Ticket résolu', couleur: '#28a745', ordre: 4, final: true },
    { id: 5, nom: 'Fermé', description: 'Ticket fermé', couleur: '#6c757d', ordre: 5, final: true }
  ]);
  
  // Observable public
  readonly statuts$ = this.statutsSubject.asObservable();
  
  // Signal réactif
  readonly statuts = toSignal(this.statuts$, { initialValue: [] as Statut[] });
  
  constructor() {
    // Synchroniser avec le service de statuts global
    this.statutService.statuts$
      .pipe(takeUntil(this.destroy$))
      .subscribe((statuts: Statut[]) => {
        if (statuts && statuts.length > 0) {
          this.statutsSubject.next(statuts);
        }
      });
  }
  
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  
  // Récupère tous les statuts
  getStatuts(): Observable<Statut[]> {
    return this.statuts$;
  }
  
  // Alias pour compatibilité avec le code existant
  getAllStatuses(): Observable<Statut[]> {
    return this.getStatuts();
  }
  
  // Récupère un statut par son ID
  getStatutById(id: number): Observable<Statut | undefined> {
    const statut = this.statutsSubject.value.find(s => s.id === id);
    return of(statut);
  }
}
