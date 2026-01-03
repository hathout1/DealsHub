import { Component, OnInit, signal, inject, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CreateOfferComponent } from '../create-offer/component';
import { HomeNavbarComponent } from '../../layout/home-navbar.component';
import { SessionStore } from '../../core/state/session.store';
import { OffersApi } from '../../features/offers/services/offers.api';
import { OffersService } from '../../features/offers/services/offers.service';
import { TrendingOfferDto } from '../../core/models/offer.dto';
import { FeedService } from '../../core/services/feed.service';
import { UserService } from '../../core/services/user.service';
import { GovernorateService } from '../../core/services/governorate.service';
import {
  FeedOfferDto,
  FeedCategoryDto,
  FeedGovernorateDto,
  FeedParams,
} from '../../core/models/feed.dto';
import { Chatbot } from '../../features/chatbot/chatbot';

interface UserProfile {
  name: string;
  role: string;
  avatar: string;
  hubsCount: number;
  offersCount: number;
}

interface FeaturedOffer {
  id: number;
  title: string;
  description: string;
  location: string;
  price: string;
  spotsLeft: number;
  daysLeft: number;
  image: string;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, FormsModule, CreateOfferComponent, Chatbot],
  templateUrl: './component.html',
  styleUrls: ['./component.scss'],
})
export class HomeComponent implements OnInit {
  private router = inject(Router);
  private session = inject(SessionStore);
  private offersApi = inject(OffersApi);
  private offersService = inject(OffersService);
  private feedService = inject(FeedService);
  user = this.session.user;
  private cdr = inject(ChangeDetectorRef);
  private userService = inject(UserService);
  private governorateService = inject(GovernorateService);

  userProfile = signal<UserProfile>({
    name: 'John Doe',
    role: 'Product Designer',
    avatar: '',
    hubsCount: 24,
    offersCount: 12,
  });

  profileLoading = signal(false);

  featuredOffer = signal<FeaturedOffer>({
    id: 1,
    title: 'Tesla Model 3 - Fleet Discount',
    description:
      'Join our electric vehicle hub and save up to $5,000 on your Tesla purchase through our fleet program.',
    location: 'Los Angeles, CA',
    price: '$38,990',
    spotsLeft: 7,
    daysLeft: 5,
    image: 'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800&h=600&fit=crop',
  });

  // Real trending offers from API
  trendingOffers = signal<TrendingOfferDto[]>([]);
  trendingLoading = signal(false);
  trendingError = signal<string | null>(null);

  // All active offers from Feed API
  offers = signal<FeedOfferDto[]>([]);
  offersLoading = signal(false);
  offersError = signal<string | null>(null);
  totalOffers = signal(0);
  emptyMessage = signal('No offers found');

  // Pagination
  currentPage = signal(1);
  pageSize = 20; // show more approved offers per page
  hasMoreOffers = signal(false);
  loadingMore = signal(false);

  // Categories and Governorates from API
  categories = signal<FeedCategoryDto[]>([]);
  governorates = signal<FeedGovernorateDto[]>([]);
  cities = signal<any[]>([]);
  citiesLoading = signal(false);

  // Selected filter values (using IDs for API)
  selectedCategoryId = signal<number | null>(null);
  selectedGovernorateId = signal<number | null>(null);
  selectedCityId = signal<number | null>(null);
  selectedSortBy = signal<string>('newest');
  sortOptions = [
    { value: 'newest', label: 'Newest' },
    { value: 'trending', label: 'Trending' },
    { value: 'popular', label: 'Popular' },
    { value: 'expiring', label: 'Expiring Soon' },
  ];

  ngOnInit() {
    this.loadUserProfile();
    this.loadTrendingOffers();
    this.loadCategories();
    this.loadGovernorates();
    this.loadOffers();
  }

  loadUserProfile() {
    this.profileLoading.set(true);

    // Load from UserService
    this.userService.getProfile().subscribe({
      next: (profile) => {
        console.log('✅ User profile loaded:', profile);

        // Construct full avatar URL if profile photo exists
        let avatarUrl = '';
        if (profile.profilePhotoUrl) {
          // If it's already a full URL, use it as is
          if (profile.profilePhotoUrl.startsWith('http')) {
            avatarUrl = profile.profilePhotoUrl;
          } else {
            // Otherwise, construct full URL using backend base
            avatarUrl = `https://localhost:7068${profile.profilePhotoUrl}`;
          }
        }

        const displayName = [profile.firstName, profile.lastName].filter(Boolean).join(' ').trim();

        this.userProfile.set({
          name: displayName || profile.fullName || profile.email || 'Member',
          role: profile.role || 'Member',
          avatar: avatarUrl,
          hubsCount: profile.hubsCount || 0,
          offersCount: profile.offersCount || 0,
        });
        this.profileLoading.set(false);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Failed to load user profile:', err);
        // Fallback to user from session
        const currentUser = this.user();
        if (currentUser) {
          this.userProfile.set({
            name: currentUser.name || 'User',
            role: currentUser.roles?.[0] || 'Member',
            avatar: '',
            hubsCount: 0,
            offersCount: 0,
          });
        }
        this.profileLoading.set(false);
        this.cdr.detectChanges();
      },
    });
  }

  loadCategories() {
    this.feedService.getCategories().subscribe({
      next: (categories) => {
        this.categories.set(categories || []);
      },
      error: (err) => {
        console.error('Failed to load categories:', err);
      },
    });
  }

  loadGovernorates() {
    this.feedService.getGovernorates().subscribe({
      next: (governorates) => {
        this.governorates.set(governorates || []);
      },
      error: (err) => {
        console.error('Failed to load governorates:', err);
      },
    });
  }

  loadOffers(append: boolean = false) {
    if (append) {
      this.loadingMore.set(true);
    } else {
      this.offersLoading.set(true);
      this.currentPage.set(1);
      // Clear existing offers to prevent duplication
      this.offers.set([]);
    }
    this.offersError.set(null);
    this.emptyMessage.set(this.buildEmptyMessage());

    const params: any = {
      pageNumber: this.currentPage(),
      pageSize: this.pageSize,
      sortBy: this.getServerSortBy(this.selectedSortBy()),
      sortDirection: 'desc',
      status: 'Active', // show only approved/active offers
      isActive: true,
    };

    const categoryId = this.selectedCategoryId();
    if (categoryId) {
      params.categoryId = categoryId;
    }

    const governorateId = this.selectedGovernorateId();
    if (governorateId) {
      params.governorateId = governorateId;
    }

    const cityId = this.selectedCityId();
    if (cityId) {
      params.cityId = cityId;
    }

    this.offersService.getOffers(params).subscribe({
      next: (result) => {
        const pageOffers = (result.items || []).map((offer) => this.mapOfferToFeedOffer(offer));

        if (append) {
          // Append to existing offers, filter duplicates by ID
          const currentOffers = this.offers();
          const existingIds = new Set(currentOffers.map((o) => o.id));
          const uniqueNewOffers = pageOffers.filter((o) => !existingIds.has(o.id));
          const combined = [...currentOffers, ...uniqueNewOffers];
          this.offers.set(this.sortOffers(combined));
        } else {
          // Replace offers
          this.offers.set(this.sortOffers(pageOffers));
        }

        // Use backend total when available so progress reflects the server count
        const shownCount = this.offers().length;
        const backendTotal = result.totalCount || shownCount;
        this.totalOffers.set(backendTotal);
        // Keep loading more while backend reports another page or we have not reached total
        this.hasMoreOffers.set(Boolean(result.hasNextPage || shownCount < backendTotal));
        if (shownCount === 0) {
          this.emptyMessage.set(this.buildEmptyMessage());
        }
        this.offersLoading.set(false);
        this.loadingMore.set(false);
        this.cdr.detectChanges();
        console.log('✅ Loaded', result.items?.length || 0, 'offers, total:', result.totalCount);
      },
      error: (err) => {
        if (err.status === 404) {
          this.offers.set([]);
          this.totalOffers.set(0);
          this.hasMoreOffers.set(false);
          this.offersError.set(null);
          this.emptyMessage.set(this.buildEmptyMessage());
        } else {
          this.offersError.set('Failed to load offers');
          console.error('❌ Error loading offers:', err);
        }
        this.offersLoading.set(false);
        this.loadingMore.set(false);
        this.cdr.detectChanges();
      },
    });
  }

  loadMoreOffers() {
    if (this.loadingMore() || !this.hasMoreOffers()) return;
    this.currentPage.set(this.currentPage() + 1);
    this.loadOffers(true);
  }

  loadTrendingOffers() {
    this.trendingLoading.set(true);
    this.trendingError.set(null);

    this.offersApi.getTrendingOffers(4).subscribe({
      next: (offers) => {
        console.log('📊 Trending offers response:', offers);
        const activeTrending = (offers || []).filter(
          (offer) => !this.isTrendingOfferExpired(offer)
        );
        this.trendingOffers.set(activeTrending);
        this.trendingLoading.set(false);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('❌ Trending offers error:', err);
        // If 404, just show empty (endpoint might not exist)
        if (err.status === 404) {
          this.trendingOffers.set([]);
        } else {
          this.trendingError.set('Failed to load trending offers');
        }
        this.trendingLoading.set(false);
        this.cdr.detectChanges();
      },
    });
  }

  selectFilter(sortBy: string) {
    this.selectedSortBy.set(sortBy);
    this.loadOffers();
  }

  filterByCategory(categoryId: number | null) {
    this.selectedCategoryId.set(categoryId);
    this.loadOffers();
  }

  filterByGovernorate(governorateId: number | null) {
    this.selectedGovernorateId.set(governorateId);
    this.selectedCityId.set(null); // Reset city when governorate changes

    if (governorateId) {
      this.loadCitiesByGovernorate(governorateId);
    } else {
      this.cities.set([]);
    }

    this.loadOffers();
  }

  filterByCity(cityId: number | null) {
    this.selectedCityId.set(cityId);
    this.loadOffers();
  }

  loadCitiesByGovernorate(governorateId: number) {
    this.citiesLoading.set(true);
    this.governorateService.getCitiesByGovernorateId(governorateId).subscribe({
      next: (cities) => {
        this.cities.set(cities || []);
        this.citiesLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to load cities:', err);
        this.cities.set([]);
        this.citiesLoading.set(false);
      },
    });
  }

  clearFilters() {
    this.selectedCategoryId.set(null);
    this.selectedGovernorateId.set(null);
    this.selectedCityId.set(null);
    this.cities.set([]);
    this.selectedSortBy.set('newest');
    this.loadOffers();
  }

  private mapOfferToFeedOffer(offer: any): FeedOfferDto {
    const location = offer.governorateNames?.[0] || offer.location || 'Multiple locations';

    const hubCount =
      offer.hubCount ??
      offer.activeHubCount ??
      offer.activeHubsCount ??
      offer.hubsCount ??
      (Array.isArray(offer.hubs) ? offer.hubs.length : undefined) ??
      (Array.isArray(offer.hubIds) ? offer.hubIds.length : undefined) ??
      0;

    return {
      ...offer,
      location,
      thumbnailUrl: offer.thumbnailUrl || offer.imageUrls?.[0] || offer.imageUrl,
      expiresAt: offer.validUntil || offer.expiresAt,
      daysLeft: offer.daysLeft ?? this.computeDaysLeft(offer.validUntil || offer.expiresAt),
      hubCount,
      categoryName: offer.categoryName || 'General',
    } as FeedOfferDto;
  }

  private computeDaysLeft(expiresAt?: string): number {
    if (!expiresAt) return 0;
    const diffMs = new Date(expiresAt).getTime() - Date.now();
    return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60 * 24)));
  }

  navigateToProfile() {
    this.router.navigate(['/update-profile']);
  }

  navigateToHubs() {
    this.router.navigate(['/hubs/my']);
  }

  navigateToOffers() {
    // Navigate to the My Offers page
    this.router.navigate(['/offeruser/my-offers']);
  }

  navigateToSettings() {
    console.log('Navigate to settings');
  }

  showCreateOfferModal = false;

  viewOfferDetails(offerId: number) {
    // Navigate to the offer hubs page which shows offer details AND all hubs
    this.router.navigate(['/hubs/offer', offerId]);
  }

  /**
   * Get offer image URL with fallbacks for different API field names
   * Handles: thumbnailUrl, imageUrls[], imageUrl
   * Also handles when thumbnailUrl is a JSON string array (backend bug workaround)
   */
  getOfferImage(offer: any): string {
    // Try thumbnailUrl first (FeedOfferDto)
    if (offer.thumbnailUrl) {
      let url = offer.thumbnailUrl;
      // Workaround: Backend returns thumbnailUrl as JSON string like '[\"/uploads/offers/offer3.jpg\"]'
      if (typeof url === 'string' && url.startsWith('[')) {
        try {
          const parsed = JSON.parse(url);
          if (Array.isArray(parsed) && parsed.length > 0) {
            url = parsed[0];
          }
        } catch (e) {
          console.warn('Failed to parse thumbnailUrl:', url);
        }
      }
      return url;
    }
    // Try imageUrls array (OfferDto)
    if (offer.imageUrls && offer.imageUrls.length > 0) return offer.imageUrls[0];
    // Try single imageUrl (legacy/TrendingOfferDto)
    if (offer.imageUrl) return offer.imageUrl;
    // Fallback placeholder
    return 'assets/placeholder-offer.jpg';
  }

  createOffer() {
    this.showCreateOfferModal = true;
  }

  closeCreateOfferModal() {
    this.showCreateOfferModal = false;
  }

  onOfferCreated(offer: any) {
    // Add the new offer to the featured offer (replace current one)
    const newFeaturedOffer: FeaturedOffer = {
      id: Date.now(),
      title: offer.title,
      description: offer.description || 'No description provided',
      location: offer.governorateNames?.[0] || offer.location || 'Unknown Location',
      price: `$${offer.discountedPrice || offer.offerPrice}`,
      spotsLeft: offer.requiredParticipants,
      daysLeft: offer.period || 7,
      image:
        offer.imagePreviewUrl ||
        'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800&h=600&fit=crop',
    };
    this.featuredOffer.set(newFeaturedOffer);
    this.cdr.detectChanges();

    // Add to trending offers at the top with all required properties
    const newTrendingOffer: TrendingOfferDto = {
      id: Date.now(),
      title: offer.title,
      description: offer.description || '',
      originalPrice: offer.originalPrice || 0,
      discountedPrice: offer.discountedPrice || offer.offerPrice || 0,
      discountPercentage: offer.discountPercentage || 0,
      imageUrls: offer.imagePreviewUrl ? [offer.imagePreviewUrl] : [],
      categoryId: offer.categoryId || 0,
      categoryName: offer.categoryName || 'General',
      merchantName: offer.merchantName || '',
      hubCount: 0,
      createdByUserId: 0,
      createdByName: '',
      validFrom: new Date().toISOString(),
      validUntil: new Date(Date.now() + (offer.period || 7) * 24 * 60 * 60 * 1000).toISOString(),
      status: 'Active',
      createdAt: new Date().toISOString(),
      activeHubCount: 0,
      totalParticipants: 0,
      governorateIds: [],
      governorateNames: offer.governorateNames || [],
      daysLeft: offer.period || 7,
      // Backward-compatible properties for template
      location: offer.governorateNames?.[0] || offer.location || 'Unknown Location',
      trend: 'New!',
      trendValue: 0,
      price: offer.discountedPrice || offer.offerPrice || 0,
      imageUrl:
        offer.imagePreviewUrl ||
        'https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800&h=600&fit=crop',
      spotsLeft: offer.requiredParticipants || 0,
      totalSpots: offer.requiredParticipants || 0,
    };

    const currentTrending = this.trendingOffers();
    this.trendingOffers.set([newTrendingOffer, ...currentTrending]);
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'https://via.placeholder.com/400x300/3b82f6/ffffff?text=No+Image';
  }

  onAvatarError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
  }

  formatTimeLeft(offer: FeedOfferDto): string {
    const expiresAt = (offer as any).validUntil || offer.expiresAt;
    const now = Date.now();

    if (expiresAt) {
      const diffMs = new Date(expiresAt).getTime() - now;
      if (diffMs <= 0) return 'Expired';

      const totalMinutes = Math.floor(diffMs / 60000);
      const days = Math.floor(totalMinutes / (60 * 24));
      const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
      const minutes = totalMinutes % 60;

      if (days > 0) return `${days}d ${hours}h ${minutes}m`;
      if (hours > 0) return `${hours}h ${minutes}m`;
      return `${minutes}m`;
    }

    if (offer.daysLeft !== undefined) {
      if (offer.daysLeft <= 0) return 'Expired';
      return `${offer.daysLeft}d 0h 0m`;
    }

    return '';
  }

  private isFeedOfferExpired(offer: FeedOfferDto): boolean {
    if (offer.daysLeft !== undefined && offer.daysLeft <= 0) {
      return true;
    }

    if ((offer as any).validUntil) {
      return new Date((offer as any).validUntil).getTime() <= Date.now();
    }

    if (offer.expiresAt) {
      return new Date(offer.expiresAt).getTime() <= Date.now();
    }

    return false;
  }

  private isTrendingOfferExpired(offer: TrendingOfferDto): boolean {
    if (offer.status === 'Expired') {
      return true;
    }

    if (offer.daysLeft !== undefined && offer.daysLeft <= 0) {
      return true;
    }

    const expiry = offer.validUntil || (offer as any).expiresAt;
    if (expiry) {
      return new Date(expiry).getTime() <= Date.now();
    }

    return false;
  }

  private getServerSortBy(uiSort: string): string {
    switch (uiSort) {
      case 'newest':
        return 'CreatedAt';
      case 'trending':
        return 'Trending';
      case 'popular':
        return 'Popular';
      case 'expiring':
        return 'ValidUntil';
      default:
        return 'CreatedAt';
    }
  }

  private sortOffers(list: FeedOfferDto[]): FeedOfferDto[] {
    const sortKey = this.selectedSortBy();
    const clone = [...list];

    switch (sortKey) {
      case 'trending':
      case 'popular':
        // Sort by hub/activity count desc as a proxy for popularity
        clone.sort((a, b) => (b.hubCount || 0) - (a.hubCount || 0));
        break;
      case 'expiring':
        // Sooner expiry first
        clone.sort((a, b) => {
          const aDate = new Date((a as any).validUntil || a.expiresAt || 0).getTime();
          const bDate = new Date((b as any).validUntil || b.expiresAt || 0).getTime();
          return aDate - bDate;
        });
        break;
      case 'newest':
      default:
        // Newest first by createdAt
        clone.sort((a, b) => {
          const aDate = new Date((a as any).createdAt || 0).getTime();
          const bDate = new Date((b as any).createdAt || 0).getTime();
          return bDate - aDate;
        });
        break;
    }

    return clone;
  }

  private buildEmptyMessage(): string {
    const categoryId = this.selectedCategoryId();
    const governorateId = this.selectedGovernorateId();
    const cityId = this.selectedCityId();

    const categoryName = categoryId
      ? this.categories().find((c) => c.id === categoryId)?.name
      : null;
    const governorateName = governorateId
      ? this.governorates().find((g) => g.id === governorateId)?.name
      : null;
    const cityName = cityId ? this.cities().find((c: any) => c.id === cityId)?.name : null;

    const scopes: string[] = [];
    if (cityName) scopes.push(`city "${cityName}"`);
    if (!cityName && governorateName) scopes.push(`governorate "${governorateName}"`);
    if (categoryName) scopes.push(`category "${categoryName}"`);

    if (scopes.length) {
      return `No offers found for ${scopes.join(' and ')}.`;
    }

    return 'No offers available right now.';
  }
}
