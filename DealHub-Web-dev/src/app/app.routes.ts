import { Routes } from '@angular/router';
import { roleGuard } from './core/guards/role.guard';
import { authGuard } from './core/guards/auth.guard';
import { userOnlyGuard } from './core/guards/user-only.guard';
import { UpdateProfileComponent } from './components/update-profile/component';
import { ErrorLogsComponent } from './components/error-logs/error-logs.component';
import { ChangePasswordComponent } from './components/change-password/component';
import { UserPreferencesComponent } from './components/user-preferences/component';
import { SubscriptionStatusComponent } from './components/subscription-status/component';
import { ProfileSettingsComponent } from './components/profile-settings/component';
import { ShellComponent } from './layout/shell.component';
import { DialogTestComponent } from './components/dialog-test/dialog-test.component';

export const routes: Routes = [
  { path: '', redirectTo: 'welcome', pathMatch: 'full' },
  {
    path: 'test-dialog',
    component: DialogTestComponent,
  },
  {
    path: 'welcome',
    loadChildren: () => import('./features/welcome/welcome.routes').then((m) => m.WELCOME_ROUTES),
  },
  {
    path: 'auth',
    loadChildren: () => import('./features/auth/auth.routes').then((m) => m.AUTH_ROUTES),
  },
  {
    path: 'error',
    loadChildren: () => import('./features/error/error.routes').then((m) => m.ERROR_ROUTES),
  },
  {
    path: 'admin/logs',
    component: ErrorLogsComponent,
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Admin'] },
  },
  {
    path: 'profile',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [{ path: '', component: UpdateProfileComponent }],
  },
  {
    path: 'update-profile',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [{ path: '', component: UpdateProfileComponent }],
  },
  {
    path: 'change-password',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [{ path: '', component: ChangePasswordComponent }],
  },
  {
    path: 'user-preferences',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [{ path: '', component: UserPreferencesComponent }],
  },
  {
    path: 'subscription-status',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [{ path: '', component: SubscriptionStatusComponent }],
  },
  {
    path: 'profile-settings',
    component: ShellComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'info', pathMatch: 'full' },
      { path: 'info', component: UpdateProfileComponent },
      { path: 'preferences', component: UserPreferencesComponent },
      { path: 'security', component: ChangePasswordComponent },
      { path: 'subscription', component: SubscriptionStatusComponent },
    ],
  },
  {
    path: 'offers',
    canActivate: [roleGuard],
    data: { roles: ['Admin'] },
    loadChildren: () => import('./features/offers/offers.routes').then((m) => m.OFFERS_ROUTES),
  },
  {
    path: 'offeruser',
    component: ShellComponent,
    children: [
      {
        path: '',
        loadChildren: () =>
          import('./features/offeruser/offeruser.routes').then((m) => m.OFFERUSER_ROUTES),
      },
    ],
  },
  {
    path: 'hubs',
    loadChildren: () => import('./features/hubs/hubs.routes').then((m) => m.HUBS_ROUTES),
  },
  // Redirect singular 'hub' to plural 'hubs' for convenience
  {
    path: 'hub',
    redirectTo: 'hubs',
    pathMatch: 'prefix',
  },
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Admin'] },
    loadChildren: () => import('./features/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  {
    path: 'feed',
    loadChildren: () => import('./features/feed/feed.routes'),
  },
  {
    path: 'home',
    component: ShellComponent,
    canActivate: [authGuard, userOnlyGuard],
    children: [
      {
        path: '',
        loadChildren: () => import('./features/home/home.routes').then((m) => m.default),
      },
    ],
  },
  { path: '**', redirectTo: 'welcome' },
];
