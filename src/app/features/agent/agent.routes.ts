import { Routes } from '@angular/router';

export const AGENT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./layout/agent-layout.component').then(m => m.AgentLayoutComponent),
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { 
        path: 'dashboard', 
        loadComponent: () => import('./dashboard/agent-dashboard.component').then(m => m.AgentDashboardComponent), 
        title: 'Tableau de bord - Agent' 
      },
      {
        path: 'tickets',
        data: { breadcrumb: 'Mes Tickets' },
        children: [
          {
            path: '',
            loadComponent: () => import('./tickets/agent-tickets.component').then(m => m.AgentTicketsComponent),
            title: 'Mes tickets',
            data: { animation: 'ticketsList' }
          },
          {
            path: 'nouveau',
            loadComponent: () => import('./tickets/create-ticket.component').then(m => m.CreateTicketComponent),
            title: 'Nouveau ticket',
            data: { animation: 'ticketNew', backLink: '/agent/tickets' }
          },
          {
            path: ':id/edit',
            loadComponent: () => import('./tickets/edit-ticket.component').then(m => m.EditTicketComponent),
            title: 'Modifier un ticket',
            data: { animation: 'ticketEdit', backLink: '/agent/tickets' }
          },
          {
            path: ':id',
            loadComponent: () => import('./tickets/ticket-details.component').then(m => m.TicketDetailsComponent),
            title: 'Détail du ticket',
            data: { animation: 'ticketDetail', backLink: '/agent/tickets' }
          }
        ]
      },
      { 
        path: 'account-settings', 
        loadComponent: () => import('./account-settings/agent-account-settings.component').then(m => m.AgentAccountSettingsComponent), 
        title: 'Paramètres du compte' 
      }
    ]
  }
];
