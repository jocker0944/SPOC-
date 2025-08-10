# Helpdesk SPOC Technologies & Services

> Application de gestion de tickets d'assistance optimisée pour le service d'intervention et de maintenance de la fibre optique.

## 🚀 Fonctionnalités

### 🔐 Authentification
- Connexion et inscription sécurisées
- Validation des mots de passe complexes
- Gestion des sessions utilisateur

### 👨‍💼 Administrateur
- Tableau de bord avec statistiques en temps réel
- Gestion complète des tickets
- Administration des départements
- Configuration des étiquettes et statuts
- Gestion des priorités
- Administration des utilisateurs et rôles

### 👥 Utilisateurs
- Interface responsive adaptée par rôle (admin, client, responsable, agent)
- Création et suivi des tickets
- Upload et gestion de fichiers
- Notifications en temps réel

## 🛠️ Technologies

- **Angular 17** - Framework principal avec Signals
- **Angular Material** - Composants UI
- **TypeScript** - Langage de développement
- **SCSS** - Préprocesseur CSS
- **RxJS** - Programmation réactive
- **Socket.IO** - Communication temps réel

## 📁 Architecture

```
src/
├── app/
│   ├── core/                 # Services et composants centraux
│   │   ├── auth/             # Authentification
│   │   ├── components/       # Composants partagés
│   │   ├── config/           # Configuration globale
│   │   ├── models/           # Modèles de données
│   │   └── services/         # Services métier
│   ├── features/             # Modules fonctionnels
│   │   ├── admin/           # Interface administrateur
│   │   ├── agent/           # Interface agent
│   │   ├── client/          # Interface client
│   │   └── responsible/     # Interface responsable
│   └── shared/              # Composants réutilisables
│       ├── components/      # Composants partagés
│       ├── directives/      # Directives personnalisées
│       └── styles/          # Styles globaux
└── assets/                  # Ressources statiques
```

## ⚡ Optimisations Effectuées

### 🧹 Nettoyage du Code
- Suppression de 8 fichiers/composants inutilisés
- Élimination des dépendances de test non utilisées
- Nettoyage des configurations obsolètes

### 🔧 Services Ajoutés
- **LoggerService** - Logging professionnel avec gestion d'environnement
- **UtilsService** - Fonctions utilitaires communes
- **Configuration centralisée** - Constantes et types globaux

### 📦 Bundle Optimisé
- Réduction des dépendances inutiles
- Configuration Angular optimisée
- Lazy loading des modules

### 🎯 Bonnes Pratiques
- Architecture modulaire
- Typage TypeScript strict
- Composants standalone
- Services injectables

## Structure du projet

- `/src/app/core` : Services, modèles et fonctionnalités fondamentales
- `/src/app/features` : Modules fonctionnels (admin, client, responsable, agent)
- `/src/app/shared` : Composants, directives et pipes réutilisables
