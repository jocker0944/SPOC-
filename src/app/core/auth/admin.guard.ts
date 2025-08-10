import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Garde spécifique pour les routes administrateur
 * Empêche l'accès aux utilisateurs qui ne sont pas des administrateurs
 */
export const adminGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Vérifie si l'utilisateur est authentifié
  if (authService.isAuthenticated()) {
    // Vérifie si l'utilisateur a le rôle administrateur
    if (authService.hasRole('administrateur')) {
      return true;
    } else {
      // Redirige vers la page d'accueil correspondant au rôle de l'utilisateur
      const user = authService.currentUser();
      if (user) {
        console.warn(`Accès non autorisé: Un utilisateur avec le rôle '${user.role}' a tenté d'accéder à une route administrateur`);
        router.navigate([`/${user.role}`]);
      } else {
        router.navigate(['/auth/login']);
      }
      return false;
    }
  } else {
    // Redirection vers la page de connexion
    router.navigate(['/auth/login'], { queryParams: { returnUrl: state.url } });
    return false;
  }
};
