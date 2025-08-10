import { Injectable, signal, OnDestroy, inject } from '@angular/core';
import { Observable, of, throwError, BehaviorSubject, Subject } from 'rxjs';
import { takeUntil, delay, tap } from 'rxjs/operators';
import { toSignal } from '@angular/core/rxjs-interop';
import { Priorite } from '../models/priorite.model';
import { PrioriteService } from './priorite.service';

/**
 * Service spécialisé pour gérer les priorités des tickets
 * Optimisé pour le tree-shaking
 */
@Injectable({
  providedIn: 'root'
})
export class TicketPrioriteService implements OnDestroy {
  private destroy$ = new Subject<void>();
  private prioriteService = inject(PrioriteService);
  
  // BehaviorSubject pour les priorités
  private prioritesSubject = new BehaviorSubject<Priorite[]>([]);
  
  // Observable public
  readonly priorites$ = this.prioritesSubject.asObservable();
  
  // Signal réactif
  readonly priorites = toSignal(this.priorites$, { initialValue: [] as Priorite[] });
  
  constructor() {
    // Initialiser avec des données par défaut
    this.loadPriorites();
    
    // Synchroniser avec le service de priorités global
    this.prioriteService.priorites$
      .pipe(takeUntil(this.destroy$))
      .subscribe(priorites => {
        this.prioritesSubject.next(priorites);
      });
  }
  
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
  
  // Récupère toutes les priorités
  getPriorites(): Observable<Priorite[]> {
    return this.priorites$;
  }
  
  // Ajoute une nouvelle priorité
  addPriorite(priorite: Omit<Priorite, 'id'>): Observable<Priorite> {
    return this.prioriteService.createPriorite(priorite);
  }
  
  // Met à jour une priorité existante
  updatePriorite(priorite: Priorite): Observable<Priorite> {
    // S'assurer que l'ID est défini
    if (typeof priorite.id !== 'number') {
      throw new Error('ID de priorité non valide');
    }
    return this.prioriteService.updatePriorite(priorite.id, priorite);
  }
  
  // Supprime une priorité
  deletePriorite(id: number): Observable<void> {
    return this.prioriteService.deletePriorite(id);
  }
  
  // Charge les priorités depuis le service principal
  private loadPriorites(): void {
    this.prioriteService.getAllPriorites()
      .pipe(takeUntil(this.destroy$))
      .subscribe((priorites: Priorite[]) => {
        this.prioritesSubject.next(priorites);
      });
  }
}
