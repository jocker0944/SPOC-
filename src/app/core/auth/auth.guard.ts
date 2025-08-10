import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Garde d'authentification pour protéger les routes qui nécessitent une connexion
 * Ce garde vérifie simplement si l'utilisateur est authentifié.
 * Pour vérifier les autorisations spécifiques aux rôles, utilisez les gardes spécifiques:
 * - adminGuard
 * - clientGuard
 * - agentGuard
 */
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Vérifie si l'utilisateur est authentifié
  if (authService.isAuthenticated()) {
    // Récupère le rôle requis pour accéder à cette route
    const routeRole = route.data?.['role'] as 'administrateur' | 'client' | 'agent' | undefined;

    // Si aucun rôle spécifique n'est requis pour cette route ou si l'utilisateur a le rôle approprié
    if (!routeRole || authService.hasRole(routeRole)) {
      // Vérification supplémentaire pour éviter les accès croisés entre interfaces
      // Extrait le segment principal de l'URL pour vérifier qu'il correspond au rôle de l'utilisateur
      const urlSegments = state.url.split('/');
      const mainRoute = urlSegments.length > 1 ? urlSegments[1] : '';
      
      const user = authService.currentUser();
      if (user) {
        // Vérifie si la route correspond au rôle de l'utilisateur
        const roleRouteMap: Record<string, string> = {
          'administrateur': 'admin',
          'client': 'client',
          'agent': 'agent'
          // Rôle responsable supprimé
        };
        
        // Si la route principale ne correspond pas au rôle de l'utilisateur et n'est pas une route d'authentification
        const expectedRoute = roleRouteMap[user.role];
        if (mainRoute && mainRoute !== 'auth' && mainRoute !== expectedRoute) {
          console.warn(`Redirection de sécurité: tentative d'accès à ${state.url} par un utilisateur avec le rôle ${user.role}`);
          router.navigate([`/${expectedRoute}`]);
          return false;
        }
        return true;
      }
      return true;
    } else {
      // Redirection vers la page d'accueil appropriée selon le rôle
      const user = authService.currentUser();
      if (user) {
        const roleRouteMap: Record<string, string> = {
          'administrateur': 'admin',
          'client': 'client',
          'agent': 'agent'
          // Rôle responsable supprimé
        };
        const expectedRoute = roleRouteMap[user.role];
        console.warn(`Accès refusé: route ${state.url} nécessite le rôle ${routeRole}, utilisateur a ${user.role}`);
        router.navigate([`/${expectedRoute}`]);
      } else {
        router.navigate(['/auth/login']);
      }
      return false;
    }
  } else {
    // Redirection vers la page de connexion avec l'URL de retour
    console.warn(`Authentification requise pour accéder à ${state.url}`);
    router.navigate(['/auth/login'], { queryParams: { returnUrl: state.url } });
    return false;
  }
};
