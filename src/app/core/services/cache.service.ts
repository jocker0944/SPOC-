import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';
import { tap } from 'rxjs/operators';

interface CacheContent {
  expiry: number;
  value: any;
}

/**
 * Service de mise en cache générique pour améliorer les performances
 * Permet de stocker temporairement les réponses des requêtes HTTP
 */
@Injectable({
  providedIn: 'root'
})
export class CacheService {
  private cache = new Map<string, CacheContent>();
  private readonly DEFAULT_MAX_AGE = 5 * 60 * 1000; // 5 minutes par défaut

  /**
   * Récupère une valeur en cache ou exécute la requête si non disponible
   * @param key Clé unique d'identification
   * @param fallback$ Observable à exécuter si la clé n'est pas en cache
   * @param maxAge Durée de validité du cache en millisecondes
   */
  get<T>(key: string, fallback$: Observable<T>, maxAge: number = this.DEFAULT_MAX_AGE): Observable<T> {
    const cached = this.cache.get(key);
    
    if (cached && cached.expiry > Date.now()) {
      return of(cached.value);
    }

    return fallback$.pipe(
      tap(value => {
        this.cache.set(key, {
          expiry: Date.now() + maxAge,
          value
        });
      })
    );
  }

  /**
   * Supprime une entrée spécifique du cache
   * @param key Clé à supprimer
   */
  remove(key: string): void {
    this.cache.delete(key);
  }

  /**
   * Supprime toutes les entrées du cache correspondant à un préfixe
   * @param prefix Préfixe des clés à supprimer
   */
  removeByPrefix(prefix: string): void {
    this.cache.forEach((_, key) => {
      if (key.startsWith(prefix)) {
        this.cache.delete(key);
      }
    });
  }

  /**
   * Vide complètement le cache
   */
  clear(): void {
    this.cache.clear();
  }
}
