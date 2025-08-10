import { Component, signal, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { MatSidenavModule } from '@angular/material/sidenav';
import { LoaderComponent } from '../../../shared/components/loader/loader.component';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatMenuModule } from '@angular/material/menu';
import { MatDividerModule } from '@angular/material/divider';
import { BreakpointObserver, Breakpoints } from '@angular/cdk/layout';
import { AuthService } from '../../../core/services/auth.service';
import { User } from '../../../core/models/user.model';
import { InitLoaderService } from '../../../core/services/init-loader.service';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [
    CommonModule,
    RouterModule,
    MatSidenavModule,
    MatToolbarModule,
    MatListModule,
    MatIconModule,
    MatButtonModule,
    MatMenuModule,
    MatDividerModule,
    LoaderComponent
  ],
  template: `
    <div class="admin-container">
      <!-- Indicateur de chargement global -->
      <app-loader></app-loader>
      <!-- Barre de navigation supérieure -->
      <mat-toolbar class="toolbar spoc-toolbar">
        <button
          mat-icon-button
          (click)="toggleSidenav()"
          aria-label="Bouton du menu"
        >
          <mat-icon>menu</mat-icon>
        </button>
        
        <span class="toolbar-title"> SPOC Technologies & Services</span>
        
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
            <div class="menu-section general-section">
              <h3 matSubheader class="menu-header general-header">Général</h3>
              <a mat-list-item routerLink="/admin/dashboard" routerLinkActive="active-link general-active" (click)="closeMobileMenu()">
                <mat-icon matListItemIcon class="general-icon icon-3d">space_dashboard</mat-icon>
                <span matListItemTitle>Tableau de bord</span>
              </a>
              <a mat-list-item routerLink="/admin/tickets" routerLinkActive="active-link general-active" (click)="closeMobileMenu()">
                <mat-icon matListItemIcon class="general-icon icon-3d">assignment</mat-icon>
                <span matListItemTitle>Tickets</span>
              </a>
            </div>
            
            <mat-divider></mat-divider>
            
            <div class="menu-section admin-section">
              <h3 matSubheader class="menu-header admin-header">Administration</h3>
              
              <a mat-list-item routerLink="/admin/departements" routerLinkActive="active-link admin-active" (click)="closeMobileMenu()">
                <mat-icon matListItemIcon class="admin-icon icon-3d">domain</mat-icon>
                <span matListItemTitle>Départements</span>
              </a>
              <a mat-list-item routerLink="/admin/etiquettes" routerLinkActive="active-link admin-active" (click)="closeMobileMenu()">
                <mat-icon matListItemIcon class="admin-icon icon-3d">sell</mat-icon>
                <span matListItemTitle>Étiquettes</span>
              </a>
              <a mat-list-item routerLink="/admin/statuts" routerLinkActive="active-link admin-active" (click)="closeMobileMenu()">
                <mat-icon matListItemIcon class="admin-icon icon-3d">assignment_turned_in</mat-icon>
                <span matListItemTitle>Statuts</span>
              </a>
              <a mat-list-item routerLink="/admin/priorites" routerLinkActive="active-link admin-active" (click)="closeMobileMenu()">
                <mat-icon matListItemIcon class="admin-icon icon-3d">low_priority</mat-icon>
                <span matListItemTitle>Priorités</span>
              </a>
              <a mat-list-item routerLink="/admin/utilisateurs" routerLinkActive="active-link admin-active" (click)="closeMobileMenu()">
                <mat-icon matListItemIcon class="admin-icon icon-3d">manage_accounts</mat-icon>
                <span matListItemTitle>Utilisateurs</span>
              </a>
              <a mat-list-item routerLink="/admin/roles" routerLinkActive="active-link admin-active" (click)="closeMobileMenu()">
                <mat-icon matListItemIcon class="admin-icon icon-3d">verified_user</mat-icon>
                <span matListItemTitle>Rôles utilisateurs</span>
              </a>
              <a mat-list-item routerLink="/admin/reglages" routerLinkActive="active-link admin-active" (click)="closeMobileMenu()">
                <mat-icon matListItemIcon class="admin-icon icon-3d">tune</mat-icon>
                <span matListItemTitle>Réglages</span>
              </a>
            </div>
          </mat-nav-list>
        </mat-sidenav>
        
        <!-- Contenu principal -->
        <mat-sidenav-content>
          <div class="content-container">
            <router-outlet></router-outlet>
          </div>
        </mat-sidenav-content>
      </mat-sidenav-container>
    </div>
  `,
  styles: [`
    .admin-container {
      display: flex;
      flex-direction: column;
      height: 100vh;
      background-color: #f5f7fa;
      background-image: linear-gradient(135deg, rgba(26, 43, 71, 0.02) 0%, rgba(37, 205, 176, 0.02) 100%);
    }
    
    .toolbar {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      z-index: 2;
    }
    
    .spoc-toolbar {
      background: linear-gradient(to right, #1a2b47, #25cdb0);
      color: white;
      box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
    }
    
    .toolbar-title {
      margin-left: 8px;
    }
    
    .spacer {
      flex: 1 1 auto;
    }
    
    .sidenav-container {
      flex: 1;
      margin-top: 64px;
    }
    
    mat-sidenav {
      width: 250px;
      background-color: #fff;
      border-right: none;
      box-shadow: 2px 0 5px rgba(0, 0, 0, 0.1);
    }
    
    .logo-container {
      display: flex;
      justify-content: center;
      padding: 16px 0;
    }
    
    .sidenav-logo {
      max-width: 150px;
    }
    
    .content-container {
      padding: 20px;
      height: calc(100vh - 64px);
      overflow-y: auto;
      background-color: #f5f7fa;
      background-image: linear-gradient(135deg, rgba(26, 43, 71, 0.02) 0%, rgba(37, 205, 176, 0.02) 100%);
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
    
    .admin-active {
      border-left-color: #25cdb0;
    }
    
    .admin-active .admin-icon {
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
    
    .admin-header {
      color: #25cdb0;
    }
    
    .general-icon {
      color: rgba(26, 43, 71, 0.7);
    }
    
    .admin-icon {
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
    
    .menu-section a:hover .admin-icon {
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
  `]
})
export class AdminLayoutComponent {
  private authService = inject(AuthService);
  private breakpointObserver = inject(BreakpointObserver);
  private initLoaderService = inject(InitLoaderService);
  
  // Signal pour vérifier si on est sur un écran mobile
  isHandset = signal<boolean>(false);
  
  // États pour le menu et la vue mobile
  isMenuOpen = true;
  isMobileView = false;
  
  // Récupération de l'utilisateur actuel
  currentUser = this.authService.currentUser;
  
  constructor() {
    // Observer pour les changements de breakpoint (responsive)
    this.breakpointObserver
      .observe([Breakpoints.Small, Breakpoints.XSmall])
      .subscribe(result => {
        this.isMobileView = result.matches;
        this.isHandset.set(result.matches);
        if (this.isMobileView) {
          this.isMenuOpen = false;
        } else {
          this.isMenuOpen = true;
        }
      });
  }
  
  // Méthode pour afficher/masquer le menu latéral
  toggleSidenav(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }
  
  // Ferme le menu en mode mobile
  closeMobileMenu(): void {
    if (this.isMobileView) {
      this.isMenuOpen = false;
    }
  }
  
  // Méthode pour se déconnecter
  logout(): void {
    this.authService.logout();
  }
}
