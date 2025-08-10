import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class InitLoaderService {
  // Signal pour l'état de chargement initial
  initialLoading = signal<boolean>(true);
  
  constructor() {
    // Simuler un temps de chargement initial (environ 1 seconde)
    setTimeout(() => {
      this.initialLoading.set(false);
    }, 1000);
  }
}
