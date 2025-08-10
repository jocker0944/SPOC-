import { Injectable } from '@angular/core';
import { HotToastService } from '@ngneat/hot-toast';

@Injectable({
  providedIn: 'root'
})
export class NotificationService {

  constructor(private toast: HotToastService) {}

  /**
   * Affiche une notification de succès
   * @param message Le message à afficher
   * @param options Options spécifiques pour cette notification (optionnel)
   */
  success(message: string, options: any = {}): void {
    this.toast.success(message, {
      duration: 3000,
      position: 'bottom-center',
      ...options
    });
  }

  /**
   * Affiche une notification d'erreur
   * @param message Le message à afficher
   * @param options Options spécifiques pour cette notification (optionnel)
   */
  error(message: string, options: any = {}): void {
    this.toast.error(message, {
      duration: 5000,
      position: 'bottom-center',
      ...options
    });
  }

  /**
   * Affiche une notification d'information
   * @param message Le message à afficher
   * @param options Options spécifiques pour cette notification (optionnel)
   */
  info(message: string, options: any = {}): void {
    this.toast.info(message, {
      duration: 4000,
      position: 'bottom-center',
      ...options
    });
  }

  /**
   * Affiche une notification d'avertissement
   * @param message Le message à afficher
   * @param options Options spécifiques pour cette notification (optionnel)
   */
  warning(message: string, options: any = {}): void {
    this.toast.warning(message, {
      duration: 4000,
      position: 'bottom-center',
      ...options
    });
  }

  /**
   * Affiche une notification de chargement
   * @param message Le message à afficher pendant le chargement
   * @param options Options spécifiques pour cette notification (optionnel)
   * @returns Une référence à la notification permettant de la fermer ou la mettre à jour
   */
  loading(message: string = 'Chargement en cours...', options: any = {}) {
    return this.toast.loading(message, {
      duration: undefined, // Pas de durée pour les chargements
      position: 'bottom-center',
      ...options
    });
  }

  /**
   * Affiche une notification de succès après une promesse réussie
   * @param promise La promesse à observer
   * @param loadingMessage Message pendant le chargement
   * @param successMessage Message de succès
   * @param errorMessage Message d'erreur
   * @param options Options spécifiques (optionnel)
   */
  observe<T>(
    promise: Promise<T>, 
    loadingMessage: string = 'Chargement en cours...', 
    successMessage: string = 'Opération réussie', 
    errorMessage: string = 'Une erreur est survenue',
    options: any = {}
  ): Promise<T> {
    // Pour le loading on ne veut pas d'auto-fermeture
    const loadingOptions = { duration: undefined, ...options };
    
    // Pour success/error on veut garantir l'auto-fermeture
    const successOptions = { duration: 3000, ...options };
    const errorOptions = { duration: 5000, ...options };
    
    // Créer une notification de chargement qui restera visible jusqu'à résolution
    const loadingToast = this.toast.loading(loadingMessage, loadingOptions);
    
    return promise
      .then((result) => {
        // Fermer la notification de chargement manuellement
        loadingToast.close();
        
        // Afficher un message de succès qui se fermera automatiquement
        this.success(successMessage, successOptions);
        return result;
      })
      .catch((err) => {
        // Fermer la notification de chargement manuellement
        loadingToast.close();
        
        // Afficher un message d'erreur qui se fermera automatiquement
        this.error(errorMessage, errorOptions);
        throw err;
      });
  }
}
