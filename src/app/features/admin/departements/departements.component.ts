import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, NavigationEnd } from '@angular/router';
import { Subscription, filter } from 'rxjs';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTableModule } from '@angular/material/table';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NotificationService } from '../../../core/services/notification.service';
import { catchError, finalize } from 'rxjs/operators';

// Import du service et des interfaces
import { DepartementService, Agent, Departement } from '../../../core/services/departement.service';

@Component({
  selector: 'app-departements',
  standalone: true,
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatProgressSpinnerModule,
    MatTooltipModule
  ],
  templateUrl: './departements.component.html',
  styles: [`
    .departements-container {
      padding: 24px 30px;
      max-width: 1200px;
      margin: 0 auto;
      background-color: #f5f7f9;
    }

    /* Header styles */
    .page-title {
      font-size: 24px;
      color: #1a2942;
      font-weight: 500;
      margin: 0;
      padding: 0;
      line-height: 1.2;
    }

    .title-underline {
      display: block;
      width: 68px;
      height: 4px;
      background: linear-gradient(to right, #1a2b47, #25cdb0); /* Dégradé SPOC */
      border-radius: 0;
      margin-top: 5px;
      margin-bottom: 30px;
    }
    
    .header {
      margin-bottom: 30px;
    }
    
    .header-actions {
      display: flex;
      justify-content: flex-end;
      align-items: center;
      margin-bottom: 20px;
    }

    .create-button {
      display: flex;
      align-items: center;
      gap: 8px;
      background: linear-gradient(135deg, #1a2b47 0%, #25cdb0 100%);
      color: white;
      border: none;
      border-radius: 8px;
      padding: 10px 16px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      box-shadow: 0 2px 6px rgba(0, 0, 0, 0.15);
      transition: all 0.2s ease;
    }
    
    .create-button:hover {
      box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
      transform: translateY(-1px);
    }
    
    .plus-icon {
      font-size: 18px;
      font-weight: 400;
      margin-right: 2px;
    }

    /* Styles de filtrage supprimés */

    /* Table styles */
    .table-container {
      border-radius: 10px;
      background-color: white;
      box-shadow: 0 3px 12px rgba(26, 43, 71, 0.08);
      overflow: hidden;
      margin: 24px 0;
    }
    
    .departements-table {
      width: 100%;
      border-collapse: collapse;
      border-radius: 8px;
      overflow: hidden;
    }
    
    /* Style des lignes alternées pour effet zebra */
    .mat-row:nth-child(even) {
      background-color: rgba(26, 43, 71, 0.03);
    }
    
    /* Style au survol des lignes */
    .mat-row:hover {
      background-color: rgba(26, 43, 71, 0.06);
    }
    
    .mat-header-cell {
      background-color: #f5f7fa;
      color: #495057;
      font-size: 12px;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.7px;
      padding: 16px;
      border-bottom: 1px solid rgba(0, 0, 0, 0.12);
      white-space: nowrap;
    }
    
    .mat-cell {
      padding: 16px;
      color: #495057;
      border-bottom: 1px solid rgba(0, 0, 0, 0.06);
      vertical-align: middle;
    }
    
    .id-column {
      font-weight: 600;
      color: #6c757d;
      width: 80px;
    }
    
    .title-column {
      font-weight: 500;
    }
    
    .description-column {
      color: #6c757d;
      max-width: 250px;
    }
    
    .count-column {
      font-weight: 500;
      text-align: center;
    }

    .status-column {
      text-align: center;
    }

    .actions-column {
      width: 120px;
      text-align: center;
      white-space: nowrap;
    }

    /* Status badges */
    .status-badge {
      padding: 6px 12px;
      border-radius: 20px;
      font-size: 12px;
      font-weight: 500;
      display: inline-block;
      text-align: center;
      min-width: 80px;
    }

    .status-active {
      background-color: #e6f7ee;
      color: #0d9f66;
    }

    .status-inactive {
      background-color: #feeeef;
      color: #d9304e;
    }
    
    /* Action buttons */
    .action-button {
      border: none;
      background: transparent;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      margin: 0 3px;
      transition: all 0.2s ease;
    }
    
    .action-button mat-icon {
      font-size: 18px;
      color: #495057;
    }
    
    .view-button:hover {
      background-color: #e8f4f9;
    }
    
    .view-button:hover mat-icon {
      color: #0077b6;
    }
    
    .edit-button:hover {
      background-color: #e6f7ee;
    }
    
    .edit-button:hover mat-icon {
      color: #0d9f66;
    }

    /* Loading, empty and error states */
    .loading-container, .empty-list, .error-message {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 0;
      background-color: white;
      border-radius: 4px;
    }

    .loading-container p, .empty-list p, .error-message p {
      margin: 20px 0;
      color: rgba(0, 0, 0, 0.6);
      font-size: 15px;
    }

    .empty-list mat-icon, .error-message mat-icon {
      font-size: 48px;
      height: 48px;
      width: 48px;
      color: rgba(0, 0, 0, 0.2);
    }

    .error-message mat-icon {
      color: #f44336;
    }
  `]
})
export class DepartementsComponent implements OnInit, OnDestroy {
  // Services injectés
  private _router = inject(Router);
  private _notificationService = inject(NotificationService);
  private _departementService = inject(DepartementService);
  private _loading = signal<boolean>(true);
  private _error = signal<boolean>(false);
  private navigationSubscription: Subscription | null = null;

  // Accesseurs publics des signaux
  departements = this._departementService.departements;
  loading = this._loading.asReadonly();
  error = this._error.asReadonly();

  displayedColumns: string[] = ['id', 'nom', 'description', 'statut', 'agents', 'tickets', 'actions'];

  ngOnInit(): void {
    this.loadDepartements();
  }
  
  ngOnDestroy(): void {
    // Se désabonner pour éviter les fuites de mémoire
    if (this.navigationSubscription) {
      this.navigationSubscription.unsubscribe();
      this.navigationSubscription = null;
    }
  }

  /**
   * Charge la liste des départements
   */
  loadDepartements(): void {
    this._loading.set(true);
    this._error.set(false);

    this._departementService.getDepartements().pipe(
      catchError(error => {
        console.error('Erreur lors du chargement des départements', error);
        this._error.set(true);
        this._notificationService.error('Erreur lors du chargement des départements');
        return [];
      }),
      finalize(() => {
        this._loading.set(false);
      })
    ).subscribe();
  }

  /**
   * Navigue vers la page de création d'un nouveau département
   */
  createDepartement(): void {
    // Navigation vers la page de création de département
    this._router.navigate(['/admin/departements/new']);
  }

  /**
   * Navigue vers la page d'édition d'un département
   */
  editDepartement(departement: Departement): void {
    this._router.navigate(['/admin/departements/edit', departement.id]);
  }

  /**
   * Demande confirmation avant de supprimer un département
   */
  confirmDeleteDepartement(departement: Departement): void {
    // Utiliser confirm() pour demander confirmation à l'utilisateur
    const confirmation = confirm(`Êtes-vous sûr de vouloir supprimer le département "${departement.nom}" ?

Cette action est irréversible et supprimera également toutes les données associées.`);
    
    if (confirmation) {
      this.deleteDepartement(departement);
    }
  }
  
  /**
   * Supprime un département
   */
  deleteDepartement(departement: Departement): void {
    this._loading.set(true);
    
    this._departementService.deleteDepartement(departement.id).pipe(
      finalize(() => this._loading.set(false))
    ).subscribe({
      next: () => {
        this._notificationService.success(`Département "${departement.nom}" supprimé avec succès`);
      },
      error: (error) => {
        console.error('Erreur lors de la suppression du département', error);
        this._notificationService.error('Erreur lors de la suppression du département');
      }
    });
  }

  /**
   * Active ou désactive un département
   */
  toggleDepartementStatus(departement: Departement): void {
    const newStatus = !departement.actif;
    
    this._loading.set(true);
    
    this._departementService.updateDepartement(departement.id, { actif: newStatus }).pipe(
      finalize(() => this._loading.set(false))
    ).subscribe({
      next: (updatedDepartement) => {
        const statusMessage = newStatus ? 'activé' : 'désactivé';
        this._notificationService.success(`Département "${updatedDepartement.nom}" ${statusMessage} avec succès`);
      },
      error: (error) => {
        console.error('Erreur lors de la mise à jour du statut', error);
        this._notificationService.error('Erreur lors de la mise à jour du statut');
      }
    });
  }
}
