import { OfferDto } from './offer.dto';
import { HubDto } from './hub.dto';
import { UserProfileDto } from './user.dto';

export interface SearchResultDto {
  offers: OfferDto[];
  hubs: HubDto[];
  users: UserProfileDto[];
  totalCount: number;
}
