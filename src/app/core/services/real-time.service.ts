import { Injectable, OnDestroy, inject, effect } from '@angular/core';
import { Observable, Subject, BehaviorSubject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { io, Socket } from 'socket.io-client';
// Importer directement l'URL du serveur au lieu d'utiliser l'environnement
// puisque l'import dynamique ne fonctionne pas correctement
import { AuthService } from './auth.service';
import { NotificationService } from './notification.service';
import { Commentaire } from '../models/ticket.model';

// URL du serveur Socket.IO
const API_URL = 'http://localhost:3000';

export interface RealtimeEvent<T> {
  type: 'ticket' | 'comment' | 'user' | 'statut' | 'priorite' | 'custom';
  action: 'create' | 'update' | 'delete' | 'sync';
  data: T;
  userId: number;
  userRole: string;
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class RealTimeService implements OnDestroy {
  private socket: Socket | null = null;
  private destroy$ = new Subject<void>();
  private connectedSubject = new BehaviorSubject<boolean>(false);
  private authService = inject(AuthService);
  private notificationService = inject(NotificationService);
  
  // Variables pour gérer les erreurs de connexion
  private lastErrorNotification: Date | null = null;
  private errorNotificationThreshold = 30000; // 30 secondes entre les notifications
  private connectionAttempts = 0;

  // Observable public pour le statut de connexion
  public connected$ = this.connectedSubject.asObservable();

  // BehaviorSubject pour les événements en temps réel
  private ticketEventsSubject = new BehaviorSubject<RealtimeEvent<any> | null>(null);
  private commentEventsSubject = new BehaviorSubject<RealtimeEvent<any> | null>(null);
  private userEventsSubject = new BehaviorSubject<RealtimeEvent<any> | null>(null);
  private customEventsSubject = new BehaviorSubject<RealtimeEvent<any> | null>(null);

  // Observables publics pour les événements
  public ticketEvents$ = this.ticketEventsSubject.asObservable();
  public commentEvents$ = this.commentEventsSubject.asObservable();
  public userEvents$ = this.userEventsSubject.asObservable();
  public customEvents$ = this.customEventsSubject.asObservable();

  constructor() {
    // Utiliser un effect Angular pour réagir aux changements du signal isAuthenticated
    effect(() => {
      const isAuthenticated = this.authService.isAuthenticated();
      if (isAuthenticated) {
        this.connect();
      } else {
        this.disconnect();
      }
    });
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    this.disconnect();
  }

  /**
   * Établit la connexion Socket.IO avec le serveur
   */
  connect(): void {
    if (this.socket) {
      return; // Déjà connecté
    }

    // Récupérer l'utilisateur actuel
    const currentUser = this.authService.currentUser();

    // Vérifier si nous avons un utilisateur
    if (!currentUser) {
      console.error('Impossible de se connecter: utilisateur non authentifié');
      return;
    }
    
    // Utiliser l'ID de l'utilisateur comme information d'authentification
    const userInfo = {
      userId: currentUser.id,
      role: currentUser.role
    };

    // Créer l'instance Socket.IO avec les options d'authentification
    this.socket = io(API_URL, {
      auth: {
        // Utiliser uniquement les informations d'utilisateur pour l'authentification
        userId: currentUser.id,
        userRole: currentUser.role
      },
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 1000
    });

    // Gérer les événements de connexion
    this.socket.on('connect', () => {
      console.log('Socket.IO: Connecté au serveur');
      this.connectedSubject.next(true);
    });

    this.socket.on('disconnect', (reason) => {
      console.log(`Socket.IO: Déconnecté du serveur (${reason})`);
      this.connectedSubject.next(false);
    });

    this.socket.on('connect_error', (error) => {
      console.error('Socket.IO: Erreur de connexion', error);
      this.connectedSubject.next(false);
      this.connectionAttempts++;
      
      // Désactivation complète des notifications d'erreur
      // Aucune notification ne sera affichée
      
      // Après 3 tentatives, arrêter les essais de reconnexion
      if (this.connectionAttempts >= 3 && this.socket) {
        console.log('Socket.IO: Nombre maximal de tentatives atteint, arrêt des reconnexions');
        this.socket.io.opts.reconnection = false;
        // Forcer la déconnexion pour éviter de nouvelles tentatives
        this.disconnect();
      }
    });

    // S'abonner aux événements de tickets
    this.socket.on('ticket:create', (data) => {
      this.ticketEventsSubject.next({
        type: 'ticket',
        action: 'create',
        data,
        userId: data.userId,
        userRole: data.userRole,
        timestamp: new Date(data.timestamp)
      });
      
      // Notification pour la création d'un ticket
      this.notificationService.success(`Nouveau ticket créé: ${data.titre || '#' + data.id}`);
    });

    this.socket.on('ticket:update', (data) => {
      this.ticketEventsSubject.next({
        type: 'ticket',
        action: 'update',
        data,
        userId: data.userId,
        userRole: data.userRole,
        timestamp: new Date(data.timestamp)
      });
      
      // Notification pour la mise à jour d'un ticket
      this.notificationService.info(`Ticket #${data.id} mis à jour`);
    });

    this.socket.on('ticket:delete', (data) => {
      this.ticketEventsSubject.next({
        type: 'ticket',
        action: 'delete',
        data,
        userId: data.userId,
        userRole: data.userRole,
        timestamp: new Date(data.timestamp)
      });
      
      // Notification pour la suppression d'un ticket
      this.notificationService.warning(`Ticket #${data.id} supprimé`);
    });

    // S'abonner aux événements de commentaires
    this.socket.on('comment:create', (data) => {
      this.commentEventsSubject.next({
        type: 'comment',
        action: 'create',
        data,
        userId: data.userId,
        userRole: data.userRole,
        timestamp: new Date(data.timestamp)
      });
      
      // Notification pour nouveau commentaire
      this.notificationService.info(`Nouveau commentaire sur le ticket #${data.ticketId}`);
    });

    this.socket.on('comment:update', (data) => {
      this.commentEventsSubject.next({
        type: 'comment',
        action: 'update',
        data,
        userId: data.userId,
        userRole: data.userRole,
        timestamp: new Date(data.timestamp)
      });
    });

    this.socket.on('comment:delete', (data) => {
      this.commentEventsSubject.next({
        type: 'comment',
        action: 'delete',
        data,
        userId: data.userId,
        userRole: data.userRole,
        timestamp: new Date(data.timestamp)
      });
    });

    // S'abonner aux événements utilisateurs (présence, etc.)
    this.socket.on('user:online', (data) => {
      this.userEventsSubject.next({
        type: 'user',
        action: 'update',
        data,
        userId: data.userId,
        userRole: data.userRole,
        timestamp: new Date(data.timestamp)
      });
    });

    this.socket.on('user:offline', (data) => {
      this.userEventsSubject.next({
        type: 'user',
        action: 'update',
        data,
        userId: data.userId,
        userRole: data.userRole,
        timestamp: new Date(data.timestamp)
      });
    });
    
    // S'abonner aux événements personnalisés pour la synchronisation
    this.socket.on('custom:event', (data) => {
      console.log('Socket.IO: Événement personnalisé reçu', data);
      this.customEventsSubject.next({
        type: data.eventType || 'custom',
        action: data.action || 'sync',
        data: data.data,
        userId: data.userId,
        userRole: data.userRole,
        timestamp: new Date(data.timestamp)
      });
    });
    
    // S'abonner spécifiquement aux événements de statut et priorité
    this.socket.on('statut:sync', (data) => {
      console.log('Socket.IO: Événement de synchronisation de statut reçu', data);
      this.customEventsSubject.next({
        type: 'statut',
        action: 'sync',
        data: data.data,
        userId: data.userId,
        userRole: data.userRole,
        timestamp: new Date(data.timestamp)
      });
    });
    
    this.socket.on('priorite:sync', (data) => {
      console.log('Socket.IO: Événement de synchronisation de priorité reçu', data);
      this.customEventsSubject.next({
        type: 'priorite',
        action: 'sync',
        data: data.data,
        userId: data.userId,
        userRole: data.userRole,
        timestamp: new Date(data.timestamp)
      });
    });
  }

  /**
   * Ferme la connexion Socket.IO
   */
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
      this.connectedSubject.next(false);
    }
  }

  /**
   * Émet un événement de création/mise à jour de ticket
   * @param ticketId ID du ticket concerné
   * @param action Action effectuée (create, update, delete)
   * @param data Données du ticket
   */
  emitTicketEvent(ticketId: number, action: 'create' | 'update' | 'delete', data: any): void {
    if (!this.socket || !this.socket.connected) {
      console.warn('Socket.IO: Impossible d\'émettre un événement, non connecté');
      return;
    }

    const currentUser = this.authService.currentUser();
    
    if (!currentUser) {
      console.error('Utilisateur non authentifié');
      return;
    }

    this.socket.emit(`ticket:${action}`, {
      ticketId,
      data,
      userId: currentUser.id,
      userRole: currentUser.role,
      timestamp: new Date()
    });
  }

  /**
   * Émet un événement de création/mise à jour de commentaire
   * @param ticketId ID du ticket concerné
   * @param commentId ID du commentaire concerné
   * @param action Action effectuée (create, update, delete)
   * @param data Données du commentaire
   */
  emitCommentEvent(ticketId: number, commentId: number, action: 'create' | 'update' | 'delete', data: Commentaire): void {
    if (!this.socket || !this.socket.connected) {
      console.warn('Socket.IO: Impossible d\'émettre un événement, non connecté');
      return;
    }

    const currentUser = this.authService.currentUser();
    
    if (!currentUser) {
      console.error('Utilisateur non authentifié');
      return;
    }

    this.socket.emit(`comment:${action}`, {
      ticketId,
      commentId,
      data,
      userId: currentUser.id,
      userRole: currentUser.role,
      timestamp: new Date()
    });
  }

  /**
   * Rejoint une salle spécifique (par exemple, pour suivre un ticket spécifique)
   * @param room Nom de la salle (généralement 'ticket-{id}')
   */
  joinRoom(room: string): void {
    if (!this.socket || !this.socket.connected) {
      console.warn('Socket.IO: Impossible de rejoindre la salle, non connecté');
      return;
    }

    this.socket.emit('room:join', { room });
    console.log(`Socket.IO: Rejoindre la salle ${room}`);
  }

  /**
   * Quitte une salle spécifique
   * @param room Nom de la salle
   */
  leaveRoom(room: string): void {
    if (!this.socket || !this.socket.connected) {
      return;
    }

    this.socket.emit('room:leave', { room });
    console.log(`Socket.IO: Quitter la salle ${room}`);
  }

  /**
   * Vérifie si le service est connecté au serveur Socket.IO
   * @returns true si connecté, false sinon
   */
  isConnected(): boolean {
    return !!this.socket && this.socket.connected;
  }
  
  /**
   * Émet un événement personnalisé pour la synchronisation
   * @param eventType Type d'événement ('statut', 'priorite', etc.)
   * @param action Action ('sync', 'create', 'update', 'delete')
   * @param data Données à synchroniser
   */
  emitCustomEvent(eventType: string, action: string, data: any): void {
    if (!this.socket || !this.socket.connected) {
      console.warn('Socket.IO: Impossible d\'émettre un événement personnalisé, non connecté');
      return;
    }

    const currentUser = this.authService.currentUser();
    
    if (!currentUser) {
      console.error('Utilisateur non authentifié');
      return;
    }

    const eventName = `${eventType}:${action}`;
    console.log(`Socket.IO: Émission d'un événement personnalisé ${eventName}`, data);
    
    this.socket.emit(eventName, {
      eventType,
      action,
      data,
      userId: currentUser.id,
      userRole: currentUser.role,
      timestamp: new Date()
    });
  }
}
