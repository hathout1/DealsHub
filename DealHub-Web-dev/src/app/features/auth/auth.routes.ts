import { Routes } from '@angular/router';
import { LoginComponent } from '../../components/login/component';
import { RegisterComponent } from '../../components/register/component';
import { AuthCallbackComponent } from '../../components/auth-callback/component';

export const AUTH_ROUTES: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'callback', component: AuthCallbackComponent },
];
