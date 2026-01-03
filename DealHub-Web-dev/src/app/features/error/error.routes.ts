import { Routes } from '@angular/router';
import { NotFoundComponent } from '../../components/error-pages/not-found.component';
import { ServerErrorComponent } from '../../components/error-pages/server-error.component';
import { UnauthorizedComponent } from '../../components/error-pages/unauthorized.component';
import { ForbiddenComponent } from '../../components/error-pages/forbidden.component';
import { NoConnectionComponent } from '../../components/error-pages/no-connection.component';

export const ERROR_ROUTES: Routes = [
  { path: 'not-found', component: NotFoundComponent },
  { path: 'server-error', component: ServerErrorComponent },
  { path: 'unauthorized', component: UnauthorizedComponent },
  { path: 'forbidden', component: ForbiddenComponent },
  { path: 'no-connection', component: NoConnectionComponent },
  { path: '**', redirectTo: 'not-found' },
];
