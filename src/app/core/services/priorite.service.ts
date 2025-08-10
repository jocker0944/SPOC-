import { Injectable, inject } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { delay, finalize, tap, catchError } from 'rxjs/operators';
import { NotificationService } from './notification.service';
import { Priorite } from '../models/priorite.model';

@Injectable({
  providedIn: 'root'
})
export class PrioriteService {
  private prioritesSubject = new BehaviorSubject<Priorite[]>([]);
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private errorSubject = new BehaviorSubject<string | null>(null);

  priorites$ = this.prioritesSubject.asObservable();
  loading$ = this.loadingSubject.asObservable();
  error$ = this.errorSubject.asObservable();

  private notificationService = inject(NotificationService);

  // Priorités initiales (simulation de données API)
  private initialPriorites: Priorite[] = [
    { id: 1, nom: 'Basse', niveau: 1, couleur: '#17a2b8', icone: 'low_priority', description: 'Impact minimal' },
    { id: 2, nom: 'Moyenne', niveau: 2, couleur: '#ffc107', icone: 'priority_high', description: 'Impact modéré' },
    { id: 3, nom: 'Haute', niveau: 3, couleur: '#fd7e14', icone: 'warning', description: 'Impact important' },
    { id: 4, nom: 'Critique', niveau: 4, couleur: '#dc3545', icone: 'error', description: 'Impact critique' }
  ];

  constructor() {
    // Charger les priorités au démarrage du service
    this.loadPriorites();
  }

  loadPriorites(): void {
    console.log('PrioriteService: Chargement des priorités...');
    
    this.loadingSubject.next(true);
    this.errorSubject.next(null);

    // Simulation d'appel API avec délai
    of(this.initialPriorites)
      .pipe(
        delay(800), // Délai simulé
        tap(data => {
          console.log('PrioriteService: Priorités chargées avec succès', data);
          // Trie les priorités par niveau
          const sortedPriorites = [...data].sort((a, b) => a.niveau - b.niveau);
          this.prioritesSubject.next(sortedPriorites);
        }),
        catchError(error => {
          console.error('PrioriteService: Erreur lors du chargement des priorités', error);
          this.errorSubject.next('Une erreur est survenue lors du chargement des priorités.');
          return of([]); // Retourne un tableau vide en cas d'erreur
        }),
        finalize(() => {
          this.loadingSubject.next(false);
        })
      )
      .subscribe();
  }

  getAllPriorites(): Observable<Priorite[]> {
    // Retourne directement l'observable des priorités
    return this.priorites$;
  }

  getPriorite(id: number): Observable<Priorite | undefined> {
    this.loadingSubject.next(true);
    
    return of(this.prioritesSubject.value.find(priorite => priorite.id === id))
      .pipe(
        delay(300),
        tap(priorite => {
          if (!priorite) {
            console.error(`PrioriteService: Priorité avec ID ${id} non trouvée`);
          } else {
            console.log(`PrioriteService: Priorité récupérée`, priorite);
          }
        }),
        finalize(() => {
          this.loadingSubject.next(false);
        })
      );
  }

  createPriorite(priorite: Omit<Priorite, 'id'>): Observable<Priorite> {
    this.loadingSubject.next(true);
    
    // Créer une nouvelle priorité avec un ID unique
    const newId = Math.max(0, ...this.prioritesSubject.value.map(p => p.id || 0)) + 1;
    const newPriorite: Priorite = { ...priorite, id: newId };
    
    // Simuler un appel API
    return of(newPriorite)
      .pipe(
        delay(500),
        tap(created => {
          console.log('PrioriteService: Nouvelle priorité créée', created);
          
          // Mettre à jour la liste des priorités
          const updatedPriorites = [...this.prioritesSubject.value, created]
            .sort((a, b) => a.niveau - b.niveau);
          
          this.prioritesSubject.next(updatedPriorites);
          this.notificationService.success('Priorité créée avec succès');
        }),
        catchError(error => {
          console.error('PrioriteService: Erreur lors de la création de la priorité', error);
          this.errorSubject.next('Une erreur est survenue lors de la création de la priorité.');
          this.notificationService.error('Erreur lors de la création de la priorité');
          throw error;
        }),
        finalize(() => {
          this.loadingSubject.next(false);
        })
      );
  }

  updatePriorite(id: number, priorite: Partial<Priorite>): Observable<Priorite> {
    this.loadingSubject.next(true);
    
    // Trouver la priorité à mettre à jour
    const currentPriorite = this.prioritesSubject.value.find(p => p.id === id);
    
    if (!currentPriorite) {
      console.error(`PrioriteService: Priorité avec ID ${id} non trouvée pour mise à jour`);
      this.errorSubject.next(`Priorité avec ID ${id} non trouvée.`);
      this.loadingSubject.next(false);
      return of({ id: -1, nom: '', niveau: 0, couleur: '', icone: '' }); // Priorité invalide
    }
    
    // Mettre à jour la priorité
    const updatedPriorite: Priorite = { ...currentPriorite, ...priorite };
    
    // Simuler un appel API
    return of(updatedPriorite)
      .pipe(
        delay(500),
        tap(updated => {
          console.log('PrioriteService: Priorité mise à jour', updated);
          
          // Mettre à jour la liste des priorités
          const updatedPriorites = this.prioritesSubject.value
            .map(p => p.id === id ? updated : p)
            .sort((a, b) => a.niveau - b.niveau);
          
          this.prioritesSubject.next(updatedPriorites);
          this.notificationService.success('Priorité mise à jour avec succès');
        }),
        catchError(error => {
          console.error('PrioriteService: Erreur lors de la mise à jour de la priorité', error);
          this.errorSubject.next('Une erreur est survenue lors de la mise à jour de la priorité.');
          this.notificationService.error('Erreur lors de la mise à jour de la priorité');
          throw error;
        }),
        finalize(() => {
          this.loadingSubject.next(false);
        })
      );
  }

  deletePriorite(id: number): Observable<void> {
    this.loadingSubject.next(true);
    
    // Simuler un appel API
    return of(undefined)
      .pipe(
        delay(500),
        tap(() => {
          console.log(`PrioriteService: Priorité avec ID ${id} supprimée`);
          
          // Mettre à jour la liste des priorités
          const updatedPriorites = this.prioritesSubject.value
            .filter(p => p.id !== id);
          
          this.prioritesSubject.next(updatedPriorites);
          this.notificationService.success('Priorité supprimée avec succès');
        }),
        catchError(error => {
          console.error('PrioriteService: Erreur lors de la suppression de la priorité', error);
          this.errorSubject.next('Une erreur est survenue lors de la suppression de la priorité.');
          this.notificationService.error('Erreur lors de la suppression de la priorité');
          throw error;
        }),
        finalize(() => {
          this.loadingSubject.next(false);
        })
      );
  }
}
