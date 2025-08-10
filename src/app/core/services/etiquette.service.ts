import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { delay, tap, catchError, finalize } from 'rxjs/operators';

export interface Etiquette {
  id: number;
  nom: string;
  couleur: string;
}

@Injectable({
  providedIn: 'root'
})
export class EtiquetteService {
  // Source de données partagée entre tous les composants
  private etiquettesSubject = new BehaviorSubject<Etiquette[]>([]);
  private loadingSubject = new BehaviorSubject<boolean>(false);
  private errorSubject = new BehaviorSubject<string | null>(null);
  
  // Observables publics pour permettre aux composants de s'abonner
  public etiquettes$ = this.etiquettesSubject.asObservable();
  public loading$ = this.loadingSubject.asObservable();
  public error$ = this.errorSubject.asObservable();

  // Données locales pour simuler un backend
  private mockEtiquettes: Etiquette[] = [
    { id: 1, nom: 'Bug', couleur: '#f44336' },
    { id: 2, nom: 'Amélioration', couleur: '#4CAF50' },
    { id: 3, nom: 'Question', couleur: '#00a0b0' },
    { id: 4, nom: 'Documentation', couleur: '#673AB7' },
    { id: 5, nom: 'Fibre optique', couleur: '#FF9800' },
    { id: 6, nom: 'Réseau', couleur: '#25cdb0' },
  ];

  constructor() {
    // Initialiser avec des données fictives
    this.loadEtiquettes();
  }

  // Charger toutes les étiquettes
  loadEtiquettes(): void {
    this.loadingSubject.next(true);
    this.errorSubject.next(null);
    
    // Simuler un appel API
    of([...this.mockEtiquettes]).pipe(
      delay(800), // Simuler une latence réseau
      tap(etiquettes => {
        this.etiquettesSubject.next(etiquettes);
      }),
      catchError(error => {
        this.errorSubject.next('Erreur lors du chargement des étiquettes.');
        return of([]);
      }),
      finalize(() => {
        this.loadingSubject.next(false);
      })
    ).subscribe();
  }

  // Obtenir une étiquette par son ID
  getEtiquetteById(id: number): Observable<Etiquette | null> {
    return of(this.mockEtiquettes.find(e => e.id === id) || null).pipe(
      delay(400) // Simuler une latence réseau
    );
  }

  // Créer une nouvelle étiquette
  createEtiquette(etiquette: Omit<Etiquette, 'id'>): Observable<Etiquette> {
    this.loadingSubject.next(true);
    
    // Générer un nouvel ID
    const newId = this.getNextId();
    const newEtiquette: Etiquette = { 
      id: newId, 
      nom: etiquette.nom, 
      couleur: etiquette.couleur 
    };

    // Simuler un appel API
    return of(newEtiquette).pipe(
      delay(800),
      tap(created => {
        // Mettre à jour la liste en mémoire
        this.mockEtiquettes.push(created);
        
        // Mettre à jour le BehaviorSubject avec la nouvelle liste
        this.etiquettesSubject.next([...this.mockEtiquettes]);
      }),
      finalize(() => {
        this.loadingSubject.next(false);
      })
    );
  }

  // Mettre à jour une étiquette existante
  updateEtiquette(etiquette: Etiquette): Observable<Etiquette> {
    this.loadingSubject.next(true);
    
    // Simuler un appel API
    return of(etiquette).pipe(
      delay(800),
      tap(updated => {
        // Mettre à jour la liste en mémoire
        const index = this.mockEtiquettes.findIndex(e => e.id === updated.id);
        if (index !== -1) {
          this.mockEtiquettes[index] = updated;
          
          // Mettre à jour le BehaviorSubject avec la nouvelle liste
          this.etiquettesSubject.next([...this.mockEtiquettes]);
        }
      }),
      finalize(() => {
        this.loadingSubject.next(false);
      })
    );
  }

  // Supprimer une étiquette
  deleteEtiquette(id: number): Observable<boolean> {
    this.loadingSubject.next(true);
    
    // Simuler un appel API
    return of(true).pipe(
      delay(800),
      tap(() => {
        // Supprimer l'étiquette de la liste en mémoire
        this.mockEtiquettes = this.mockEtiquettes.filter(e => e.id !== id);
        
        // Mettre à jour le BehaviorSubject avec la nouvelle liste
        this.etiquettesSubject.next([...this.mockEtiquettes]);
      }),
      finalize(() => {
        this.loadingSubject.next(false);
      })
    );
  }

  // Obtenir l'ID pour une nouvelle étiquette
  private getNextId(): number {
    const maxId = Math.max(...this.mockEtiquettes.map(e => e.id), 0);
    return maxId + 1;
  }
}
