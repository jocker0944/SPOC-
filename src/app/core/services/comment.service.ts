import { Injectable, OnDestroy, inject } from '@angular/core';
import { BehaviorSubject, Observable, Subject, of } from 'rxjs';
import { delay, map, takeUntil, tap } from 'rxjs/operators';
import { Commentaire } from '../models/ticket.model';
import { AuthService } from './auth.service';
import { RealTimeService } from './real-time.service';

/**
 * Service de gestion des commentaires avec actualisation automatique
 * Permet le partage d'état entre différents utilisateurs/instances
 */
@Injectable({
  providedIn: 'root'
})
export class CommentService implements OnDestroy {
  private destroy$ = new Subject<void>();
  
  // Map des sujets de commentaires par ID de ticket
  private commentSubjects = new Map<number, BehaviorSubject<Commentaire[]>>();
  
  // Service d'authentification pour obtenir l'utilisateur connecté
  private authService = inject(AuthService);
  
  // Service de synchronisation en temps réel
  private realTimeService = inject(RealTimeService);
  
  // Commentaires simulés pour le démo
  private simulatedComments: { [key: number]: Commentaire[] } = {
    // Ticket #1
    1: [
      {
        id: 101,
        ticketId: 1,
        contenu: "J'ai reçu l'assignation de ce ticket. Je vais commencer par analyser le problème de connexion fibre optique. Pouvez-vous me confirmer les détails techniques du client ?",
        dateCreation: new Date('2025-08-08T09:15:00'),
        utilisateurId: 3, // Martin (agent assigné)
        utilisateurNom: "Martin",
        utilisateurRole: "agent"
      },
      {
        id: 102,
        ticketId: 1,
        contenu: "Bonjour Martin, merci pour votre prise en charge. Le client signale des coupures intermittentes depuis hier soir. Il s'agit d'une connexion fibre 1Gb/s. Pouvez-vous effectuer un diagnostic à distance ?",
        dateCreation: new Date('2025-08-08T09:30:00'),
        utilisateurId: 1, // Administrateur
        utilisateurNom: "Admin SPOC",
        utilisateurRole: "administrateur"
      },
      {
        id: 103,
        ticketId: 1,
        contenu: "Diagnostic effectué. Je détecte des pertes de signal sur la ligne. Le problème semble venir du boîtier ONT. Je vais programmer une intervention sur site pour demain matin. Faut-il prévenir le client ?",
        dateCreation: new Date('2025-08-08T10:45:00'),
        utilisateurId: 3, // Martin (agent assigné)
        utilisateurNom: "Martin",
        utilisateurRole: "agent"
      },
      {
        id: 104,
        ticketId: 1,
        contenu: "Parfait, merci pour le diagnostic rapide. Oui, contactez le client pour planifier l'intervention. Préférez un créneau matinal si possible. Tenez-moi informé de l'évolution.",
        dateCreation: new Date('2025-08-08T11:00:00'),
        utilisateurId: 1, // Administrateur
        utilisateurNom: "Admin SPOC",
        utilisateurRole: "administrateur"
      }
    ],
    // Ticket #2
    2: [
      {
        id: 201,
        ticketId: 2,
        contenu: "Martin, j'ai besoin de votre expertise pour cette demande d'installation fibre. Le client souhaite une installation rapide. Pouvez-vous évaluer la faisabilité technique ?",
        dateCreation: new Date('2025-08-07T14:30:00'),
        utilisateurId: 1, // Administrateur
        utilisateurNom: "Admin SPOC",
        utilisateurRole: "administrateur"
      },
      {
        id: 202,
        ticketId: 2,
        contenu: "Bonjour, j'ai consulté le dossier technique. L'adresse est éligible et le raccordement est possible. Je peux programmer l'installation pour demain après-midi. Faut-il contacter le client pour confirmer sa disponibilité ?",
        dateCreation: new Date('2025-08-07T15:15:00'),
        utilisateurId: 3, // Martin (agent assigné)
        utilisateurNom: "Martin",
        utilisateurRole: "agent"
      },
      {
        id: 203,
        ticketId: 2,
        contenu: "Excellent ! Oui, contactez le client pour confirmer le créneau de demain après-midi. Préparez également le matériel nécessaire. Merci pour votre réactivité sur ce dossier prioritaire.",
        dateCreation: new Date('2025-08-07T15:45:00'),
        utilisateurId: 1, // Administrateur
        utilisateurNom: "Admin SPOC",
        utilisateurRole: "administrateur"
      },
      {
        id: 204,
        ticketId: 2,
        contenu: "Parfait, j'ai contacté le client qui confirme sa disponibilité pour demain 14h-17h. J'ai préparé le kit d'installation et vérifié l'outillage. L'intervention est planifiée et confirmée.",
        dateCreation: new Date('2025-08-07T16:20:00'),
        utilisateurId: 3, // Martin (agent assigné)
        utilisateurNom: "Martin",
        utilisateurRole: "agent"
      }
    ],
    // Ticket #3
    3: [
      {
        id: 301,
        ticketId: 3,
        contenu: "Martin, nous avons une réclamation débit sur ce ticket. Le client signale des performances très en dessous de son abonnement 1Gb/s. Pouvez-vous effectuer une analyse complète de la ligne ?",
        dateCreation: new Date('2025-08-06T10:15:00'),
        utilisateurId: 1, // Administrateur
        utilisateurNom: "Admin SPOC",
        utilisateurRole: "administrateur"
      },
      {
        id: 302,
        ticketId: 3,
        contenu: "Bonjour, j'ai lancé les tests de débit depuis notre plateforme. Je constate effectivement des valeurs anormalement basses : seulement 150 Mb/s en download. Je vais analyser la qualité du signal optique.",
        dateCreation: new Date('2025-08-06T10:45:00'),
        utilisateurId: 3, // Martin (agent assigné)
        utilisateurNom: "Martin",
        utilisateurRole: "agent"
      },
      {
        id: 303,
        ticketId: 3,
        contenu: "Merci pour ces premiers éléments. 150 Mb/s pour un abonnement 1Gb/s, c'est effectivement problématique. Que révèle l'analyse du signal optique ? Y a-t-il des pertes importantes ?",
        dateCreation: new Date('2025-08-06T11:30:00'),
        utilisateurId: 1, // Administrateur
        utilisateurNom: "Admin SPOC",
        utilisateurRole: "administrateur"
      },
      {
        id: 304,
        ticketId: 3,
        contenu: "L'analyse révèle des pertes optiques de -28 dBm, ce qui est limite. Je soupçonne un problème sur la jarretière optique ou le connecteur. Je vais programmer une intervention pour vérifier et remplacer si nécessaire.",
        dateCreation: new Date('2025-08-06T12:00:00'),
        utilisateurId: 3, // Martin (agent assigné)
        utilisateurNom: "Martin",
        utilisateurRole: "agent"
      },
      {
        id: 305,
        ticketId: 3,
        contenu: "Parfait diagnostic ! Programmez l'intervention dès que possible. C'est un client professionnel, la résolution est prioritaire. Tenez-moi informé de l'évolution après l'intervention.",
        dateCreation: new Date('2025-08-06T12:15:00'),
        utilisateurId: 1, // Administrateur
        utilisateurNom: "Admin SPOC",
        utilisateurRole: "administrateur"
      }
    ],
    // Ticket #5
    5: [
      {
        id: 501,
        ticketId: 5,
        contenu: "Bonjour Martin, j'ai assigné ce ticket de box défectueuse à votre équipe. Le client signale que sa box ne s'allume plus depuis ce matin. Pouvez-vous effectuer un diagnostic ?",
        dateCreation: new Date('2025-08-08T08:30:00'),
        utilisateurId: 1, // Administrateur
        utilisateurNom: "Admin SPOC",
        utilisateurRole: "administrateur"
      },
      {
        id: 502,
        ticketId: 5,
        contenu: "Bonjour, j'ai bien reçu l'assignation. Je vais commencer par vérifier l'état de la box à distance. Avez-vous des informations sur le modèle de la box et la date de dernière utilisation ?",
        dateCreation: new Date('2025-08-08T08:45:00'),
        utilisateurId: 3, // Martin (agent assigné)
        utilisateurNom: "Martin",
        utilisateurRole: "agent"
      },
      {
        id: 503,
        ticketId: 5,
        contenu: "Il s'agit d'une Livebox 6 installée il y a 6 mois. Le client indique qu'elle fonctionnait parfaitement hier soir. Aucune coupure de courant signalée dans le secteur.",
        dateCreation: new Date('2025-08-08T09:00:00'),
        utilisateurId: 1, // Administrateur
        utilisateurNom: "Admin SPOC",
        utilisateurRole: "administrateur"
      },
      {
        id: 504,
        ticketId: 5,
        contenu: "Merci pour les détails. J'ai effectué un test de connectivité - la box n'est plus visible sur le réseau. Cela confirme un problème matériel. Je vais programmer un échange de box. Faut-il prévoir un rendez-vous avec le client ?",
        dateCreation: new Date('2025-08-08T09:20:00'),
        utilisateurId: 3, // Martin (agent assigné)
        utilisateurNom: "Martin",
        utilisateurRole: "agent"
      },
      {
        id: 505,
        ticketId: 5,
        contenu: "Parfait pour le diagnostic. Oui, contactez le client pour planifier l'échange. Proposez-lui un créneau cet après-midi si possible, c'est prioritaire. Merci pour votre réactivité Martin !",
        dateCreation: new Date('2025-08-08T09:35:00'),
        utilisateurId: 1, // Administrateur
        utilisateurNom: "Admin SPOC",
        utilisateurRole: "administrateur"
      }
    ],
    // Ticket #4
    4: [
      {
        id: 401,
        ticketId: 4,
        contenu: "Martin, j'ai une demande d'information sur nos offres fibre. Le client semble intéressé par une souscription. Pouvez-vous préparer une proposition commerciale adaptée ?",
        dateCreation: new Date('2025-08-05T09:30:00'),
        utilisateurId: 1, // Administrateur
        utilisateurNom: "Admin SPOC",
        utilisateurRole: "administrateur"
      },
      {
        id: 402,
        ticketId: 4,
        contenu: "Bonjour, j'ai analysé le profil du client. Je vais préparer une offre personnalisée avec nos forfaits fibre 500Mb/s et 1Gb/s. Faut-il inclure les options TV et téléphonie ?",
        dateCreation: new Date('2025-08-05T10:15:00'),
        utilisateurId: 3, // Martin (agent assigné)
        utilisateurNom: "Martin",
        utilisateurRole: "agent"
      },
      {
        id: 403,
        ticketId: 4,
        contenu: "Oui, proposez un package complet. Le client est une entreprise, mettez l'accent sur la fiabilité et le support professionnel. Ajoutez aussi nos options de maintenance prioritaire.",
        dateCreation: new Date('2025-08-05T10:45:00'),
        utilisateurId: 1, // Administrateur
        utilisateurNom: "Admin SPOC",
        utilisateurRole: "administrateur"
      },
      {
        id: 404,
        ticketId: 4,
        contenu: "Parfait ! J'ai préparé trois offres : Essentiel (500Mb/s), Performance (1Gb/s) et Premium (1Gb/s + options). J'ai mis l'accent sur notre SLA professionnel et support 24/7. Dois-je contacter le client ?",
        dateCreation: new Date('2025-08-05T11:30:00'),
        utilisateurId: 3, // Martin (agent assigné)
        utilisateurNom: "Martin",
        utilisateurRole: "agent"
      }
    ],
    // Ticket #6
    6: [
      {
        id: 601,
        ticketId: 6,
        contenu: "Martin, nous avons une demande d'aide pour la configuration email professionnel. Le client a besoin d'assistance technique. Pouvez-vous le guider dans la configuration ?",
        dateCreation: new Date('2025-08-04T14:20:00'),
        utilisateurId: 1, // Administrateur
        utilisateurNom: "Admin SPOC",
        utilisateurRole: "administrateur"
      },
      {
        id: 602,
        ticketId: 6,
        contenu: "Bonjour, j'ai contacté le client et effectué la configuration à distance. J'ai paramétré Outlook avec les serveurs IMAP/SMTP. Les tests d'envoi/réception sont concluants. Configuration terminée !",
        dateCreation: new Date('2025-08-04T15:45:00'),
        utilisateurId: 3, // Martin (agent assigné)
        utilisateurNom: "Martin",
        utilisateurRole: "agent"
      },
      {
        id: 603,
        ticketId: 6,
        contenu: "Excellent travail Martin ! Très efficace comme d'habitude. Le client est-il satisfait de la configuration ? Faut-il prévoir un suivi ou peut-on clôturer le ticket ?",
        dateCreation: new Date('2025-08-04T16:00:00'),
        utilisateurId: 1, // Administrateur
        utilisateurNom: "Admin SPOC",
        utilisateurRole: "administrateur"
      },
      {
        id: 604,
        ticketId: 6,
        contenu: "Le client est très satisfait ! J'ai également créé un guide de configuration qu'il pourra utiliser pour ses futurs collaborateurs. Ticket résolu, vous pouvez le clôturer.",
        dateCreation: new Date('2025-08-04T16:15:00'),
        utilisateurId: 3, // Martin (agent assigné)
        utilisateurNom: "Martin",
        utilisateurRole: "agent"
      }
    ],
    // Ticket #7
    7: [
      {
        id: 701,
        ticketId: 7,
        contenu: "Martin, problème de réception TV signalé par un client. Certaines chaînes ne sont plus disponibles depuis hier. Pouvez-vous vérifier la configuration du décodeur ?",
        dateCreation: new Date('2025-08-03T08:45:00'),
        utilisateurId: 1, // Administrateur
        utilisateurNom: "Admin SPOC",
        utilisateurRole: "administrateur"
      },
      {
        id: 702,
        ticketId: 7,
        contenu: "Bonjour, j'ai vérifié la configuration. Il s'agit d'une mise à jour des fréquences diffusée hier soir. Je vais guider le client pour effectuer une recherche automatique des chaînes.",
        dateCreation: new Date('2025-08-03T09:15:00'),
        utilisateurId: 3, // Martin (agent assigné)
        utilisateurNom: "Martin",
        utilisateurRole: "agent"
      },
      {
        id: 703,
        ticketId: 7,
        contenu: "Ah, les fameuses mises à jour de fréquences ! Merci pour le diagnostic rapide. Le client a-t-il réussi la recherche automatique ? Toutes les chaînes sont-elles revenues ?",
        dateCreation: new Date('2025-08-03T09:45:00'),
        utilisateurId: 1, // Administrateur
        utilisateurNom: "Admin SPOC",
        utilisateurRole: "administrateur"
      },
      {
        id: 704,
        ticketId: 7,
        contenu: "Oui, parfait ! La recherche automatique a trouvé toutes les chaînes. J'ai également expliqué au client comment effectuer cette manipulation en cas de besoin futur. Problème résolu !",
        dateCreation: new Date('2025-08-03T10:00:00'),
        utilisateurId: 3, // Martin (agent assigné)
        utilisateurNom: "Martin",
        utilisateurRole: "agent"
      }
    ]
  };

  constructor() { 
    // Démarrer une simulation périodique pour les besoins de la démo
    this.simulatePeriodicUpdates();
    
    // S'abonner aux événements de commentaires en temps réel
    this.realTimeService.commentEvents$
      .pipe(takeUntil(this.destroy$))
      .subscribe(event => {
        if (!event) return;
        
        const ticketId = event.data.ticketId;
        
        // Ne traiter que si nous avons un sujet pour ce ticket
        if (!this.commentSubjects.has(ticketId)) return;
        
        switch(event.action) {
          case 'create':
            this.handleRemoteCommentCreate(event.data);
            break;
          case 'update':
            this.handleRemoteCommentUpdate(event.data);
            break;
          case 'delete':
            this.handleRemoteCommentDelete(event.data);
            break;
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    
    // Nettoyer tous les sujets
    this.commentSubjects.forEach(subject => subject.complete());
    this.commentSubjects.clear();
  }

  /**
   * Récupère le flux observable des commentaires pour un ticket spécifique
   * @param ticketId ID du ticket
   * @returns Observable émettant les commentaires à chaque changement
   */
  getCommentsByTicketId(ticketId: number): Observable<Commentaire[]> {
    // Si le sujet n'existe pas encore pour ce ticket, le créer
    if (!this.commentSubjects.has(ticketId)) {
      // Initialiser avec les données simulées ou un tableau vide
      const initialComments = this.simulatedComments[ticketId] || [];
      this.commentSubjects.set(ticketId, new BehaviorSubject<Commentaire[]>(initialComments));
      
      // Charger les commentaires pour initialiser le sujet
      this.loadComments(ticketId);
      
      // Rejoindre la salle de socket pour ce ticket
      this.realTimeService.joinRoom(`ticket-${ticketId}`);
    }
    
    // Retourner l'observable du sujet
    return this.commentSubjects.get(ticketId)!.asObservable();
  }

  /**
   * Ajoute un nouveau commentaire
   * @param comment Le commentaire à ajouter
   * @returns Observable émettant le commentaire ajouté
   */
  addComment(comment: Omit<Commentaire, 'id'>): Observable<Commentaire> {
    const ticketId = comment.ticketId;
    const newId = Math.floor(Math.random() * 10000) + 1000;
    
    // Récupérer les informations de l'utilisateur connecté
    const currentUser = this.authService.currentUser();
    
    // Créer le commentaire complet avec ID, date et informations utilisateur
    const newComment: Commentaire = {
      ...comment as any,
      id: newId,
      dateCreation: new Date(),
      utilisateurNom: currentUser ? `${currentUser.prenom} ${currentUser.nom}` : 'Utilisateur inconnu',
      utilisateurRole: currentUser?.role || 'invité'
    };
    
    // Simulation d'un appel API
    return of(newComment).pipe(
      delay(800), // Simuler latence réseau
      tap(() => {
        // Récupérer la liste actuelle des commentaires
        if (!this.commentSubjects.has(ticketId)) {
          this.commentSubjects.set(ticketId, new BehaviorSubject<Commentaire[]>([]));
        }
        
        const currentComments = this.commentSubjects.get(ticketId)!.value;
        
        // Ajouter le nouveau commentaire en tête de liste (pour l'ordre chronologique inversé)
        // ou à la fin si on veut l'ordre chronologique normal
        const updatedComments = [newComment, ...currentComments];
        
        // Mettre à jour le sujet
        this.commentSubjects.get(ticketId)!.next(updatedComments);
        
        // Mise à jour de notre source de données simulée
        if (!this.simulatedComments[ticketId]) {
          this.simulatedComments[ticketId] = [];
        }
        this.simulatedComments[ticketId].unshift(newComment);
        
        // Émettre l'événement de création de commentaire en temps réel
        this.realTimeService.emitCommentEvent(ticketId, newId, 'create', newComment);
      })
    );
  }

  /**
   * Supprime un commentaire
   * @param commentId ID du commentaire à supprimer
   * @param ticketId ID du ticket associé
   * @returns Observable confirmant la suppression
   */
  deleteComment(commentId: number, ticketId: number): Observable<void> {
    return of(void 0).pipe(
      delay(800), // Simuler latence réseau
      tap(() => {
        if (this.commentSubjects.has(ticketId)) {
          const currentComments = this.commentSubjects.get(ticketId)!.value;
          
          // Trouver le commentaire à supprimer pour l'émission d'événement
          const commentToDelete = currentComments.find(c => c.id === commentId);
          
          // Filtrer pour retirer le commentaire supprimé
          const updatedComments = currentComments.filter(c => c.id !== commentId);
          
          // Mettre à jour le sujet
          this.commentSubjects.get(ticketId)!.next(updatedComments);
          
          // Mise à jour de notre source de données simulée
          if (this.simulatedComments[ticketId]) {
            this.simulatedComments[ticketId] = this.simulatedComments[ticketId].filter(c => c.id !== commentId);
          }
          
          // Émettre l'événement de suppression de commentaire en temps réel
          if (commentToDelete) {
            this.realTimeService.emitCommentEvent(ticketId, commentId, 'delete', commentToDelete);
          }
        }
      })
    );
  }

  /**
   * Force le rechargement des commentaires pour un ticket
   * @param ticketId ID du ticket
   */
  refreshComments(ticketId: number): void {
    this.loadComments(ticketId);
  }

  /**
   * Charge les commentaires depuis l'API (simulé)
   * @param ticketId ID du ticket
   */
  private loadComments(ticketId: number): void {
    // Simulation d'un appel API
    of(this.simulatedComments[ticketId] || []).pipe(
      delay(800) // Simuler latence réseau
    ).subscribe(comments => {
      if (this.commentSubjects.has(ticketId)) {
        // Trier les commentaires par date de création (du plus récent au plus ancien)
        const sortedComments = [...comments].sort((a, b) => 
          new Date(b.dateCreation).getTime() - new Date(a.dateCreation).getTime()
        );
        
        this.commentSubjects.get(ticketId)!.next(sortedComments);
      }
    });
  }

  /**
   * Gère la création d'un commentaire provenant d'un autre utilisateur
   * @param comment Le commentaire reçu
   */
  private handleRemoteCommentCreate(comment: Commentaire): void {
    const ticketId = comment.ticketId;
    
    if (!this.commentSubjects.has(ticketId)) {
      // Si nous n'avons pas de sujet pour ce ticket, l'ignorer
      return;
    }
    
    const currentComments = this.commentSubjects.get(ticketId)!.value;
    
    // Vérifier que le commentaire n'existe pas déjà (pour éviter les doublons)
    const commentExists = currentComments.some(c => c.id === comment.id);
    if (commentExists) {
      return;
    }
    
    // Ajouter le nouveau commentaire
    const updatedComments = [comment, ...currentComments];
    this.commentSubjects.get(ticketId)!.next(updatedComments);
    
    // Mettre à jour les données simulées
    if (!this.simulatedComments[ticketId]) {
      this.simulatedComments[ticketId] = [];
    }
    this.simulatedComments[ticketId].unshift(comment);
  }
  
  /**
   * Gère la mise à jour d'un commentaire provenant d'un autre utilisateur
   * @param comment Le commentaire mis à jour
   */
  private handleRemoteCommentUpdate(comment: Commentaire): void {
    const ticketId = comment.ticketId;
    
    if (!this.commentSubjects.has(ticketId)) {
      return;
    }
    
    const currentComments = this.commentSubjects.get(ticketId)!.value;
    
    // Remplacer le commentaire existant par la version mise à jour
    const updatedComments = currentComments.map(c => 
      c.id === comment.id ? comment : c
    );
    
    this.commentSubjects.get(ticketId)!.next(updatedComments);
    
    // Mettre à jour les données simulées
    if (this.simulatedComments[ticketId]) {
      this.simulatedComments[ticketId] = this.simulatedComments[ticketId].map(c => 
        c.id === comment.id ? comment : c
      );
    }
  }
  
  /**
   * Gère la suppression d'un commentaire provenant d'un autre utilisateur
   * @param comment Le commentaire supprimé
   */
  private handleRemoteCommentDelete(comment: Commentaire): void {
    const ticketId = comment.ticketId;
    const commentId = comment.id;
    
    if (!this.commentSubjects.has(ticketId)) {
      return;
    }
    
    const currentComments = this.commentSubjects.get(ticketId)!.value;
    
    // Filtrer pour retirer le commentaire supprimé
    const updatedComments = currentComments.filter(c => c.id !== commentId);
    this.commentSubjects.get(ticketId)!.next(updatedComments);
    
    // Mettre à jour les données simulées
    if (this.simulatedComments[ticketId]) {
      this.simulatedComments[ticketId] = this.simulatedComments[ticketId].filter(c => 
        c.id !== commentId
      );
    }
  }
  
  /**
   * Simule des mises à jour périodiques des commentaires
   * Uniquement pour la démonstration
   */
  private simulatePeriodicUpdates(): void {
    // Cette fonction simule l'arrivée de nouveaux commentaires
    // toutes les 15-45 secondes pour simuler des utilisateurs interagissant
    
    const simulateNewComment = () => {
      // Choisir aléatoirement un ticket existant
      const ticketIds = Object.keys(this.simulatedComments).map(Number);
      if (ticketIds.length === 0) return;
      
      const randomTicketId = ticketIds[Math.floor(Math.random() * ticketIds.length)];
      
      // Créer un nouveau commentaire aléatoire
      const users = [
        { id: 1, nom: "Admin SPOC", role: "administrateur" },
        { id: 2, nom: "Client Test", role: "client" },
        { id: 4, nom: "Agent Intervention", role: "agent" }
      ];
      
      const randomUserIndex = Math.floor(Math.random() * users.length);
      const randomUser = users[randomUserIndex];
      
      const commentTemplates = [
        "J'ai examiné votre problème et nous progressons sur la résolution.",
        "Merci pour ces informations supplémentaires, elles nous aident beaucoup.",
        "Pouvez-vous me donner plus de détails sur ce que vous observez ?",
        "Je viens de vérifier l'état de votre dossier, tout semble en ordre.",
        "Un technicien a été assigné et interviendra prochainement.",
        "Votre demande a bien été prise en compte, nous y travaillons.",
        "Nous avons identifié l'origine du problème et mettons en place une solution."
      ];
      
      const randomContent = commentTemplates[Math.floor(Math.random() * commentTemplates.length)];
      
      const newComment: Commentaire = {
        id: Math.floor(Math.random() * 10000) + 1000,
        ticketId: randomTicketId,
        contenu: randomContent,
        dateCreation: new Date(),
        utilisateurId: randomUser.id,
        utilisateurNom: randomUser.nom,
        utilisateurRole: randomUser.role
      };
      
      // Ajouter à la liste des commentaires simulés
      if (!this.simulatedComments[randomTicketId]) {
        this.simulatedComments[randomTicketId] = [];
      }
      this.simulatedComments[randomTicketId].unshift(newComment);
      
      // Émettre la mise à jour si un subject existe
      if (this.commentSubjects.has(randomTicketId)) {
        const currentComments = this.commentSubjects.get(randomTicketId)!.value;
        this.commentSubjects.get(randomTicketId)!.next([newComment, ...currentComments]);
      }
      
      // Planifier le prochain commentaire aléatoire
      const nextDelay = 15000 + Math.random() * 30000; // Entre 15 et 45 secondes
      setTimeout(simulateNewComment, nextDelay);
    };
    
    // Démarrer la simulation après un délai initial
    setTimeout(simulateNewComment, 10000);
  }
}
