import { Routes, provideRouter, withPreloading, withViewTransitions } from '@angular/router';
import { authGuard } from './core/auth/auth.guard';
import { adminGuard } from './core/auth/admin.guard';
import { clientGuard } from './core/auth/client.guard';
import { agentGuard } from './core/auth/agent.guard';
// Responsable supprimé

import { OptimizedPreloadingStrategy } from './core/preloading/optimized-preloading-strategy';

export const routes: Routes = [
  // Route par défaut redirigeant vers la page d'authentification
  { path: '', redirectTo: '/auth/login', pathMatch: 'full' },
  
  // Routes d'authentification
  {
    path: 'auth',
    loadChildren: () => import('./core/auth/auth.routes').then(m => m.AUTH_ROUTES)
  },
  
  // Routes pour l'administrateur - avec garde spécifique aux administrateurs
  {
    path: 'admin',
    canActivate: [adminGuard],
    loadChildren: () => import('./features/admin/admin.routes').then(routes => routes.ADMIN_ROUTES),
    data: { preload: true }
  },
  
  // Routes pour le client - avec garde spécifique aux clients
  {
    path: 'client',
    canActivate: [clientGuard],
    loadChildren: () => import('./features/client/client.routes').then(m => m.CLIENT_ROUTES)
  },
  
  // Routes pour l'agent - avec garde spécifique aux agents
  {
    path: 'agent',
    canActivate: [agentGuard],
    loadChildren: () => import('./features/agent/agent.routes').then(m => m.AGENT_ROUTES)
  },
  
  // Routes pour le responsable supprimées
  
  // Page non trouvée
  { path: '**', redirectTo: '/auth/login' }
];

import { provideAnimations } from '@angular/platform-browser/animations';
import { ApplicationConfig } from '@angular/core';
import { httpProviders } from './core/providers/http-providers';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(
      routes,
      withPreloading(OptimizedPreloadingStrategy),
      withViewTransitions()
    ), 
    provideAnimations(),
    ...httpProviders
  ]
};
