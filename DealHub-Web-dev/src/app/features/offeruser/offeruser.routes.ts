import { Routes } from '@angular/router';
// import { OfferUserListComponent } from '../../components/offeruser-list/component';
import { OfferUserDetailsComponent } from '../../components/offeruser-details/component';
import { MyOffersComponent } from '../../components/my-offers/component';
import { CreateOfferComponent } from '../../components/create-offer/component';
import { EditOfferComponent } from '../../components/edit-offer/component';
import { authGuard } from '../../core/guards/auth.guard';

export const OFFERUSER_ROUTES: Routes = [
  // { path: '', component: OfferUserListComponent },
  { path: 'my-offers', component: MyOffersComponent, canActivate: [authGuard] },
  { path: 'new', component: CreateOfferComponent, canActivate: [authGuard] },
  { path: 'create', component: CreateOfferComponent, canActivate: [authGuard] },
  { path: ':id/edit', component: EditOfferComponent, canActivate: [authGuard] },
  { path: ':id', component: OfferUserDetailsComponent },
];
