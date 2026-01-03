import { Component, OnInit, signal, inject, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { FeedService } from '../../core/services/feed.service';
import {
  FeedOfferDto,
  FeedCategoryDto,
  FeedGovernorateDto,
  FeedParams,
  PaginatedResult,
} from '../../core/models/feed.dto';

@Component({
  selector: 'app-feed',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './component.html',
  styleUrls: ['./component.scss'],
})
export class FeedComponent implements OnInit {
  private readonly feedService = inject(FeedService);
  private readonly router = inject(Router);

  // Data signals
  offers = signal<FeedOfferDto[]>([]);
  categories = signal<FeedCategoryDto[]>([]);
  governorates = signal<FeedGovernorateDto[]>([]);

  // Pagination
  currentPage = signal<number>(1);
  pageSize = signal<number>(12);
  totalPages = signal<number>(1);
  totalCount = signal<number>(0);
  hasNextPage = signal<boolean>(false);
  hasPreviousPage = signal<boolean>(false);

  // Filters
  selectedCategoryId = signal<number | null>(null);
  selectedGovernorateId = signal<number | null>(null);
  searchTerm = signal<string>('');
  sortBy = signal<string>('newest');
  minPrice = signal<number | null>(null);
  maxPrice = signal<number | null>(null);

  // UI State
  loading = signal<boolean>(false);
  loadingCategories = signal<boolean>(false);
  loadingGovernorates = signal<boolean>(false);
  error = signal<string | null>(null);

  // Search debounce
  private searchTimeout: any = null;

  // Computed
  selectedCategoryName = computed(() => {
    const catId = this.selectedCategoryId();
    if (!catId) return 'All Categories';
    const cat = this.categories().find((c) => c.id === catId);
    return cat?.name || 'All Categories';
  });

  selectedGovernorateName = computed(() => {
    const govId = this.selectedGovernorateId();
    if (!govId) return 'All Governorates';
    const gov = this.governorates().find((g) => g.id === govId);
    return gov?.name || 'All Governorates';
  });

  ngOnInit() {
    this.loadCategories();
    this.loadGovernorates();
    this.loadOffers();
  }

  loadCategories() {
    this.loadingCategories.set(true);
    this.feedService.getCategories().subscribe({
      next: (cats) => {
        this.categories.set(cats);
        this.loadingCategories.set(false);
      },
      error: (err) => {
        console.error('Failed to load categories:', err);
        this.loadingCategories.set(false);
      },
    });
  }

  loadGovernorates() {
    this.loadingGovernorates.set(true);
    this.feedService.getGovernorates().subscribe({
      next: (govs) => {
        this.governorates.set(govs);
        this.loadingGovernorates.set(false);
      },
      error: (err) => {
        console.error('Failed to load governorates:', err);
        this.loadingGovernorates.set(false);
      },
    });
  }

  loadOffers() {
    this.loading.set(true);
    this.error.set(null);

    const params: FeedParams = {
      pageNumber: this.currentPage(),
      pageSize: this.pageSize(),
    };

    if (this.selectedCategoryId()) {
      params.categoryId = this.selectedCategoryId()!;
    }
    if (this.selectedGovernorateId()) {
      params.governorateId = this.selectedGovernorateId()!;
    }
    if (this.searchTerm()) {
      params.searchTerm = this.searchTerm();
    }
    if (this.sortBy()) {
      params.sortBy = this.sortBy();
    }
    if (this.minPrice() !== null) {
      params.minPrice = this.minPrice()!;
    }
    if (this.maxPrice() !== null) {
      params.maxPrice = this.maxPrice()!;
    }

    this.feedService.getFeed(params).subscribe({
      next: (result) => {
        const activeOffers = (result.items || []).filter((offer) => !this.isOfferExpired(offer));

        this.offers.set(activeOffers);
        this.totalPages.set(result.totalPages);
        this.totalCount.set(result.totalCount);
        this.hasNextPage.set(result.hasNextPage);
        this.hasPreviousPage.set(result.hasPreviousPage);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load offers:', err);
        this.error.set('Failed to load offers. Please try again.');
        this.loading.set(false);
      },
    });
  }

  // Filter handlers
  filterByCategory(categoryId: number | null) {
    this.selectedCategoryId.set(categoryId);
    this.currentPage.set(1);
    this.loadOffers();
  }

  filterByGovernorate(governorateId: number | null) {
    this.selectedGovernorateId.set(governorateId);
    this.currentPage.set(1);
    this.loadOffers();
  }

  onSearchInput() {
    // Debounce search to avoid too many API calls
    if (this.searchTimeout) {
      clearTimeout(this.searchTimeout);
    }
    this.searchTimeout = setTimeout(() => {
      this.currentPage.set(1);
      this.loadOffers();
    }, 500);
  }

  clearSearch() {
    this.searchTerm.set('');
    this.currentPage.set(1);
    this.loadOffers();
  }

  onSortChange(sort: string) {
    this.sortBy.set(sort);
    this.currentPage.set(1);
    this.loadOffers();
  }

  applyPriceFilter() {
    this.currentPage.set(1);
    this.loadOffers();
  }

  clearFilters() {
    this.selectedCategoryId.set(null);
    this.selectedGovernorateId.set(null);
    this.searchTerm.set('');
    this.sortBy.set('newest');
    this.minPrice.set(null);
    this.maxPrice.set(null);
    this.currentPage.set(1);
    this.loadOffers();
  }

  // Pagination handlers
  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
      this.loadOffers();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  nextPage() {
    if (this.hasNextPage()) {
      this.goToPage(this.currentPage() + 1);
    }
  }

  previousPage() {
    if (this.hasPreviousPage()) {
      this.goToPage(this.currentPage() - 1);
    }
  }

  // Navigation
  viewOfferDetails(offerId: number) {
    // Navigate to offer preview (public view)
    this.router.navigate(['/feed/offers', offerId]);
  }

  // Utility methods
  getDiscountPercentage(original: number, discounted: number): number {
    if (original <= 0) return 0;
    return Math.round(((original - discounted) / original) * 100);
  }

  formatPrice(price: number): string {
    return price.toLocaleString('en-EG', { style: 'currency', currency: 'EGP' });
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;

    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  getDaysLeft(validUntil: string): number {
    const expirationDate = new Date(validUntil);
    const today = new Date();
    const diffTime = expirationDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  }

  formatTimeLeft(expiresAt?: string, daysLeft?: number): string {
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

    if (daysLeft !== undefined) {
      if (daysLeft <= 0) return 'Expired';
      return `${daysLeft}d 0h 0m`;
    }

    return '';
  }

  private isOfferExpired(offer: FeedOfferDto): boolean {
    if (offer.daysLeft !== undefined && offer.daysLeft <= 0) {
      return true;
    }

    if (offer.expiresAt) {
      return new Date(offer.expiresAt).getTime() <= Date.now();
    }

    return false;
  }

  getOfferImage(offer: FeedOfferDto): string {
    // First check for thumbnailUrl (primary for feed)
    if (offer.thumbnailUrl) {
      return offer.thumbnailUrl;
    }
    // Fallback to imageUrls array if available
    if (offer.imageUrls && offer.imageUrls.length > 0) {
      return offer.imageUrls[0];
    }
    // Fallback placeholder
    return 'https://via.placeholder.com/400x300?text=No+Image';
  }

  getPageNumbers(): number[] {
    const total = this.totalPages();
    const current = this.currentPage();
    const pages: number[] = [];

    // Show max 5 pages
    let start = Math.max(1, current - 2);
    let end = Math.min(total, current + 2);

    // Adjust if near start or end
    if (current <= 2) {
      end = Math.min(total, 5);
    }
    if (current >= total - 1) {
      start = Math.max(1, total - 4);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  }
}
