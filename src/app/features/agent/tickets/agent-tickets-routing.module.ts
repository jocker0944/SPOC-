// DÉSACTIVÉ : Ce module de routage n'est plus utilisé car nous utilisons maintenant les routes standalone dans agent.routes.ts
// Garder ce fichier pour référence historique, mais il ne participe plus au routage de l'application

import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';

// Routes vides pour désactiver ce module
const routes: Routes = [];

@NgModule({
  imports: [RouterModule.forChild([])],
  exports: [RouterModule]
})
export class AgentTicketsRoutingModule { }
