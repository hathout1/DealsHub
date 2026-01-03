import { Component, OnInit, signal, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { OffersService } from '../../features/offers/services/offers.service';
import { OfferDto, OfferStatus, MyOffersParams } from '../../core/models/offer.dto';
import { ToastService } from '../../shared/services/toast.service';
import { ConfirmDialogService } from '../../shared/services/confirm-dialog.service';

type StatusTab = 'all' | OfferStatus;

@Component({
  selector: 'app-my-offer',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './component.html',
})
export class MyOfferComponent implements OnInit {
  private offersService = inject(OffersService);
  private toastService = inject(ToastService);
  private confirmDialog = inject(ConfirmDialogService);
  public router = inject(Router);

  // Data signals
  offers = signal<OfferDto[]>([]);
  loading = signal<boolean>(true);
  error = signal<string | null>(null);

  // Pagination
  currentPage = signal<number>(1);
  pageSize = signal<number>(10);
  totalPages = signal<number>(1);
  totalCount = signal<number>(0);
  hasNextPage = signal<boolean>(false);
  hasPreviousPage = signal<boolean>(false);

  // Filter
  activeTab = signal<StatusTab>('all');

  // Status tabs configuration
  statusTabs: { key: StatusTab; label: string; icon: string }[] = [
    { key: 'all', label: 'All', icon: '' },
    { key: 'PendingApproval', label: 'Pending', icon: '' },
    { key: 'Active', label: 'Active', icon: '' },
    { key: 'Expired', label: 'Expired', icon: '' },
    { key: 'Rejected', label: 'Rejected', icon: '' },
    { key: 'Inactive', label: 'Inactive', icon: '' },
  ];

  // Computed
  statusCounts = computed(() => {
    const counts: Record<string, number> = {
      all: this.totalCount(),
    };
    // Note: In a real implementation, you might want to fetch counts for each status
    // For now, we just show the filtered total
    return counts;
  });

  ngOnInit(): void {
    this.loadMyOffers();
  }

  loadMyOffers(): void {
    this.loading.set(true);
    this.error.set(null);

    const params: MyOffersParams = {
      pageNumber: this.currentPage(),
      pageSize: this.pageSize(),
      sortBy: 'createdAt',
      sortDirection: 'desc',
    };

    // Apply status filter if not 'all'
    if (this.activeTab() !== 'all') {
      params.status = this.activeTab() as OfferStatus;
    }

    this.offersService.getMyOffers(params).subscribe({
      next: (response) => {
        this.offers.set(response.items);
        this.totalPages.set(response.totalPages);
        this.totalCount.set(response.totalCount);
        this.hasNextPage.set(response.hasNextPage);
        this.hasPreviousPage.set(response.hasPreviousPage);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Failed to load my offers:', err);
        this.error.set('Failed to load offers. Please try again later.');
        this.loading.set(false);
      },
    });
  }

  // Tab switching
  setActiveTab(tab: StatusTab): void {
    this.activeTab.set(tab);
    this.currentPage.set(1);
    this.loadMyOffers();
  }

  // Navigation
  onOfferClick(offer: OfferDto): void {
    // Navigate to offer-hubs page which shows both offer details and all hubs
    this.router.navigate(['/hubs/offer', offer.id]);
  }

  editOffer(offer: OfferDto, event: Event): void {
    event.stopPropagation();
    this.router.navigate(['/offeruser', offer.id, 'edit']);
  }

  deleteOffer(offer: OfferDto, event: Event): void {
    event.stopPropagation();

    this.confirmDialog
      .confirm({
        title: 'Delete Offer',
        message: `Are you sure you want to delete "${offer.title}"? This action cannot be undone.`,
        confirmText: 'Delete',
        cancelText: 'Cancel',
        confirmButtonClass: 'danger',
      })
      .then((result) => {
        if (result.confirmed) {
          this.performDelete(offer);
        }
      });
  }

  private performDelete(offer: OfferDto): void {
    this.offersService.deleteOffer(offer.id).subscribe({
      next: () => {
        this.toastService.success('Offer deleted successfully');
        this.loadMyOffers();
      },
      error: (err) => {
        console.error('Failed to delete offer:', err);
        if (err.error?.message?.includes('active hubs')) {
          this.toastService.error(
            'Cannot delete offer with active hubs. Please wait for all hubs to complete.'
          );
        } else {
          this.toastService.error(err.error?.message || 'Failed to delete offer');
        }
      },
    });
  }

  // Pagination
  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
      this.loadMyOffers();
    }
  }

  nextPage(): void {
    if (this.hasNextPage()) {
      this.goToPage(this.currentPage() + 1);
    }
  }

  previousPage(): void {
    if (this.hasPreviousPage()) {
      this.goToPage(this.currentPage() - 1);
    }
  }

  // Status styling
  getStatusColor(status?: OfferStatus | string): string {
    return this.offersService.getStatusColor(status as OfferStatus);
  }

  getStatusIcon(status?: OfferStatus | string): string {
    const icons: Record<string, string> = {
      PendingApproval: '',
      Active: '',
      Expired: '',
      Rejected: '',
      Inactive: '',
    };
    return icons[status || ''] || '';
  }

  // Date formatting
  formatDate(dateString: string): string {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;

    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }

  // Price formatting
  formatPrice(price: number): string {
    return price.toLocaleString('en-EG', { style: 'currency', currency: 'EGP' });
  }

  // Days left calculation
  getDaysLeft(validUntil: string): number {
    const expirationDate = new Date(validUntil);
    const today = new Date();
    const diffTime = expirationDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  }

  // Get offer image
  getOfferImage(offer: OfferDto): string {
    if (offer.imageUrls && offer.imageUrls.length > 0) {
      return offer.imageUrls[0];
    }
    return '';
  }

  // Check if offer can be edited
  canEdit(offer: OfferDto): boolean {
    // Can edit if pending, active, or rejected
    return ['PendingApproval', 'Active', 'Rejected', 'Inactive'].includes(offer.status);
  }

  // Check if offer can be deleted
  canDelete(offer: OfferDto): boolean {
    // Can only delete if no active hubs
    return offer.hubCount === 0;
  }

  refreshOffers(): void {
    this.loadMyOffers();
  }

  getPageNumbers(): number[] {
    const total = this.totalPages();
    const current = this.currentPage();
    const pages: number[] = [];

    let start = Math.max(1, current - 2);
    let end = Math.min(total, current + 2);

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
