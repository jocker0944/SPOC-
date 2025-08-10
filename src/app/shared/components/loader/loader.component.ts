import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InitLoaderService } from '../../../core/services/init-loader.service';
import { trigger, state, style, transition, animate } from '@angular/animations';

@Component({
  selector: 'app-loader',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="loader-overlay" *ngIf="loading()" [@fadeInOut]>
      <div class="loader-container">
        <div class="loader-wrapper">
          <div class="loader">
            <div class="loader-circle"></div>
            <div class="loader-line-mask">
              <div class="loader-line"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .loader-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      background-color: rgba(255, 255, 255, 0.7);
      backdrop-filter: blur(2px);
      z-index: 9999;
    }
    
    .loader-container {
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    
    .loader-wrapper {
      display: flex;
      justify-content: center;
      align-items: center;
    }
    
    .loader {
      position: relative;
      width: 60px;
      height: 60px;
    }
    
    .loader-circle {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      box-shadow: inset 0 0 0 2px rgba(25, 165, 152, 0.1);
    }
    
    .loader-line-mask {
      position: absolute;
      left: 0;
      top: 0;
      width: 30px;
      height: 60px;
      overflow: hidden;
      transform-origin: 30px 30px;
      mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 1), rgba(0, 0, 0, 0));
      -webkit-mask-image: linear-gradient(to bottom, rgba(0, 0, 0, 1), rgba(0, 0, 0, 0));
      animation: rotate 1.2s infinite linear;
    }
    
    .loader-line {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      box-shadow: inset 0 0 0 2px rgba(37, 205, 176, 1);
    }
    
    @keyframes rotate {
      0% {
        transform: rotate(0deg);
      }
      100% {
        transform: rotate(360deg);
      }
    }
  `],
  animations: [
    trigger('fadeInOut', [
      state('void', style({
        opacity: 0
      })),
      transition('void <=> *', animate('200ms ease-in-out'))
    ])
  ]
})
export class LoaderComponent {
  // Accès au service de chargement initial uniquement
  constructor(private initLoaderService: InitLoaderService) {}
  
  // Signal pour afficher ou masquer le loader (uniquement au chargement initial)
  loading = this.initLoaderService.initialLoading;
}
