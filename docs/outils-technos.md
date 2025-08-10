# Outils et technologies utilisés

Ce document récapitule les outils et technologies utilisés dans le projet frontend, d'après `package.json` et `angular.json`.

- __Langage__
  - TypeScript `~5.2.2`
  - SCSS pour les styles par défaut

- __Framework frontend__
  - Angular `^17.0.0`
  - Angular CLI `^17.0.0`
  - Standalone APIs pour composants/directives/pipes (schematics `standalone: true`)

- __UI/UX__
  - Angular Material `^17.0.0`
  - Angular CDK `^17.0.0`
  - Thème `@angular/material/prebuilt-themes/indigo-pink.css`
  - Notifications: `@ngneat/hot-toast ^7.0.0`

- __Réactivité et utilitaires__
  - RxJS `~7.8.0`
  - Zone.js `~0.14.2`
  - tslib `^2.3.0`

- __Temps réel__
  - Socket.IO Client `^4.8.1`

- __Build & Dev server__
  - `@angular-devkit/build-angular ^17.0.0` (builder `application`)
  - Configurations `production` et `development` (budgets, optimization, extractLicenses)
  - Dossier de sortie: `dist/helpdesk-spoc`
  - Scripts principaux:
    - `start`, `start:prod`
    - `build`, `build:prod`, `build:prod:optimized`
    - `build:stats` (génère un fichier `stats.json`)
    - `watch`

- __Documentation__
  - Compodoc `@compodoc/compodoc ^1.1.26`
  - Scripts: `compodoc:build`, `compodoc:serve`, `compodoc:watch`

- __Analyse de bundle__
  - Script `analyze: "webpack-bundle-analyzer dist/helpdesk-spoc/stats.json"`
  - Remarque: le paquet `webpack-bundle-analyzer` n'est pas dans `devDependencies`. À installer si vous souhaitez utiliser ce script.

- __Configuration Angular__
  - Fichiers clés: `src/main.ts`, `src/index.html`, `src/styles.scss`, `src/assets/`
  - Serveur de dev: `@angular-devkit/build-angular:dev-server`

- __Contrôle de version / Hébergement__
  - Git & GitHub (remote `origin` configuré et `main` poussée)

## Actions complémentaires suggérées

- Installer `webpack-bundle-analyzer` pour activer le script `analyze`:
  ```bash
  npm i -D webpack-bundle-analyzer
  ```
  Ensuite, générez les stats et lancez l'analyse:
  ```bash
  npm run build:stats
  npm run analyze
  ```

- Générer la documentation avec Compodoc:
  ```bash
  npm run compodoc:build
  npm run compodoc:serve
  ```
