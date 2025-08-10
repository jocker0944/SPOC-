import { Injectable, inject } from '@angular/core';
import { Router, NavigationExtras } from '@angular/router';
import { AuthService } from './auth.service';

/**
 * Service de navigation sécurisée pour éviter les mauvaises redirections entre interfaces
 */
@Injectable({
  providedIn: 'root'
})
export class SecureNavigationService {
  // Utilisation de inject() pour éviter les dépendances circulaires
  private router = inject(Router);
  private authService = inject(AuthService);

  /**
   * Vérifie si une route est valide pour le rôle de l'utilisateur actuel
   * @param route Route à vérifier (sans le "/" initial)
   * @returns boolean indiquant si la route est valide
   */
  private isRouteValidForCurrentRole(route: string): boolean {
    const user = this.authService.currentUser();
    if (!user) return false;

    // Extrait la première partie de la route (ex: "client", "agent", "admin")
    const mainRoute = route.split('/')[0];

    // Vérifie si la route principale correspond au rôle de l'utilisateur
    switch (user.role) {
      case 'client':
        return mainRoute === 'client';
      case 'agent':
        return mainRoute === 'agent';
      case 'administrateur':
        return mainRoute === 'admin';
      default:
        return false;
    }
  }

  /**
   * Obtient la route racine appropriée pour le rôle de l'utilisateur
   * @returns La route racine sécurisée pour l'utilisateur actuel
   */
  private getSecureRootRoute(): string {
    const user = this.authService.currentUser();
    if (!user) return '/auth/login';

    switch (user.role) {
      case 'client':
        return '/client';
      case 'agent':
        return '/agent';
      case 'administrateur':
        return '/admin';
      default:
        return '/auth/login';
    }
  }

  /**
   * Navigue vers la route spécifiée en vérifiant qu'elle est valide pour le rôle de l'utilisateur
   * @param route La route demandée
   * @param extras Options de navigation supplémentaires
   * @returns Une promesse indiquant si la navigation a réussi
   */
  public navigateTo(route: string, extras?: NavigationExtras): Promise<boolean> {
    // Retire le / initial si présent pour la vérification
    const routeToCheck = route.startsWith('/') ? route.substring(1) : route;

    // Vérifie si l'utilisateur est authentifié
    if (!this.authService.isAuthenticated()) {
      console.warn('Tentative d\'accès à une route protégée sans authentification');
      return this.router.navigate(['/auth/login'], { 
        queryParams: { returnUrl: route },
        ...extras 
      });
    }

    // Si la route est valide pour le rôle, permet la navigation
    if (this.isRouteValidForCurrentRole(routeToCheck)) {
      return this.router.navigate([route], extras);
    } 
    // Sinon, redirige vers la page appropriée
    else {
      console.warn(`Tentative d'accès à une route non autorisée: ${route}`);
      const secureRoute = this.getSecureRootRoute();
      return this.router.navigate([secureRoute], extras);
    }
  }

  /**
   * Navigue vers la page d'accueil appropriée en fonction du rôle de l'utilisateur
   * @param extras Options de navigation supplémentaires
   * @returns Une promesse indiquant si la navigation a réussi
   */
  public navigateToHome(extras?: NavigationExtras): Promise<boolean> {
    const secureRoute = this.getSecureRootRoute();
    return this.router.navigate([secureRoute], extras);
  }

  /**
   * Navigue vers la liste des tickets appropriée en fonction du rôle de l'utilisateur
   * @param extras Options de navigation supplémentaires
   * @returns Une promesse indiquant si la navigation a réussi
   */
  public navigateToTickets(extras?: NavigationExtras): Promise<boolean> {
    const user = this.authService.currentUser();
    if (!user) return this.router.navigate(['/auth/login'], extras);

    switch (user.role) {
      case 'client':
        return this.router.navigate(['/client/tickets'], extras);
      case 'agent':
        return this.router.navigate(['/agent/tickets'], extras);
      case 'administrateur':
        return this.router.navigate(['/admin/tickets'], extras);
      default:
        return this.router.navigate(['/auth/login'], extras);
    }
  }

  /**
   * Navigue vers les détails d'un ticket en fonction du rôle de l'utilisateur
   * @param ticketId Identifiant du ticket
   * @param extras Options de navigation supplémentaires
   * @returns Une promesse indiquant si la navigation a réussi
   */
  public navigateToTicketDetail(ticketId: number | string, extras?: NavigationExtras): Promise<boolean> {
    const user = this.authService.currentUser();
    if (!user) return this.router.navigate(['/auth/login'], extras);

    switch (user.role) {
      case 'client':
        return this.router.navigate([`/client/tickets/${ticketId}`], extras);
      case 'agent':
        return this.router.navigate([`/agent/tickets/${ticketId}`], extras);
      case 'administrateur':
        return this.router.navigate([`/admin/tickets/${ticketId}`], extras);
      default:
        return this.router.navigate(['/auth/login'], extras);
    }
  }

  /**
   * Navigue vers le formulaire d'édition d'un ticket en fonction du rôle de l'utilisateur
   * @param ticketId Identifiant du ticket (optionnel, si null c'est une création)
   * @param extras Options de navigation supplémentaires
   * @returns Une promesse indiquant si la navigation a réussi
   */
  public navigateToTicketForm(ticketId?: number | string, extras?: NavigationExtras): Promise<boolean> {
    const user = this.authService.currentUser();
    if (!user) return this.router.navigate(['/auth/login'], extras);

    // Pour la création d'un ticket
    if (!ticketId) {
      switch (user.role) {
        case 'client':
          return this.router.navigate(['/client/tickets/new'], extras);
        case 'administrateur':
          return this.router.navigate(['/admin/tickets/new'], extras);
        case 'agent':
          // Les agents ne devraient pas pouvoir créer de tickets, redirigez-les vers leur liste
          console.warn('Un agent a essayé de créer un ticket, ce qui n\'est pas autorisé.');
          return this.router.navigate(['/agent/tickets'], extras);
        default:
          return this.router.navigate(['/auth/login'], extras);
      }
    } 
    // Pour l'édition d'un ticket
    else {
      switch (user.role) {
        case 'client':
          // Les clients ne peuvent pas éditer les tickets, seulement les consulter
          return this.router.navigate([`/client/tickets/${ticketId}`], extras);
        case 'agent':
          return this.router.navigate([`/agent/tickets/${ticketId}/edit`], extras);
        case 'administrateur':
          return this.router.navigate([`/admin/tickets/${ticketId}/edit`], extras);
        default:
          return this.router.navigate(['/auth/login'], extras);
      }
    }
  }

  /**
   * Navigue vers les paramètres du compte en fonction du rôle de l'utilisateur
   * @param extras Options de navigation supplémentaires
   * @returns Une promesse indiquant si la navigation a réussi
   */
  public navigateToAccountSettings(extras?: NavigationExtras): Promise<boolean> {
    const user = this.authService.currentUser();
    if (!user) return this.router.navigate(['/auth/login'], extras);

    switch (user.role) {
      case 'client':
        return this.router.navigate(['/client/account-settings'], extras);
      case 'agent':
        return this.router.navigate(['/agent/account-settings'], extras);
      case 'administrateur':
        return this.router.navigate(['/admin/reglages'], extras);
      default:
        return this.router.navigate(['/auth/login'], extras);
    }
  }
}
