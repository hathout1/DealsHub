import { Routes } from '@angular/router';
import { AdminLayoutComponent } from '../../layout/admin-layout.component';
import { AdminDashboardOverviewComponent } from '../../components/admin-dashboard-overview/component';
import { AdminOffersComponent } from '../../components/admin-offers/component';
import { AdminUsersComponent } from '../../components/admin-users/component';
import { AdminHubsComponent } from '../../components/admin-hubs/component';
import { AdminCategoriesComponent } from '../../components/admin-categories/component';
import { CreateOfferComponent } from '../../components/create-offer/component';
import { ReportsManagementComponent } from './components/reports-management/reports-management.component';
import { ChatbotAdminComponent } from './components/chatbot-admin/chatbot-admin.component';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      { path: 'dashboard', component: AdminDashboardOverviewComponent },
      { path: 'offers', component: AdminOffersComponent },
      { path: 'offers/create', component: CreateOfferComponent },
      { path: 'offers/edit/:id', component: CreateOfferComponent },
      { path: 'users', component: AdminUsersComponent },
      { path: 'hubs', component: AdminHubsComponent },
      { path: 'categories', component: AdminCategoriesComponent },
      { path: 'reports', component: ReportsManagementComponent },
      { path: 'chatbot', component: ChatbotAdminComponent },
    ],
  },
];
