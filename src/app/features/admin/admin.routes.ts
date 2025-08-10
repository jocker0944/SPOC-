import { Routes } from '@angular/router';
import { AdminLayoutComponent } from './layout/admin-layout.component';
import { DashboardComponent } from './dashboard/dashboard.component';
import { TicketsComponent } from './tickets/tickets.component';
import { TicketDetailComponent } from './tickets/ticket-detail/ticket-detail.component';
import { TicketFormComponent } from './tickets/ticket-form/ticket-form.component';
import { DepartementsComponent } from './departements/departements.component';
import { DepartementFormComponent } from './departements/departement-form/departement-form.component';
import { EtiquettesComponent } from './etiquettes/etiquettes.component';
import { EtiquetteFormComponent } from './etiquettes/etiquette-form/etiquette-form.component';
import { StatutsComponent } from './statuts/statuts.component';
import { StatutFormComponent } from './statuts/statut-form/statut-form.component';
import { PrioritesComponent } from './priorites/priorites.component';
import { PrioriteEditComponent } from './priorites/priorite-edit/priorite-edit.component';
import { UtilisateursComponent } from './utilisateurs/utilisateurs.component';
import { UtilisateurFormComponent } from './utilisateurs/utilisateur-form/utilisateur-form.component';
import { RolesComponent } from './roles/roles.component';
import { RoleEditComponent } from './roles/role-edit/role-edit.component';
import { ReglagesComponent } from './reglages/reglages.component';
// Import des permissions supprimé

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: DashboardComponent, title: 'Tableau de bord - Admin' },
      {
        path: 'tickets',
        data: { breadcrumb: 'Tickets' },
        children: [
          {
            path: '',
            component: TicketsComponent,
            title: 'Gestion des tickets',
            data: { animation: 'ticketsList' }
          },
          {
            path: 'new',
            component: TicketFormComponent,
            title: 'Créer un ticket',
            data: { animation: 'ticketCreate', backLink: '/admin/tickets' }
          },
          {
            path: ':id',
            component: TicketDetailComponent,
            title: 'Détail du ticket',
            data: { animation: 'ticketDetail', backLink: '/admin/tickets' }
          },
          {
            path: ':id/edit',
            component: TicketFormComponent,
            title: 'Modifier un ticket',
            data: { animation: 'ticketEdit', backLink: '/admin/tickets' }
          }
        ]
      },
      {
        path: 'departements',
        children: [
          {
            path: '',
            component: DepartementsComponent,
            title: 'Gestion des départements'
          },
          {
            path: 'new',
            component: DepartementFormComponent,
            title: 'Nouveau département'
          },
          {
            path: 'edit/:id',
            component: DepartementFormComponent,
            title: 'Modifier un département'
          }
        ]
      },
      {
        path: 'etiquettes',
        children: [
          {
            path: '',
            component: EtiquettesComponent,
            title: 'Gestion des étiquettes'
          },
          {
            path: 'new',
            component: EtiquetteFormComponent,
            title: 'Nouvelle étiquette',
            data: { animation: 'etiquetteCreate', backLink: '/admin/etiquettes' }
          },
          {
            path: 'edit/:id',
            component: EtiquetteFormComponent,
            title: 'Modifier une étiquette',
            data: { animation: 'etiquetteEdit', backLink: '/admin/etiquettes' }
          }
        ]
      },
      {
        path: 'statuts',
        children: [
          {
            path: '',
            component: StatutsComponent,
            title: 'Gestion des statuts'
          },
          {
            path: 'new',
            component: StatutFormComponent,
            title: 'Nouveau statut',
            data: { animation: 'statutCreate', backLink: '/admin/statuts' }
          },
          {
            path: 'edit/:id',
            component: StatutFormComponent,
            title: 'Modifier un statut',
            data: { animation: 'statutEdit', backLink: '/admin/statuts' }
          }
        ]
      },
      {
        path: 'priorites',
        children: [
          {
            path: '',
            component: PrioritesComponent,
            title: 'Gestion des priorités',
            data: { animation: 'prioritesList' }
          },
          {
            path: 'new',
            component: PrioriteEditComponent,
            title: 'Nouvelle priorité',
            data: { animation: 'prioriteCreate', backLink: '/admin/priorites' }
          },
          {
            path: 'edit/:id',
            component: PrioriteEditComponent,
            title: 'Modifier priorité',
            data: { animation: 'prioriteEdit', backLink: '/admin/priorites' }
          }
        ]
      },
      {
        path: 'utilisateurs',
        children: [
          {
            path: '',
            component: UtilisateursComponent,
            title: 'Gestion des utilisateurs'
          },
          {
            path: 'new',
            component: UtilisateurFormComponent,
            title: 'Nouvel utilisateur'
          },
          {
            path: ':id',
            component: UtilisateursComponent,
            title: 'Détail utilisateur'
          },
          {
            path: ':id/edit',
            component: UtilisateurFormComponent,
            title: 'Modifier utilisateur'
          }
        ]
      },
      {
        path: 'roles',
        children: [
          {
            path: '',
            component: RolesComponent,
            title: 'Gestion des rôles'
          },
          {
            path: 'new',
            component: RoleEditComponent,
            title: 'Nouveau rôle',
            data: { animation: 'roleCreate', backLink: '/admin/roles' }
          },
          {
            path: 'edit/:id',
            component: RoleEditComponent,
            title: 'Modifier un rôle',
            data: { animation: 'roleEdit', backLink: '/admin/roles' }
          }
        ]
      },
      { path: 'reglages', component: ReglagesComponent, title: 'Réglages' },
      // Route des permissions supprimée
    ]
  }
];
