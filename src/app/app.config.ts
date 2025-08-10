import { ApplicationConfig, importProvidersFrom, APP_INITIALIZER } from '@angular/core';
import { provideRouter, withComponentInputBinding, withViewTransitions } from '@angular/router';
import { routes } from './app.routes';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { provideHotToastConfig } from '@ngneat/hot-toast';
import { RealTimeService } from './core/services/real-time.service';
import { AuthService } from './core/services/auth.service';

// Fonction d'initialisation pour la synchronisation en temps réel
export function initRealTimeService(authService: AuthService, realTimeService: RealTimeService) {
  return () => {
    console.log('Initialisation du service de synchronisation en temps réel');
    // La connexion sera établie automatiquement lorsque l'utilisateur sera authentifié
    // via le système d'abonnement dans le service
    return Promise.resolve();
  };
}



export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes, withViewTransitions(), withComponentInputBinding()),
    provideAnimations(),
    provideHttpClient(withInterceptorsFromDi()),
    provideHotToastConfig({
      position: 'bottom-center',
      autoClose: true,
      theme: 'snackbar',
      iconTheme: {
        primary: '#3f51b5',
        secondary: '#ffffff',
      }
    }),
    { provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, useValue: { appearance: 'outline' } },
    // Initialiser le service de synchronisation au démarrage de l'application
    {
      provide: APP_INITIALIZER,
      useFactory: initRealTimeService,
      deps: [AuthService, RealTimeService],
      multi: true
    }
  ]
};
