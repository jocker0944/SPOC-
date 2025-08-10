import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { LoadingService } from './core/services/loading.service';
import { CommonModule } from '@angular/common';
import { SyncManagerComponent } from './core/components/sync-manager/sync-manager.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, MatProgressBarModule, CommonModule, SyncManagerComponent],
  template: `
    <div class="app-container">
      <div *ngIf="loadingService.loading()" class="loading-bar">
        <mat-progress-bar mode="indeterminate" color="primary"></mat-progress-bar>
      </div>
      <router-outlet></router-outlet>
      <app-sync-manager></app-sync-manager>
    </div>
  `,
  styles: [`
    .app-container {
      height: 100vh;
      display: flex;
      flex-direction: column;
    }
    
    .loading-bar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 1000;
    }
  `]
})
export class AppComponent {
  constructor(public loadingService: LoadingService) {}
}
