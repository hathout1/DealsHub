import { Routes } from '@angular/router';
import { ShellComponent } from '../../layout/shell.component';
import { OffersListComponent } from '../../components/offers-list/component';

export const OFFERS_ROUTES: Routes = [
  {
    path: '',
    component: ShellComponent,
    children: [{ path: '', component: OffersListComponent }],
  },
];
