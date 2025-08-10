import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule, ReactiveFormsModule, FormGroup, FormBuilder, Validators } from '@angular/forms';
import { TicketService } from '../../../core/services/ticket.service';
import { NotificationService } from '../../../core/services/notification.service';
import { LoadingService } from '../../../core/services/loading.service';
import { takeUntil } from 'rxjs/operators';
import { Subject } from 'rxjs';

@Component({
  selector: 'app-create-ticket-dialog',
  standalone: true,
  imports: [
    CommonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    FormsModule,
    ReactiveFormsModule
  ],
  template: `
    <h2 mat-dialog-title>Créer un nouveau ticket</h2>
    <div mat-dialog-content>
      <form [formGroup]="ticketForm">
        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Titre</mat-label>
          <input matInput formControlName="titre" required>
          <mat-error *ngIf="ticketForm.get('titre')?.hasError('required')">
            Le titre est requis
          </mat-error>
        </mat-form-field>

        <mat-form-field appearance="outline" class="full-width">
          <mat-label>Description</mat-label>
          <textarea matInput formControlName="description" rows="4"></textarea>
        </mat-form-field>

        <mat-form-field appearance="outline">
          <mat-label>Client</mat-label>
          <input matInput formControlName="client" required>
          <mat-error *ngIf="ticketForm.get('client')?.hasError('required')">
            Le client est requis
          </mat-error>
        </mat-form-field>

        <div class="form-row">
          <mat-form-field appearance="outline">
            <mat-label>Statut</mat-label>
            <mat-select formControlName="status" required>
              <mat-option value="open">
                <div class="status-option">
                  <span class="status-dot open"></span>
                  Ouvert
                </div>
              </mat-option>
              <mat-option value="assigned">
                <div class="status-option">
                  <span class="status-dot assigned"></span>
                  Assigné
                </div>
              </mat-option>
              <mat-option value="pending">
                <div class="status-option">
                  <span class="status-dot pending"></span>
                  En attente
                </div>
              </mat-option>
            </mat-select>
            <mat-error *ngIf="ticketForm.get('status')?.hasError('required')">
              Le statut est requis
            </mat-error>
          </mat-form-field>

          <mat-form-field appearance="outline">
            <mat-label>Priorité</mat-label>
            <mat-select formControlName="priority" required>
              <mat-option value="low">
                <div class="priority-option">
                  <span class="priority-dot low"></span>
                  Basse
                </div>
              </mat-option>
              <mat-option value="medium">
                <div class="priority-option">
                  <span class="priority-dot medium"></span>
                  Moyenne
                </div>
              </mat-option>
              <mat-option value="high">
                <div class="priority-option">
                  <span class="priority-dot high"></span>
                  Haute
                </div>
              </mat-option>
              <mat-option value="critical">
                <div class="priority-option">
                  <span class="priority-dot critical"></span>
                  Critique
                </div>
              </mat-option>
            </mat-select>
            <mat-error *ngIf="ticketForm.get('priority')?.hasError('required')">
              La priorité est requise
            </mat-error>
          </mat-form-field>
        </div>
      </form>
    </div>
    <div mat-dialog-actions align="end">
      <button mat-button (click)="onCancel()">Annuler</button>
      <button mat-raised-button color="primary" [disabled]="ticketForm.invalid" (click)="onSubmit()">
        Créer
      </button>
    </div>
  `,
  styles: [`
    .full-width {
      width: 100%;
    }
    
    .form-row {
      display: flex;
      gap: 16px;
    }
    
    mat-form-field {
      margin-bottom: 12px;
    }
    
    textarea {
      min-height: 100px;
    }
    
    .status-option, .priority-option {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    
    .status-dot, .priority-dot {
      display: inline-block;
      width: 10px;
      height: 10px;
      border-radius: 50%;
    }
    
    .status-dot.open {
      background-color: #4CAF50;
    }
    
    .status-dot.assigned {
      background-color: #00BCD4;
    }
    
    .status-dot.pending {
      background-color: #FFC107;
    }
    
    .priority-dot.low {
      background-color: #00BCD4;
    }
    
    .priority-dot.medium {
      background-color: #FFC107;
    }
    
    .priority-dot.high {
      background-color: #FF9800;
    }
    
    .priority-dot.critical {
      background-color: #F44336;
    }
    
    @media (max-width: 600px) {
      .form-row {
        flex-direction: column;
        gap: 0;
      }
    }
  `]
})
export class CreateTicketDialogComponent {
  private dialogRef = inject(MatDialogRef<CreateTicketDialogComponent>);
  private formBuilder = inject(FormBuilder);
  private ticketService = inject(TicketService);
  private notificationService = inject(NotificationService);
  private loadingService = inject(LoadingService);
  private destroy$ = new Subject<void>();
  
  ticketForm: FormGroup = this.formBuilder.group({
    titre: ['', Validators.required],
    description: [''],
    client: ['', Validators.required],
    status: ['open', Validators.required],
    priority: ['medium', Validators.required]
  });
  
  onCancel(): void {
    this.dialogRef.close();
  }
  
  onSubmit(): void {
    if (this.ticketForm.valid) {
      this.loadingService.startLoading();
      
      this.ticketService.createTicket(this.ticketForm.value)
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (response) => {
            this.loadingService.stopLoading();
            this.notificationService.success('Ticket créé avec succès');
            this.dialogRef.close(response);
          },
          error: (error) => {
            this.loadingService.stopLoading();
            console.error('Erreur lors de la création du ticket:', error);
            this.notificationService.error('Erreur lors de la création du ticket');
          }
        });
    }
  }
  
  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
