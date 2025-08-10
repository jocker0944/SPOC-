import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Statut } from '../../../core/models/ticket.model';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="status-badge" 
         [style.background-color]="status?.couleur || '#ccc'"
         [style.color]="getContrastColor(status?.couleur || '#ccc')">
      {{ status?.nom || 'Non défini' }}
    </div>
  `,
  styles: [`
    .status-badge {
      display: inline-block;
      padding: 4px 8px;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
  `]
})
export class StatusBadgeComponent {
  @Input() status: Statut | undefined;
  
  /**
   * Calcule la couleur de texte (blanc ou noir) optimale selon la couleur de fond
   * pour assurer un contraste lisible
   */
  getContrastColor(hexColor: string): string {
    if (!hexColor) return '#000000';
    
    // Convertir la couleur hex en RGB
    const r = parseInt(hexColor.slice(1, 3), 16);
    const g = parseInt(hexColor.slice(3, 5), 16);
    const b = parseInt(hexColor.slice(5, 7), 16);
    
    // Calculer la luminance (formule standard)
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    
    // Retourner noir ou blanc selon la luminance
    return luminance > 0.5 ? '#000000' : '#FFFFFF';
  }
}
