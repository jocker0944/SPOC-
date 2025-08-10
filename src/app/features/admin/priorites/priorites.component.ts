import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { NotificationService } from '../../../core/services/notification.service';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { trigger, transition, style, animate, query, stagger } from '@angular/animations';
import { BehaviorSubject, Observable, Subscription, catchError, finalize, of, tap } from 'rxjs';

import { PrioriteService } from '../../../core/services/priorite.service';
import { Priorite } from '../../../core/models/priorite.model';

// Composant de dialogue de confirmation pour la suppression
@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule, MatButtonModule],
  template: `
    <div class="confirm-dialog">
      <h2 style="margin-top: 0;">{{ title }}</h2>
      <p>{{ message }}</p>
      <div class="dialog-actions">
        <button type="button" (click)="cancel()">Annuler</button>
        <button type="button" class="danger" (click)="confirm()">Supprimer</button>
      </div>
    </div>
  `,
  styles: [`
    .confirm-dialog {
      padding: 20px;
      max-width: 400px;
    }
    h2 {
      font-size: 18px;
      font-weight: 500;
      color: #333;
    }
    p {
      color: #555;
      margin-bottom: 20px;
    }
    .dialog-actions {
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }
    button {
      padding: 8px 16px;
      border-radius: 4px;
      font-weight: 500;
      cursor: pointer;
      border: 1px solid #ddd;
      background: white;
    }
    button.danger {
      background: #f44336;
      color: white;
      border: none;
    }
  `]
})
export class ConfirmDialogComponent {
  title: string = 'Confirmation';
  message: string = 'Êtes-vous sûr de vouloir effectuer cette action?';
  
  constructor(public dialogRef: MatDialogRef<ConfirmDialogComponent>) {}
  
  confirm() {
    this.dialogRef.close(true);
  }
  
  cancel() {
    this.dialogRef.close(false);
  }
}

@Component({
  selector: 'app-priorites',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatMenuModule,
    MatDividerModule,
    MatTooltipModule
  ],
  templateUrl: './priorites.component.html',
  styleUrls: ['./priorites.component.scss'],
  animations: [
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('300ms ease-out', style({ opacity: 1 })),
      ])
    ]),
    trigger('staggerList', [
      transition('* => *', [
        query(':enter', [
          style({ opacity: 0, transform: 'translateY(10px)' }),
          stagger(80, [
            animate('220ms ease-out', style({ opacity: 1, transform: 'translateY(0)' }))
          ])
        ], { optional: true })
      ])
    ])
  ]
})
export class PrioritesComponent implements OnInit, OnDestroy {
  // Observables pour les données et l'état
  priorites: Priorite[] = [];
  loading = new BehaviorSubject<boolean>(true);
  error = new BehaviorSubject<string | null>(null);
  displayedColumns: string[] = ['icone', 'nom', 'niveau', 'actions'];
  
  private subscription = new Subscription();

  constructor(
    private prioriteService: PrioriteService,
    private dialog: MatDialog,
    private notificationService: NotificationService
  ) {}

  ngOnInit(): void {
    this.loadPriorites();
  }

  loadPriorites(): void {
    this.loading.next(true);
    this.error.next(null);
    
    this.subscription.add(
      this.prioriteService.getAllPriorites().pipe(
        tap(data => {
          this.priorites = data;
          this.loading.next(false);
        }),
        catchError(error => {
          this.loading.next(false);
          this.error.next('Erreur lors du chargement des priorités');
          return of([]);
        })
      ).subscribe()
    );
  }

  deletePriorite(priorite: Priorite): void {
    const dialogRef = this.dialog.open(ConfirmDialogComponent, {
      width: '400px',
      panelClass: 'confirm-dialog-container'
    });
    
    const instance = dialogRef.componentInstance;
    instance.title = 'Supprimer la priorité';
    instance.message = `Voulez-vous vraiment supprimer la priorité "${priorite.nom}" ?`;
    
    this.subscription.add(
      dialogRef.afterClosed().subscribe(result => {
        if (result === true) {
          this.loading.next(true);
          
          this.subscription.add(
            this.prioriteService.deletePriorite(priorite.id!).pipe(
              tap(() => {
                this.notificationService.success('Priorité supprimée avec succès');
                this.loadPriorites();
              }),
              catchError(error => {
                this.loading.next(false);
                this.notificationService.error('Erreur lors de la suppression');
                return of(null);
              })
            ).subscribe()
          );
        }
      })
    );
  }

  trackById(index: number, item: Priorite): number {
    return item.id || index;
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
