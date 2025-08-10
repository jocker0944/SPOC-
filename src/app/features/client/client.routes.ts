import { Routes } from '@angular/router';

export const CLIENT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./layout/client-layout.component').then(m => m.ClientLayoutComponent),
    children: [
      { path: '', redirectTo: 'tickets', pathMatch: 'full' },
      { 
        path: 'dashboard', 
        loadComponent: () => import('./dashboard/client-dashboard.component').then(m => m.ClientDashboardComponent), 
        title: 'Tableau de bord - Client' 
      },
      {
        path: 'tickets',
        data: { breadcrumb: 'Mes Tickets' },
        children: [
          {
            path: '',
            loadComponent: () => import('./tickets/client-tickets.component').then(m => m.ClientTicketsComponent),
            title: 'Mes tickets',
            data: { animation: 'ticketsList' }
          },
          {
            path: 'new',
            loadComponent: () => import('../admin/tickets/ticket-form/ticket-form.component').then(m => m.TicketFormComponent),
            title: 'Créer un ticket',
            data: { animation: 'ticketCreate', backLink: '/client/tickets' }
          },
          {
            path: ':id',
            loadComponent: () => import('../admin/tickets/ticket-detail/ticket-detail.component').then(m => m.TicketDetailComponent),
            title: 'Détail du ticket',
            data: { animation: 'ticketDetail', backLink: '/client/tickets' }
          },
          {
            path: 'edit/:id',
            loadComponent: () => import('../admin/tickets/ticket-form/ticket-form.component').then(m => m.TicketFormComponent),
            title: 'Modifier le ticket',
            data: { animation: 'ticketEdit', backLink: '/client/tickets', isEditMode: true }
          }
        ]
      },
      { 
        path: 'account-settings', 
        loadComponent: () => import('./account-settings/client-account-settings.component').then(m => m.ClientAccountSettingsComponent), 
        title: 'Paramètres du compte' 
      }
    ]
  }
];
