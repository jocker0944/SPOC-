import { Injectable, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { delay, tap } from 'rxjs/operators';
import { User } from '../models/user.model';
// Nous n'importons plus SecureNavigationService pour éviter la dépendance circulaire

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // Utilisation des signals Angular 17 pour la réactivité
  currentUser = signal<User | null>(null);
  isAuthenticated = signal<boolean>(false);
  
  // Stockage temporaire des utilisateurs (en attendant un backend réel)
  private users: User[] = [
    {
      id: 1,
      username: 'admin',
      email: 'admin@spoc.com',
      password: 'Admin@123',
      role: 'administrateur',
      nom: 'Admin',
      prenom: 'SPOC',
      departementId: null
    },
    {
      id: 2,
      username: 'client',
      email: 'client@example.com',
      password: 'Client@123',
      role: 'client',
      nom: 'Client',
      prenom: 'Test',
      departementId: 1
    },
    // Utilisateur responsable supprimé
    {
      id: 4,
      username: 'agent',
      email: 'agent@spoc.com',
      password: 'Agent@123',
      role: 'agent',
      nom: 'Agent',
      prenom: 'Intervention',
      departementId: 3
    }
  ];

  // Utilisation de inject() pour éviter les dépendances circulaires
  private router = inject(Router);

  constructor() {
    // Vérifie si l'utilisateur est déjà connecté
    this.checkStoredAuth();
  }

  /**
   * Vérifie si l'utilisateur est stocké dans le localStorage
   */
  private checkStoredAuth(): void {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      const user = JSON.parse(storedUser);
      this.currentUser.set(user);
      this.isAuthenticated.set(true);
    }
  }

  /**
   * Authentifie un utilisateur
   */
  login(username: string, password: string): Observable<User> {
    // Simulation d'une requête API
    const user = this.users.find(u => 
      (u.username === username || u.email === username) && 
      u.password === password
    );

    if (user) {
      return of(user).pipe(
        delay(800),  // Simule une latence réseau
        tap(user => {
          // Retire le mot de passe avant de stocker
          const secureUser = { ...user };
          delete secureUser.password;
          
          // Met à jour les signals
          this.currentUser.set(secureUser);
          this.isAuthenticated.set(true);
          
          // Stocke l'utilisateur dans le localStorage
          localStorage.setItem('currentUser', JSON.stringify(secureUser));
          
          // Navigation vers le dashboard en fonction du rôle
          const roleRouteMap: Record<string, string> = {
            'administrateur': '/admin',
            'client': '/client',
            'agent': '/agent',
            // Route responsable supprimée
          };
          const targetRoute = roleRouteMap[user.role] || '/auth/login';
          this.router.navigate([targetRoute]);
        })
      );
    } else {
      return throwError(() => new Error('Identifiants invalides'));
    }
  }

  /**
   * Enregistre un nouvel utilisateur
   */
  register(user: User): Observable<User> {
    // Vérifie si l'utilisateur existe déjà
    const existingUser = this.users.find(
      u => u.username === user.username || u.email === user.email
    );

    if (existingUser) {
      return throwError(() => new Error('Cet utilisateur existe déjà'));
    }

    // Définir le rôle strictement typé
    const role: 'administrateur' | 'client' | 'agent' = 'client';
    
    // Ajoute l'utilisateur (simulation)
    const newUser: User = {
      ...user,
      id: this.users.length + 1,
      role // Par défaut, les nouveaux utilisateurs sont des clients
    };
    
    this.users.push(newUser);

    return of(newUser).pipe(
      delay(800),  // Simule une latence réseau
      tap(() => {
        // Connecte automatiquement le nouvel utilisateur
        if (newUser.password) {
          this.login(newUser.username, newUser.password);
        }
      })
    );
  }

  /**
   * Déconnecte l'utilisateur
   */
  logout(): void {
    // Réinitialise les signals
    this.currentUser.set(null);
    this.isAuthenticated.set(false);
    
    // Supprime l'utilisateur du localStorage
    localStorage.removeItem('currentUser');
    
    // Redirige vers la page de connexion avec le service de navigation sécurisée
    this.router.navigate(['/auth/login']);
  }

  /**
   * Vérifie si l'utilisateur a un rôle spécifique
   */
  hasRole(role: 'administrateur' | 'client' | 'agent'): boolean {
    return this.currentUser() ? this.currentUser()!.role === role : false;
  }

  /**
   * Vérifie la complexité du mot de passe
   */
  checkPasswordStrength(password: string): { valid: boolean; message: string } {
    const minLength = 8;
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    const hasSpecialChars = /[!@#$%^&*()_+\-=\[\]{};':"\\\/|,.<>?]/.test(password);
    
    if (password.length < minLength) {
      return { valid: false, message: `Le mot de passe doit contenir au moins ${minLength} caractères` };
    }
    
    if (!hasUppercase) {
      return { valid: false, message: 'Le mot de passe doit contenir au moins une majuscule' };
    }
    
    if (!hasLowercase) {
      return { valid: false, message: 'Le mot de passe doit contenir au moins une minuscule' };
    }
    
    if (!hasNumbers) {
      return { valid: false, message: 'Le mot de passe doit contenir au moins un chiffre' };
    }
    
    if (!hasSpecialChars) {
      return { valid: false, message: 'Le mot de passe doit contenir au moins un caractère spécial' };
    }
    
    return { valid: true, message: 'Mot de passe fort' };
  }

  /**
   * Met à jour le profil de l'utilisateur
   */
  updateUserProfile(userData: Partial<User> | { prenom: string; nom: string; email: string; telephone?: string }): Observable<User> {
    // Vérifie si l'utilisateur est connecté
    const currentUser = this.currentUser();
    if (!currentUser) {
      return throwError(() => new Error('Utilisateur non connecté'));
    }

    // Met à jour les données utilisateur (simulation)
    const updatedUser: User = {
      ...currentUser,
      ...userData
    };

    // Trouve l'index de l'utilisateur dans notre tableau mock
    const userIndex = this.users.findIndex(u => u.id === currentUser.id);
    if (userIndex !== -1) {
      this.users[userIndex] = {
        ...this.users[userIndex],
        ...userData
      };
    }

    // Simule une latence réseau
    return of(updatedUser).pipe(
      delay(800),
      tap(user => {
        // Met à jour le signal currentUser
        this.currentUser.set(user);
        
        // Met à jour le stockage local
        localStorage.setItem('currentUser', JSON.stringify(user));
      })
    );
  }

  /**
   * Change le mot de passe de l'utilisateur
   */
  changePassword(data: { currentPassword: string; newPassword: string }): Observable<boolean> {
    // Vérifie si l'utilisateur est connecté
    const currentUser = this.currentUser();
    if (!currentUser) {
      return throwError(() => new Error('Utilisateur non connecté'));
    }

    // Trouve l'utilisateur complet (avec mot de passe) dans le tableau mock
    const user = this.users.find(u => u.id === currentUser.id);
    if (!user) {
      return throwError(() => new Error('Utilisateur non trouvé'));
    }

    // Vérifie l'ancien mot de passe
    if (user.password !== data.currentPassword) {
      return throwError(() => new Error('Mot de passe actuel incorrect'));
    }

    // Change le mot de passe
    user.password = data.newPassword;

    // Simule une latence réseau
    return of(true).pipe(
      delay(800)
    );
  }

  /**
   * Met à jour le mot de passe de l'utilisateur
   * @param currentPassword Mot de passe actuel
   * @param newPassword Nouveau mot de passe
   */
  updatePassword(currentPassword: string, newPassword: string): Observable<boolean> {
    const user = this.currentUser();
    if (!user) {
      return throwError(() => new Error('Utilisateur non connecté'));
    }
    
    // Vérification du mot de passe actuel
    // Dans une implémentation réelle, nous enverrions le mot de passe au serveur pour vérification
    if (currentPassword !== 'password123') { // Simulation de vérification
      return throwError(() => new Error('Le mot de passe actuel est incorrect'));
    }
    
    // Dans une implémentation réelle, nous enverrions le nouveau mot de passe au serveur
    return of(true).pipe(
      delay(1000)
    );
  }
  
  /**
   * Récupère le profil de l'utilisateur courant
   */
  getUserProfile(): Observable<User | null> {
    const currentUser = this.currentUser();
    if (!currentUser) {
      return throwError(() => new Error('Utilisateur non connecté'));
    }
    
    // Ici nous simulons une requête API en retournant l'utilisateur actuel
    // Dans une implémentation réelle, nous ferions une requête au serveur
    return of(currentUser).pipe(
      delay(500)
    );
  }

  /**
   * Structure pour les préférences de notification
   */
  private notificationPreferences = new Map<number, { emailNotifications: boolean; pushNotifications: boolean; smsNotifications: boolean }>(
    // Initialisation avec des valeurs par défaut pour les utilisateurs existants
    [
      [1, { emailNotifications: true, pushNotifications: true, smsNotifications: false }],
      [2, { emailNotifications: true, pushNotifications: false, smsNotifications: false }],
      [3, { emailNotifications: true, pushNotifications: true, smsNotifications: true }],
      [4, { emailNotifications: false, pushNotifications: true, smsNotifications: false }]
    ]
  );

  /**
   * Récupère les préférences de notification de l'utilisateur
   */
  getNotificationPreferences(): Observable<{ emailNotifications: boolean; pushNotifications: boolean; smsNotifications: boolean }> {
    const currentUser = this.currentUser();
    if (!currentUser) {
      return throwError(() => new Error('Utilisateur non connecté'));
    }
    
    // Récupère les préférences ou utilise des valeurs par défaut
    const preferences = this.notificationPreferences.get(currentUser.id) || 
      { emailNotifications: true, pushNotifications: false, smsNotifications: false };
    
    // Simule une latence réseau
    return of(preferences).pipe(
      delay(500)
    );
  }

  /**
   * Met à jour les préférences de notification de l'utilisateur
   */
  updateNotificationPreferences(preferences: { 
    emailNotifications: boolean; 
    pushNotifications: boolean; 
    smsNotifications: boolean 
  }): Observable<boolean> {
    const currentUser = this.currentUser();
    if (!currentUser) {
      return throwError(() => new Error('Utilisateur non connecté'));
    }
    
    // Met à jour les préférences
    this.notificationPreferences.set(currentUser.id, { ...preferences });
    
    // Simule une latence réseau
    return of(true).pipe(
      delay(800)
    );
  }
  

  

  

}
