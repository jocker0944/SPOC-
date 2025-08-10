import { PreloadingStrategy, Route } from '@angular/router';
import { Observable, of } from 'rxjs';
import { Injectable } from '@angular/core';

/**
 * Stratégie de préchargement optimisée qui précharge seulement
 * les modules marqués avec data.preload = true
 * 
 * Usage dans les routes:
 * { 
 *   path: 'admin', 
 *   loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule),
 *   data: { preload: true } 
 * }
 */
@Injectable({ providedIn: 'root' })
export class OptimizedPreloadingStrategy implements PreloadingStrategy {
  preload(route: Route, load: () => Observable<any>): Observable<any> {
    // Ne précharge que les routes avec data.preload = true
    return route.data?.['preload'] === true ? load() : of(null);
  }
}
