import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Router } from '@angular/router';
import { trigger, transition, style, animate, query, stagger, keyframes } from '@angular/animations';

import { Statut } from '../statuts.component';

@Component({
  selector: 'app-statut-list',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatDividerModule,
    MatTooltipModule
  ],
  templateUrl: './statut-list.component.html',
  styleUrls: ['./statut-list.component.scss'],
  animations: [
    trigger('workflowAnimation', [
      transition('* => *', [
        query('.workflow-item', [
          style({ opacity: 0, transform: 'scale(0.8)' }),
          stagger('100ms', [
            animate('0.5s cubic-bezier(0.35, 0, 0.25, 1)', style({ opacity: 1, transform: 'scale(1)' }))
          ])
        ], { optional: true }),
      ])
    ]),
    trigger('tableRowAnimation', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(10px)' }),
        animate('300ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
      ])
    ])
  ]
})
export class StatutListComponent {
  @Input() statuts: Statut[] = [];
  
  @Output() deleteStatut = new EventEmitter<Statut>();
  // Plus besoin de l'événement editStatut car nous utiliserons la navigation
  @Output() moveStatut = new EventEmitter<{ statut: Statut; direction: 'up' | 'down' }>();
  
  displayedColumns: string[] = ['id', 'nom', 'couleur', 'actions'];
  
  constructor(private router: Router) {}
  
  onDeleteStatut(statut: Statut): void {
    this.deleteStatut.emit(statut);
  }
  
  onEditStatut(statut: Statut): void {
    // Utiliser le router pour naviguer vers la page d'édition
    this.router.navigate(['/admin/statuts/edit', statut.id]);
  }
  
  onAddStatut(): void {
    // Naviguer vers la page de création
    this.router.navigate(['/admin/statuts/new']);
  }
  
  onMoveStatut(statut: Statut, direction: 'up' | 'down'): void {
    this.moveStatut.emit({ statut, direction });
  }
  
  // Helper method pour ajuster la couleur du texte selon la couleur de fond
  getTextColor(backgroundColor: string): string {
    // Pour les couleurs standardisées
    if (backgroundColor === '#ffc107') { // jaune (En attente)
      return '#333'; // Texte foncé pour meilleure lisibilité
    }
    return 'white'; // Par défaut, texte blanc pour les autres couleurs
  }
  
  // Méthode pour trier les statuts selon leur ordre logique
  getSortedStatuts(): Statut[] {
    return [...this.statuts].sort((a, b) => a.ordre - b.ordre);
  }
}
