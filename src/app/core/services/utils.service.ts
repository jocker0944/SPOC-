import { Injectable } from '@angular/core';
import { APP_CONFIG } from '../config/app.config';

@Injectable({
  providedIn: 'root'
})
export class UtilsService {

  constructor() { }

  /**
   * Formate une date en français
   */
  formatDate(date: Date | string, format: 'short' | 'long' | 'time' = 'short'): string {
    const dateObj = typeof date === 'string' ? new Date(date) : date;
    
    const optionsMap = {
      short: { day: '2-digit' as const, month: '2-digit' as const, year: 'numeric' as const },
      long: { day: 'numeric' as const, month: 'long' as const, year: 'numeric' as const },
      time: { hour: '2-digit' as const, minute: '2-digit' as const }
    };
    
    const options: Intl.DateTimeFormatOptions = optionsMap[format];

    return new Intl.DateTimeFormat('fr-FR', options).format(dateObj);
  }

  /**
   * Formate une taille de fichier en format lisible
   */
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Valide un email
   */
  isValidEmail(email: string): boolean {
    return APP_CONFIG.VALIDATION.EMAIL_PATTERN.test(email);
  }

  /**
   * Valide un numéro de téléphone français
   */
  isValidPhone(phone: string): boolean {
    return APP_CONFIG.VALIDATION.PHONE_PATTERN.test(phone);
  }

  /**
   * Génère un ID unique simple
   */
  generateId(): string {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
  }

  /**
   * Capitalise la première lettre d'une chaîne
   */
  capitalize(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
  }

  /**
   * Tronque un texte à une longueur donnée
   */
  truncate(text: string, length: number = 100, suffix: string = '...'): string {
    if (text.length <= length) return text;
    return text.substring(0, length).trim() + suffix;
  }

  /**
   * Débounce une fonction
   */
  debounce<T extends (...args: any[]) => any>(
    func: T,
    delay: number = APP_CONFIG.DELAYS.DEBOUNCE_TIME
  ): (...args: Parameters<T>) => void {
    let timeoutId: number;
    
    return (...args: Parameters<T>) => {
      clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => func(...args), delay);
    };
  }

  /**
   * Vérifie si l'appareil est mobile
   */
  isMobile(): boolean {
    return window.innerWidth < APP_CONFIG.UI.MOBILE_BREAKPOINT;
  }

  /**
   * Copie du texte dans le presse-papiers
   */
  async copyToClipboard(text: string): Promise<boolean> {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      // Fallback pour les navigateurs plus anciens
      const textArea = document.createElement('textarea');
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      const success = document.execCommand('copy');
      document.body.removeChild(textArea);
      return success;
    }
  }

  /**
   * Scroll vers un élément
   */
  scrollToElement(elementId: string, offset: number = 0): void {
    const element = document.getElementById(elementId);
    if (element) {
      const top = element.offsetTop - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  }

  /**
   * Vérifie si une chaîne est vide ou ne contient que des espaces
   */
  isEmpty(str: string | null | undefined): boolean {
    return !str || str.trim().length === 0;
  }

  /**
   * Compare deux objets de manière superficielle
   */
  shallowEqual(obj1: any, obj2: any): boolean {
    const keys1 = Object.keys(obj1);
    const keys2 = Object.keys(obj2);
    
    if (keys1.length !== keys2.length) {
      return false;
    }
    
    for (let key of keys1) {
      if (obj1[key] !== obj2[key]) {
        return false;
      }
    }
    
    return true;
  }

  /**
   * Retourne une couleur basée sur le statut
   */
  getStatusColor(status: string): string {
    const statusColors: Record<string, string> = {
      'Ouvert': '#f44336',
      'En cours': '#ff9800',
      'Résolu': '#4caf50',
      'Fermé': '#9e9e9e',
      'Faible': '#4caf50',
      'Moyenne': '#ff9800',
      'Élevée': '#f44336',
      'Critique': '#d32f2f',
    };
    
    return statusColors[status] || '#9e9e9e';
  }
}
