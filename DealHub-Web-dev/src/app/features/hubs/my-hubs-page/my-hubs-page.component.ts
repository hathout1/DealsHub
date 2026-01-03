import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject } from 'rxjs';
import { HubService } from '../../../core/services/hub.service';
import { OffersService } from '../../offers/services/offers.service';
import { GovernorateService } from '../../../core/services/governorate.service';
import { FriendlyErrorService } from '../../../shared/services/friendly-error.service';
import { MyHubDto, PaginatedResult } from '../../../core/models/hub.models';
import { Governorate } from '../../../core/models/governorate.model';
import { City } from '../../../core/models/city.model';

interface FilterOption {
  id: number;
  name: string;
}

@Component({
  selector: 'app-my-hubs-page',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './my-hubs-page.component.html',
  styleUrls: ['./my-hubs-page.component.scss'],
})
export class MyHubsPageComponent implements OnInit, OnDestroy {
  private hubService = inject(HubService);
  private offerService = inject(OffersService);
  private governorateService = inject(GovernorateService);
  private friendlyErrors = inject(FriendlyErrorService);
  private destroy$ = new Subject<void>();

  // Tabs
  activeTab = signal<'created' | 'joined'>('created');

  // Data
  hubs = signal<MyHubDto[]>([]);
  totalCount = signal(0);

  // Filters
  offers = signal<FilterOption[]>([]);
  governorates = signal<FilterOption[]>([]);
  cities = signal<FilterOption[]>([]);

  selectedOfferId = signal<number | null>(null);
  selectedGovernorateId = signal<number | null>(null);
  selectedCityId = signal<number | null>(null);

  // Pagination
  currentPage = signal(1);
  pageSize = signal(12);
  totalPages = signal(0);

  // States
  loading = signal(false);
  loadingOffers = signal(false);
  loadingGovernorates = signal(false);
  loadingCities = signal(false);
  error = signal<string | null>(null);

  ngOnInit(): void {
    this.loadFilters();
    this.loadHubs();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadFilters(): void {
    // Load user's offers (only offers they created that have hubs)
    this.loadingOffers.set(true);
    this.offerService.getMyOffers({ status: 'Active', pageSize: 100 }).subscribe({
      next: (response: any) => {
        this.offers.set(response.items.map((o: any) => ({ id: o.id, name: o.title })));
        this.loadingOffers.set(false);
      },
      error: (err: any) => {
        console.error('Failed to load offers:', err);
        this.loadingOffers.set(false);
      },
    });

    // Load governorates
    this.loadingGovernorates.set(true);
    this.governorateService.getGovernorates().subscribe({
      next: (governorates: Governorate[]) => {
        this.governorates.set(
          governorates.map((g) => ({
            id: g.id,
            name: g.nameEn || g.nameAr,
          }))
        );
        this.loadingGovernorates.set(false);
      },
      error: (err: any) => {
        console.error('Failed to load governorates:', err);
        this.loadingGovernorates.set(false);
      },
    });
  }

  onGovernorateChange(): void {
    // Reset city when governorate changes
    this.selectedCityId.set(null);
    this.cities.set([]);

    const govId = this.selectedGovernorateId();
    if (govId) {
      this.loadingCities.set(true);
      this.governorateService.getCitiesByGovernorateId(govId).subscribe({
        next: (cities: City[]) => {
          this.cities.set(
            cities.map((c) => ({
              id: c.id,
              name: c.nameEn || c.nameAr,
            }))
          );
          this.loadingCities.set(false);
        },
        error: (err: any) => {
          console.error('Failed to load cities:', err);
          this.loadingCities.set(false);
        },
      });
    }

    this.applyFilters();
  }

  onFilterChange(): void {
    this.currentPage.set(1);
    this.loadHubs();
  }

  onTabChange(tab: 'created' | 'joined'): void {
    this.activeTab.set(tab);
    this.currentPage.set(1);
    this.loadHubs();
  }

  applyFilters(): void {
    this.currentPage.set(1);
    this.loadHubs();
  }

  clearFilters(): void {
    this.selectedOfferId.set(null);
    this.selectedGovernorateId.set(null);
    this.selectedCityId.set(null);
    this.cities.set([]);
    this.currentPage.set(1);
    this.loadHubs();
  }

  loadHubs(): void {
    this.loading.set(true);
    this.error.set(null);

    const params: any = {
      page: this.currentPage(),
      pageSize: this.pageSize(),
    };

    // Only add isOwner filter if on 'created' tab
    if (this.activeTab() === 'created') {
      params.isOwner = true;
    }

    if (this.selectedOfferId()) {
      params.offerId = this.selectedOfferId();
    }
    if (this.selectedGovernorateId()) {
      params.governorateId = this.selectedGovernorateId();
    }
    if (this.selectedCityId()) {
      params.cityId = this.selectedCityId();
    }

    console.log('🔍 Loading My Hubs with params:', params);

    this.hubService.getMyHubs(params).subscribe({
      next: (response: PaginatedResult<MyHubDto>) => {
        console.log('✅ My Hubs response:', response);
        this.hubs.set(response.items || []);
        this.totalCount.set(response.totalCount || 0);
        this.totalPages.set(response.totalPages || 0);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('❌ Failed to load my hubs:', err);
        console.error('Error status:', err.status);
        console.error('Error details:', err.error);
        this.loading.set(false);
        const notice = this.friendlyErrors.present(err, {
          action: 'load your hubs',
          entity: 'hub list',
          fallbackMessage: "We couldn't load your hubs right now. Please try again.",
        });

        this.error.set(notice.message);
      },
    });
  }

  loadMore(): void {
    if (this.currentPage() < this.totalPages()) {
      this.currentPage.update((page) => page + 1);
      this.loading.set(true);

      const params: any = {
        page: this.currentPage(),
        pageSize: this.pageSize(),
        isOwner: this.activeTab() === 'created' ? true : false,
      };

      if (this.selectedOfferId()) params.offerId = this.selectedOfferId();
      if (this.selectedGovernorateId()) params.governorateId = this.selectedGovernorateId();
      if (this.selectedCityId()) params.cityId = this.selectedCityId();

      this.hubService.getMyHubs(params).subscribe({
        next: (response: PaginatedResult<MyHubDto>) => {
          this.hubs.update((current) => [...current, ...(response.items || [])]);
          this.loading.set(false);
        },
        error: (err) => {
          console.error('Failed to load more hubs:', err);
          this.currentPage.update((page) => page - 1);
          this.loading.set(false);
          this.friendlyErrors.present(err, {
            action: 'load more hubs',
            entity: 'hub list',
            fallbackMessage: "We couldn't load more hubs right now. Please try again.",
          });
        },
      });
    }
  }

  retry(): void {
    this.loadHubs();
  }

  getStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'open':
        return 'status-open';
      case 'full':
        return 'status-full';
      case 'completed':
        return 'status-completed';
      case 'cancelled':
        return 'status-cancelled';
      default:
        return '';
    }
  }

  formatLastActivity(dateString: string): string {
    if (!dateString) return '';

    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString();
  }
}
