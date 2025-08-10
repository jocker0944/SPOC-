import { Component, inject, signal, OnInit, OnDestroy, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { MatTooltipModule } from '@angular/material/tooltip';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { AuthService } from '../../core/services/auth.service';
import { LoadingService } from '../../core/services/loading.service';
import { User } from '../../core/models/user.model';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

export interface MenuItem {
  label: string;
  icon: string;
  route: string;
  permission?: string;
  section?: 'general' | 'role';
}

export interface MenuSection {
  title: string;
  items: MenuItem[];
  type: 'general' | 'role';
}

@Component({
  selector: 'app-base-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatToolbarModule,
    MatMenuModule,
    MatDividerModule,
    MatTooltipModule
  ],
  template: `
    <div class="layout-container">
      <!-- Indicateur de chargement global -->
      <div class="loader-overlay" *ngIf="isLoading()">
        <div class="loader-spinner">
          <div class="spinner"></div>
        </div>
      </div>
      
      <!-- Barre de navigation supérieure -->
      <mat-toolbar class="toolbar spoc-toolbar">
        <button
          mat-icon-button
          (click)="toggleMenu()"
          aria-label="Bouton du menu"
        >
          <mat-icon>menu</mat-icon>
        </button>
        
        <span class="toolbar-title">{{ toolbarTitle }}</span>
        
        <span class="spacer"></span>
        
        <!-- Menu utilisateur -->
        <button mat-icon-button [matMenuTriggerFor]="userMenu" aria-label="Menu utilisateur">
          <mat-icon>account_circle</mat-icon>
        </button>
        <mat-menu #userMenu="matMenu">
          <div class="user-header" mat-menu-item disabled>
            <mat-icon>person</mat-icon>
            <span>{{ currentUser()?.prenom }} {{ currentUser()?.nom }}</span>
          </div>
          <mat-divider></mat-divider>
          <button mat-menu-item (click)="logout()">
            <mat-icon>exit_to_app</mat-icon>
            <span>Déconnexion</span>
          </button>
        </mat-menu>
      </mat-toolbar>
      
      <!-- Menu latéral et contenu principal -->
      <mat-sidenav-container class="sidenav-container">
        <mat-sidenav
          #sidenav
          [mode]="isHandset() ? 'over' : 'side'"
          [opened]="isMenuOpen"
          [fixedInViewport]="true"
          fixedTopGap="64"
        >
          <div class="logo-container" *ngIf="isHandset()">
            <img src="assets/img/logo-spoc.png" alt="Logo SPOC" class="sidenav-logo" onerror="this.src='assets/img/logo-placeholder.png'">
          </div>
          
          <!-- Menu de navigation -->
          <mat-nav-list>
            <ng-container *ngFor="let section of menuSections">
              <!-- En-tête de section -->
              <div class="menu-header" [ngClass]="section.type + '-header'">
                {{ section.title }}
              </div>
              
              <!-- Items de menu -->
              <div class="menu-section">
                <a 
                  *ngFor="let item of section.items"
                  mat-list-item 
                  [routerLink]="item.route" 
                  routerLinkActive="active-link"
                  [ngClass]="section.type + '-active'"
                  (click)="closeMobileMenu()"
                >
                  <mat-icon 
                    matListItemIcon 
                    [ngClass]="[section.type + '-icon', 'icon-3d']"
                  >
                    {{ item.icon }}
                  </mat-icon>
                  <span matListItemTitle>{{ item.label }}</span>
                </a>
              </div>
              
              <mat-divider *ngIf="section !== menuSections[menuSections.length - 1]"></mat-divider>
            </ng-container>
          </mat-nav-list>
        </mat-sidenav>
        
        <!-- Contenu principal -->
        <mat-sidenav-content class="content-container">
          <router-outlet></router-outlet>
        </mat-sidenav-content>
      </mat-sidenav-container>
    </div>
  `,
  styles: [`
    .layout-container {
      height: 100vh;
      overflow: hidden;
    }
    
    .loader-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(255, 255, 255, 0.8);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 9999;
    }
    
    .loader-spinner {
      display: flex;
      justify-content: center;
      align-items: center;
    }
    
    .spinner {
      width: 50px;
      height: 50px;
      border: 4px solid #f3f3f3;
      border-top: 4px solid #25cdb0;
      border-radius: 50%;
      animation: spin 1s linear infinite;
    }
    
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    
    .spoc-toolbar {
      background: linear-gradient(135deg, #1a2b47 0%, #25cdb0 100%);
      color: white;
      position: fixed;
      top: 0;
      z-index: 1000;
      box-shadow: 0 2px 8px rgba(0,0,0,0.15);
    }
    
    .toolbar-title {
      font-size: 1.2rem;
      font-weight: 500;
      letter-spacing: 0.5px;
    }
    
    .spacer {
      flex: 1 1 auto;
    }
    
    .sidenav-container {
      height: 100vh;
      margin-top: 64px;
    }
    
    .content-container {
      padding: 20px;
      height: calc(100vh - 64px);
      overflow-y: auto;
      background-color: #f8f9fa;
    }
    
    .logo-container {
      padding: 16px;
      text-align: center;
      border-bottom: 1px solid rgba(0,0,0,0.12);
      margin-bottom: 8px;
    }
    
    .sidenav-logo {
      max-width: 120px;
      height: auto;
    }
    
    .active-link {
      background-color: rgba(26, 43, 71, 0.05);
      border-left-width: 3px;
      border-left-style: solid;
    }
    
    .general-active {
      border-left-color: #1a2b47;
    }
    
    .general-active .general-icon {
      color: #1a2b47;
    }
    
    .role-active {
      border-left-color: #25cdb0;
    }
    
    .role-active .role-icon {
      color: #25cdb0;
    }
    
    .menu-header {
      font-size: 14px;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      padding: 16px 16px 8px;
    }
    
    .general-header {
      color: #1a2b47;
    }
    
    .role-header {
      color: #25cdb0;
    }
    
    .general-icon {
      color: rgba(26, 43, 71, 0.7);
    }
    
    .role-icon {
      color: rgba(37, 205, 176, 0.7);
    }
    
    .icon-3d {
      font-size: 22px;
      transform: perspective(40px) rotateY(-10deg);
      filter: drop-shadow(2px 2px 1px rgba(0,0,0,0.2));
      transition: all 0.3s ease;
    }
    
    a:hover .icon-3d {
      transform: perspective(40px) rotateY(0deg) translateZ(5px);
      filter: drop-shadow(3px 3px 2px rgba(0,0,0,0.15));
    }
    
    .active-link .icon-3d {
      transform: perspective(40px) rotateY(0deg) translateZ(8px);
      filter: drop-shadow(3px 3px 3px rgba(0,0,0,0.25));
    }
    
    .menu-section a:hover .general-icon {
      color: #1a2b47;
    }
    
    .menu-section a:hover .role-icon {
      color: #25cdb0;
    }
    
    .user-header {
      display: flex;
      align-items: center;
      padding: 8px 16px;
    }
    
    .user-header mat-icon {
      margin-right: 8px;
    }
    
    /* Styles responsifs pour les petits écrans */
    @media (max-width: 768px) {
      .toolbar-title {
        font-size: 1rem;
      }
      
      .sidenav-container {
        margin-top: 56px;
      }
      
      .content-container {
        padding: 12px;
        height: calc(100vh - 56px);
      }
    }
    
    @media (max-width: 480px) {
      .toolbar-title {
        font-size: 0.9rem;
      }
      
      .content-container {
        padding: 8px;
      }
    }
  `]
})
export class BaseLayoutComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private breakpointObserver = inject(BreakpointObserver);
  private authService = inject(AuthService);
  private loadingService = inject(LoadingService);
  
  @Input() toolbarTitle: string = 'SPOC Technologies & Services';
  @Input() menuSections: MenuSection[] = [];
  
  // Propriété pour vérifier si on est sur un écran mobile
  private _isHandset = signal<boolean>(false);
  
  // Méthode pour accéder à l'état mobile
  isHandset(): boolean {
    return this._isHandset();
  }
  
  // États pour le menu et la vue mobile
  isMenuOpen = true;
  isMobileView = false;
  
  // Subject pour la gestion des souscriptions
  private destroyed$ = new Subject<void>();
  
  // Récupération de l'utilisateur actuel
  currentUser = this.authService.currentUser;
  
  // Méthode pour vérifier si le chargement est en cours
  isLoading(): boolean {
    return this.loadingService.loading();
  }
  
  ngOnInit() {
    // Observer pour les changements de breakpoint (responsive)
    this.breakpointObserver
      .observe([Breakpoints.Small, Breakpoints.XSmall])
      .pipe(takeUntil(this.destroyed$))
      .subscribe(result => {
        this.isMobileView = result.matches;
        this._isHandset.set(result.matches);
        if (this.isMobileView) {
          this.isMenuOpen = false;
        } else {
          this.isMenuOpen = true;
        }
      });
  }
  
  ngOnDestroy() {
    this.destroyed$.next();
    this.destroyed$.complete();
  }
  
  // Méthode pour afficher/masquer le menu latéral
  toggleMenu() {
    this.isMenuOpen = !this.isMenuOpen;
  }
  
  // Ferme le menu en mode mobile
  closeMobileMenu() {
    if (this.isMobileView) {
      this.isMenuOpen = false;
    }
  }
  
  // Méthode pour déconnecter l'utilisateur
  logout() {
    this.authService.logout();
  }
}
