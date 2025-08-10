import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class LoadingService {
  // Signal pour l'état de chargement
  loading = signal<boolean>(false);
  
  // Garde un compteur de sécurité pour ne pas rester bloqué
  private safetyTimeout: any = null;
  
  // Méthode pour démarrer un chargement
  startLoading(): void {
    this.loading.set(true);
    
    // Mesure de sécurité - force l'arrêt après 15 secondes
    // pour éviter de bloquer l'interface indéfiniment
    if (this.safetyTimeout) {
      clearTimeout(this.safetyTimeout);
    }
    this.safetyTimeout = setTimeout(() => {
      this.stopLoading();
    }, 15000);
  }

  // Méthode pour arrêter un chargement
  stopLoading(): void {
    this.loading.set(false);
    if (this.safetyTimeout) {
      clearTimeout(this.safetyTimeout);
      this.safetyTimeout = null;
    }
  }
}

