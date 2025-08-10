import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class TicketsRefreshService {
  
  // Subject qui émettra un événement quand un ticket est créé ou modifié
  private ticketUpdated = new Subject<void>();
  
  // Observable que les composants peuvent écouter
  ticketUpdated$ = this.ticketUpdated.asObservable();
  
  // Méthode pour notifier qu'un ticket a été créé ou modifié
  refreshTickets(): void {
    this.ticketUpdated.next();
  }
}
