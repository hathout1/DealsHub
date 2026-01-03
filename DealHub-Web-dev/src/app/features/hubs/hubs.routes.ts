import { Routes } from '@angular/router';
import { authGuard } from '../../core/guards/auth.guard';
import { ShellComponent } from '../../layout/shell.component';

/**
 * Hubs Module Routes
 * Updated for complete Hubs & Chat feature with Shell wrapper for navbar
 */
export const HUBS_ROUTES: Routes = [
  {
    path: '',
    component: ShellComponent,
    children: [
      // Public hub browsing
      {
        path: '',
        loadComponent: () =>
          import('./hub-list/hub-list.component').then((m) => m.HubListComponent),
        title: 'Browse Hubs - DealHub',
      },

      // My Hubs (authenticated users only)
      {
        path: 'my',
        loadComponent: () =>
          import('./my-hubs-page/my-hubs-page.component').then((m) => m.MyHubsPageComponent),
        canActivate: [authGuard],
        title: 'My Hubs - DealHub',
      },

      // Create new hub (authenticated users only)
      {
        path: 'create',
        loadComponent: () =>
          import('./hub-create/hub-create.component').then((m) => m.HubCreateComponent),
        canActivate: [authGuard],
        title: 'Create Hub - DealHub',
      },

      // View hubs for specific offer (public)
      {
        path: 'offer/:offerId',
        loadComponent: () =>
          import('./offer-hubs/offer-hubs.component').then((m) => m.OfferHubsComponent),
        title: 'Offer Hubs - DealHub',
      },

      // Hub chat room (authenticated users only, must be after static routes)
      {
        path: ':hubCode',
        loadComponent: () =>
          import('./hub-chat/hub-chat.component').then((m) => m.HubChatComponent),
        canActivate: [authGuard],
        title: 'Hub Chat - DealHub',
      },
    ],
  },
];
