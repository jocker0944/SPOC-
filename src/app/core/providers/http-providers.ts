import { HTTP_INTERCEPTORS, provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';
import { Provider, EnvironmentProviders } from '@angular/core';
import { CacheInterceptor } from '../interceptors/cache.interceptor';

/**
 * Providers pour les intercepteurs HTTP de l'application
 * Centralisés pour faciliter la maintenance et optimiser le bundle
 */
export const httpProviders: (Provider | EnvironmentProviders)[] = [
  provideHttpClient(
    withInterceptorsFromDi()
  ),
  { 
    provide: HTTP_INTERCEPTORS, 
    useClass: CacheInterceptor, 
    multi: true 
  }
  // Vous pourriez ajouter d'autres intercepteurs ici (auth, error handling, etc.)
];
