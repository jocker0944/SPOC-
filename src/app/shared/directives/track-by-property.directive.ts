import { Directive, Input, Host, Optional } from '@angular/core';
import { NgForOf } from '@angular/common';

/**
 * Directive qui ajoute automatiquement la fonction trackBy aux ngFor
 * pour améliorer les performances de rendu des listes
 * 
 * Exemple d'utilisation:
 * <div *ngFor="let item of items; trackByProperty: 'id'">{{ item.name }}</div>
 */
@Directive({
  selector: '[ngFor][trackByProperty]',
  standalone: true
})
export class TrackByPropertyDirective<T> {
  @Input() trackByProperty!: keyof T;

  constructor(@Host() @Optional() private ngFor: NgForOf<T>) {
    if (this.ngFor) {
      this.ngFor.ngForTrackBy = (index: number, item: T) => {
        return item ? (item as any)[this.trackByProperty] : index;
      };
    }
  }
}
