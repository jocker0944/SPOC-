import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpResponse } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';
import { CacheService } from '../services/cache.service';

/**
 * Intercepteur HTTP qui met en cache les requêtes GET
 * Améliore les performances en évitant les requêtes redondantes
 */
@Injectable()
export class CacheInterceptor implements HttpInterceptor {
  private readonly CACHEABLE_URL_PATTERNS = [
    '/api/statuts',
    '/api/priorites',
    '/api/departements',
    '/api/etiquettes'
  ];

  constructor(private cacheService: CacheService) {}

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    // Ne mettre en cache que les requêtes GET
    if (req.method !== 'GET') {
      return next.handle(req);
    }

    // Vérifier si l'URL est à mettre en cache
    const isCacheable = this.CACHEABLE_URL_PATTERNS.some(pattern => 
      req.url.includes(pattern));
    
    if (!isCacheable) {
      return next.handle(req);
    }

    // Créer une clé unique pour la requête
    const cacheKey = this.createCacheKey(req);

    // Utiliser le service de cache pour gérer la mise en cache
    return this.cacheService.get<HttpEvent<any>>(
      cacheKey,
      next.handle(req).pipe(
        tap(event => {
          // Ne pas faire d'action supplémentaire ici car get() s'occupe du stockage
        })
      ),
      // 2 minutes de cache pour ces données de référence
      2 * 60 * 1000
    );
  }

  /**
   * Crée une clé unique pour la requête HTTP
   */
  private createCacheKey(req: HttpRequest<any>): string {
    return `${req.method}:${req.url}:${JSON.stringify(req.params.toString())}`;
  }
}
