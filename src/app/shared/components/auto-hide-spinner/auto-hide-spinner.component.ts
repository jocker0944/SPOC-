import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';

@Component({
  selector: 'app-auto-hide-spinner',
  standalone: true,
  imports: [CommonModule, MatProgressSpinnerModule],
  template: `
    <div class="spinner-container" [ngClass]="{'hidden': !visible}">
      <mat-spinner [diameter]="diameter"></mat-spinner>
      <p *ngIf="message">{{ message }}</p>
    </div>
  `,
  styles: [`
    .spinner-container {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 60px 0;
      opacity: 1;
      transition: opacity 0.5s ease-out;
    }
    
    .spinner-container.hidden {
      opacity: 0;
      pointer-events: none;
    }
    
    p {
      color: #666;
      margin-top: 8px;
      font-size: 16px;
    }
  `]
})
export class AutoHideSpinnerComponent implements OnInit {
  @Input() diameter: number = 40;
  @Input() message: string | null = null;
  @Input() autoHideMs: number = 800; // Temps en ms avant de masquer automatiquement
  
  visible = true;
  
  ngOnInit(): void {
    // Masquer automatiquement après le délai spécifié
    setTimeout(() => {
      this.visible = false;
    }, this.autoHideMs);
  }
}
