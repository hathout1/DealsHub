import { Component, signal, inject, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AdminService } from '../../core/services/admin.service';
import { AdminOfferDto, OfferStatus } from '../../core/models/admin.models';
import { ToastService } from '../../shared/services/toast.service';
import { ConfirmDialogService } from '../../shared/services/confirm-dialog.service';
import { TableSkeletonComponent } from '../../shared/components/table-skeleton/table-skeleton.component';

type TabType = 'all' | 'pending';

@Component({
  standalone: true,
  selector: 'dh-admin-offers',
  imports: [CommonModule, FormsModule, TableSkeletonComponent],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-slate-900 dark:text-gray-700">Offers Management</h1>
          <p class="text-slate-600 dark:text-slate-400 mt-1">
            Review and moderate all offers on the platform
          </p>
        </div>
        <button
          (click)="createNewOffer()"
          class="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 
                 text-white font-medium rounded-lg transition-colors duration-200
                 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          <svg
            class="w-5 h-5"
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          Create New Offer
        </button>
      </div>

      <!-- Tabs -->
      <div class="border-b border-slate-200 dark:border-slate-700">
        <nav class="flex gap-4">
          <button (click)="switchTab('pending')" [class]="getTabClasses('pending')">
            Pending Approval @if (pendingCount() > 0) {
            <span
              class="ml-2 px-2 py-0.5 text-xs bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 rounded-full"
            >
              {{ pendingCount() }}
            </span>
            }
          </button>
          <button (click)="switchTab('all')" [class]="getTabClasses('all')">All Offers</button>
        </nav>
      </div>

      <!-- Filters -->
      <div
        class="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-4"
      >
        <div class="flex flex-wrap gap-4">
          <div class="flex-1 min-w-[200px]">
            <input
              type="text"
              [(ngModel)]="searchTerm"
              (ngModelChange)="onSearchChange()"
              placeholder="Search offers..."
              class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg 
                     bg-white dark:bg-slate-700 text-slate-900 dark:text-white
                     focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                     placeholder-slate-400 dark:placeholder-slate-500"
            />
          </div>
          @if (activeTab() === 'all') {
          <select
            [(ngModel)]="statusFilter"
            (ngModelChange)="onFilterChange()"
            class="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg 
                     bg-white dark:bg-slate-700 text-slate-900 dark:text-white
                     focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Status</option>
            <option value="Active">Active</option>
            <option value="PendingApproval">Pending</option>
            <option value="Rejected">Rejected</option>
            <option value="Expired">Expired</option>
            <option value="Inactive">Inactive</option>
          </select>
          }
          <button
            (click)="resetFilters()"
            class="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg 
                   hover:bg-slate-50 dark:hover:bg-slate-700 font-medium
                   text-slate-700 dark:text-slate-300"
          >
            Reset Filters
          </button>
        </div>
      </div>

      <!-- Loading State -->
      @if (isLoading()) {
      <div
        class="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700"
      >
        <app-table-skeleton [rows]="5"></app-table-skeleton>
      </div>
      } @else if (error()) {
      <!-- Error State -->
      <div
        class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 text-center"
      >
        <p class="text-red-600 dark:text-red-400 mb-4">{{ error() }}</p>
        <button
          (click)="loadOffers()"
          class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
        >
          Retry
        </button>
      </div>
      } @else {
      <!-- Offers Table -->
      <div
        class="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700"
      >
        @if (offers().length === 0) {
        <div class="text-center py-12">
          <p class="text-slate-500 dark:text-slate-400 text-lg">
            @if (activeTab() === 'pending') { No pending offers to review 🎉 } @else { No offers
            found }
          </p>
        </div>
        } @else {
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead
              class="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700"
            >
              <tr>
                <th
                  class="text-left py-4 px-6 text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Offer
                </th>
                <th
                  class="text-left py-4 px-6 text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Price
                </th>
                <th
                  class="text-left py-4 px-6 text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Status
                </th>
                <th
                  class="text-left py-4 px-6 text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Category
                </th>
                <th
                  class="text-left py-4 px-6 text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Created
                </th>
                <th
                  class="text-right py-4 px-6 text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-slate-700">
              @for (offer of offers(); track offer.id) {
              <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition">
                <td class="py-4 px-6">
                  <div class="flex items-center gap-4">
                    <img
                      [src]="getOfferImage(offer)"
                      [alt]="offer.title"
                      class="w-16 h-16 rounded-lg object-cover bg-slate-200 dark:bg-slate-700"
                      (error)="onImageError($event)"
                    />
                    <div class="max-w-xs">
                      <p class="font-semibold text-slate-900 dark:text-white line-clamp-1">
                        {{ offer.title }}
                      </p>
                      <p class="text-sm text-slate-600 dark:text-slate-400">
                        {{ offer.merchantName }}
                      </p>
                      <p class="text-xs text-slate-500 dark:text-slate-500 mt-1 line-clamp-1">
                        {{ offer.description }}
                      </p>
                    </div>
                  </div>
                </td>
                <td class="py-4 px-6">
                  <div>
                    <p class="font-semibold text-green-600">
                      {{ offer.discountedPrice | currency : 'EGP' : 'symbol' : '1.0-0' }}
                    </p>
                    @if (offer.originalPrice > offer.discountedPrice) {
                    <p class="text-sm text-slate-400 line-through">
                      {{ offer.originalPrice | currency : 'EGP' : 'symbol' : '1.0-0' }}
                    </p>
                    <p class="text-xs text-green-600">-{{ offer.discountPercentage }}%</p>
                    }
                  </div>
                </td>
                <td class="py-4 px-6">
                  <span [class]="getStatusClasses(offer.status)">
                    {{ getStatusLabel(offer.status) }}
                  </span>
                </td>
                <td class="py-4 px-6 text-sm text-slate-600 dark:text-slate-400">
                  {{ offer.categoryName || 'N/A' }}
                </td>
                <td class="py-4 px-6 text-sm text-slate-600 dark:text-slate-400">
                  {{ offer.createdAt | date : 'MMM d, yyyy' }}
                </td>
                <td class="py-4 px-6">
                  <div class="flex items-center justify-end gap-2">
                    @if (offer.status === 'PendingApproval') {
                    <button
                      (click)="approveOffer(offer)"
                      [disabled]="processingId() === offer.id"
                      class="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-sm rounded font-medium 
                                     disabled:opacity-50 disabled:cursor-not-allowed transition"
                    >
                      @if (processingId() === offer.id && processingAction() === 'approve') {
                      <span class="flex items-center gap-1">
                        <svg class="animate-spin h-3 w-3" fill="none" viewBox="0 0 24 24">
                          <circle
                            class="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            stroke-width="4"
                          ></circle>
                          <path
                            class="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                        ...
                      </span>
                      } @else { Approve }
                    </button>
                    <button
                      (click)="rejectOffer(offer)"
                      [disabled]="processingId() === offer.id"
                      class="px-3 py-1 bg-red-600 hover:bg-red-700 text-white text-sm rounded font-medium
                                     disabled:opacity-50 disabled:cursor-not-allowed transition"
                    >
                      @if (processingId() === offer.id && processingAction() === 'reject') {
                      <span class="flex items-center gap-1">
                        <svg class="animate-spin h-3 w-3" fill="none" viewBox="0 0 24 24">
                          <circle
                            class="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            stroke-width="4"
                          ></circle>
                          <path
                            class="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                        ...
                      </span>
                      } @else { Reject }
                    </button>
                    }
                    <button
                      (click)="viewOffer(offer)"
                      class="px-3 py-1 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 
                                   text-sm rounded font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition"
                    >
                      View
                    </button>
                    <button
                      (click)="deleteOffer(offer)"
                      [disabled]="processingId() === offer.id"
                      class="px-3 py-1 border border-red-300 dark:border-red-700 text-red-600 dark:text-red-400
                                   text-sm rounded font-medium hover:bg-red-50 dark:hover:bg-red-900/20 transition
                                   disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
              }
            </tbody>
          </table>
        </div>

        <!-- Pagination -->
        <div
          class="flex items-center justify-between px-6 py-4 border-t border-slate-200 dark:border-slate-700"
        >
          <p class="text-sm text-slate-600 dark:text-slate-400">
            Showing {{ (page() - 1) * pageSize() + 1 }} to
            {{ Math.min(page() * pageSize(), total()) }} of {{ total() }} results
          </p>
          <div class="flex gap-2">
            <button
              (click)="goToPage(page() - 1)"
              [disabled]="page() <= 1"
              class="px-3 py-1 border border-slate-300 dark:border-slate-600 rounded text-sm 
                         hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed
                         text-slate-700 dark:text-slate-300"
            >
              Previous
            </button>
            @for (p of pageNumbers(); track p) {
            <button
              (click)="goToPage(p)"
              [class]="
                p === page()
                  ? 'px-3 py-1 bg-blue-600 text-white rounded text-sm'
                  : 'px-3 py-1 border border-slate-300 dark:border-slate-600 rounded text-sm hover:bg-slate-50 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300'
              "
            >
              {{ p }}
            </button>
            }
            <button
              (click)="goToPage(page() + 1)"
              [disabled]="page() >= totalPages()"
              class="px-3 py-1 border border-slate-300 dark:border-slate-600 rounded text-sm 
                         hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed
                         text-slate-700 dark:text-slate-300"
            >
              Next
            </button>
          </div>
        </div>
        }
      </div>
      }

      <!-- Offer Detail Modal -->
      @if (selectedOffer()) {
      <div
        class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        (click)="closeOfferDetail()"
      >
        <div
          class="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          (click)="$event.stopPropagation()"
        >
          @if (selectedOffer(); as offer) {
          <!-- Modal Header -->
          <div
            class="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between"
          >
            <h3 class="text-lg font-semibold text-slate-900 dark:text-white">Offer Details</h3>
            <button
              (click)="closeOfferDetail()"
              class="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition"
            >
              <svg
                class="w-5 h-5 text-slate-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <!-- Modal Body -->
          <div class="px-6 py-4 space-y-4">
            <!-- Image -->
            <img
              [src]="getOfferImage(offer)"
              [alt]="offer.title"
              class="w-full h-48 object-cover rounded-lg bg-slate-200 dark:bg-slate-700"
              (error)="onImageError($event)"
            />

            <!-- Title & Status -->
            <div class="flex items-start justify-between gap-4">
              <h4 class="text-xl font-bold text-slate-900 dark:text-white">{{ offer.title }}</h4>
              <span [class]="getStatusClasses(offer.status)">{{
                getStatusLabel(offer.status)
              }}</span>
            </div>

            <!-- Description -->
            <p class="text-slate-600 dark:text-slate-400">{{ offer.description }}</p>

            <!-- Price Info -->
            <div class="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
              <div class="grid grid-cols-3 gap-4 text-center">
                <div>
                  <p class="text-sm text-slate-500 dark:text-slate-400">Original Price</p>
                  <p class="text-lg font-semibold text-slate-900 dark:text-white">
                    {{ offer.originalPrice | currency : 'EGP' : 'symbol' : '1.0-0' }}
                  </p>
                </div>
                <div>
                  <p class="text-sm text-slate-500 dark:text-slate-400">Discounted Price</p>
                  <p class="text-lg font-semibold text-green-600">
                    {{ offer.discountedPrice | currency : 'EGP' : 'symbol' : '1.0-0' }}
                  </p>
                </div>
                <div>
                  <p class="text-sm text-slate-500 dark:text-slate-400">Discount</p>
                  <p class="text-lg font-semibold text-green-600">
                    {{ offer.discountPercentage }}%
                  </p>
                </div>
              </div>
            </div>

            <!-- Details Grid -->
            <div class="grid grid-cols-2 gap-4">
              <div>
                <p class="text-sm text-slate-500 dark:text-slate-400">Merchant</p>
                <p class="font-medium text-slate-900 dark:text-white">{{ offer.merchantName }}</p>
              </div>
              <div>
                <p class="text-sm text-slate-500 dark:text-slate-400">Contact</p>
                <p class="font-medium text-slate-900 dark:text-white">
                  {{ offer.merchantContactInfo }}
                </p>
              </div>
              <div>
                <p class="text-sm text-slate-500 dark:text-slate-400">Category</p>
                <p class="font-medium text-slate-900 dark:text-white">
                  {{ offer.categoryName || 'N/A' }}
                </p>
              </div>
              <div>
                <p class="text-sm text-slate-500 dark:text-slate-400">Created</p>
                <p class="font-medium text-slate-900 dark:text-white">
                  {{ offer.createdAt | date : 'medium' }}
                </p>
              </div>
              <div>
                <p class="text-sm text-slate-500 dark:text-slate-400">Valid From</p>
                <p class="font-medium text-slate-900 dark:text-white">
                  {{ offer.validFrom | date : 'mediumDate' }}
                </p>
              </div>
              <div>
                <p class="text-sm text-slate-500 dark:text-slate-400">Valid Until</p>
                <p class="font-medium text-slate-900 dark:text-white">
                  {{ offer.validUntil | date : 'mediumDate' }}
                </p>
              </div>
            </div>

            <!-- Terms & Conditions -->
            @if (offer.termsAndConditions) {
            <div>
              <p class="text-sm text-slate-500 dark:text-slate-400 mb-1">Terms & Conditions</p>
              <p
                class="text-sm text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-700/50 rounded-lg p-3"
              >
                {{ offer.termsAndConditions }}
              </p>
            </div>
            }

            <!-- Rejection Reason -->
            @if (offer.status === 'Rejected' && offer.rejectionReason) {
            <div
              class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-3"
            >
              <p class="text-sm text-red-600 dark:text-red-400 font-medium">Rejection Reason:</p>
              <p class="text-sm text-red-700 dark:text-red-300">{{ offer.rejectionReason }}</p>
            </div>
            }
          </div>

          <!-- Modal Footer -->
          <div
            class="px-6 py-4 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3"
          >
            @if (offer.status === 'PendingApproval') {
            <button
              (click)="approveOffer(offer); closeOfferDetail()"
              class="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition"
            >
              Approve
            </button>
            <button
              (click)="rejectOffer(offer); closeOfferDetail()"
              class="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition"
            >
              Reject
            </button>
            }
            <button
              (click)="closeOfferDetail()"
              class="px-4 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 
                         text-slate-700 dark:text-slate-300 rounded-lg font-medium transition"
            >
              Close
            </button>
          </div>
          }
        </div>
      </div>
      }
    </div>
  `,
})
export class AdminOffersComponent implements OnInit {
  private adminService = inject(AdminService);
  private toast = inject(ToastService);
  private confirmDialog = inject(ConfirmDialogService);
  private router = inject(Router);

  // State
  offers = signal<AdminOfferDto[]>([]);
  isLoading = signal(true);
  error = signal<string | null>(null);
  activeTab = signal<TabType>('pending');

  // Pagination
  page = signal(1);
  pageSize = signal(10);
  total = signal(0);
  totalPages = signal(0);
  pendingCount = signal(0);

  // Filters
  searchTerm = '';
  statusFilter = '';
  private searchTimeout: any;

  // Processing state
  processingId = signal<number | null>(null);
  processingAction = signal<'approve' | 'reject' | 'delete' | null>(null);

  // Detail modal
  selectedOffer = signal<AdminOfferDto | null>(null);

  // Helper for template
  Math = Math;

  pageNumbers = computed(() => {
    const total = this.totalPages();
    const current = this.page();
    const pages: number[] = [];

    let start = Math.max(1, current - 2);
    let end = Math.min(total, current + 2);

    // Adjust if at the start or end
    if (current <= 3) {
      end = Math.min(5, total);
    }
    if (current >= total - 2) {
      start = Math.max(1, total - 4);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    return pages;
  });

  ngOnInit(): void {
    this.loadOffers();
    this.loadPendingCount();
  }

  switchTab(tab: TabType): void {
    if (this.activeTab() === tab) return;
    this.activeTab.set(tab);
    this.page.set(1);
    this.statusFilter = '';
    this.loadOffers();
  }

  loadOffers(): void {
    this.isLoading.set(true);
    this.error.set(null);

    const request =
      this.activeTab() === 'pending'
        ? this.adminService.getPendingOffers(this.page(), this.pageSize())
        : this.adminService.getOffers(this.page(), this.pageSize(), this.statusFilter || undefined);

    request.subscribe({
      next: (response) => {
        const mappedItems = response.items.map((offer) => ({
          ...offer,
          categoryName:
            offer.categoryName ||
            (offer as any).category?.name ||
            (offer as any).category?.title ||
            (offer as any).category ||
            null,
        }));

        this.offers.set(mappedItems);
        this.total.set(response.total ?? response.totalCount ?? 0);
        this.totalPages.set(
          (response.totalPages ??
            Math.ceil((response.total ?? response.totalCount ?? 0) / this.pageSize())) ||
            1
        );
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to load offers', err);
        this.error.set(err.error?.message || 'Failed to load offers. Please try again.');
        this.isLoading.set(false);
        this.toast.error('Failed to load offers');
      },
    });
  }

  private loadPendingCount(): void {
    this.adminService.getPendingOffers(1, 1).subscribe({
      next: (response) => {
        this.pendingCount.set(response.total ?? response.totalCount ?? 0);
      },
      error: () => {
        // Silent fail
      },
    });
  }

  onSearchChange(): void {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.page.set(1);
      this.loadOffers();
    }, 300);
  }

  onFilterChange(): void {
    this.page.set(1);
    this.loadOffers();
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.statusFilter = '';
    this.page.set(1);
    this.loadOffers();
  }

  goToPage(newPage: number): void {
    if (newPage < 1 || newPage > this.totalPages()) return;
    this.page.set(newPage);
    this.loadOffers();
  }

  async approveOffer(offer: AdminOfferDto): Promise<void> {
    this.processingId.set(offer.id);
    this.processingAction.set('approve');

    this.adminService.approveOffer(offer.id).subscribe({
      next: (response) => {
        this.toast.success(`Offer "${offer.title}" has been approved!`);
        this.processingId.set(null);
        this.processingAction.set(null);
        this.loadOffers();
        this.loadPendingCount();
      },
      error: (err) => {
        console.error('Failed to approve offer', err);
        this.toast.error(err.error?.message || 'Failed to approve offer');
        this.processingId.set(null);
        this.processingAction.set(null);
      },
    });
  }

  async rejectOffer(offer: AdminOfferDto): Promise<void> {
    const result = await this.confirmDialog.confirmReject(offer.title);

    if (!result.confirmed) return;

    this.processingId.set(offer.id);
    this.processingAction.set('reject');

    const rejectRequest = {
      Status: 'Rejected', // ✅ Backend expects Status field
      Reason: result.reason || '', // PascalCase for backend
      reason: result.reason || '', // Keep lowercase as fallback
    };
    console.log('🚫 Rejecting offer', offer.id, 'with request:', rejectRequest);

    this.adminService.rejectOffer(offer.id, rejectRequest).subscribe({
      next: (response) => {
        this.toast.success(`Offer "${offer.title}" has been rejected`);
        this.processingId.set(null);
        this.processingAction.set(null);
        this.loadOffers();
        this.loadPendingCount();
      },
      error: (err) => {
        console.error('❌ Failed to reject offer', err);
        console.error('Error details:', JSON.stringify(err.error, null, 2));
        console.error('Status:', err.status);
        console.error('URL:', err.url);

        let errorMessage = 'Failed to reject offer';
        if (err.error?.errors) {
          const errors = Object.entries(err.error.errors)
            .map(([key, value]) => `${key}: ${value}`)
            .join(', ');
          errorMessage = `Validation errors: ${errors}`;
        } else if (err.error?.message) {
          errorMessage = err.error.message;
        }

        this.toast.error(errorMessage);
        this.processingId.set(null);
        this.processingAction.set(null);
      },
    });
  }

  async deleteOffer(offer: AdminOfferDto): Promise<void> {
    const result = await this.confirmDialog.confirmDelete(offer.title, 'offer');

    if (!result.confirmed) return;

    this.processingId.set(offer.id);
    this.processingAction.set('delete');

    this.adminService.deleteOffer(offer.id).subscribe({
      next: () => {
        this.toast.success(`Offer "${offer.title}" has been deleted`);
        this.processingId.set(null);
        this.processingAction.set(null);
        this.loadOffers();
        this.loadPendingCount();
      },
      error: (err) => {
        console.error('Failed to delete offer', err);
        this.toast.error(err.error?.message || 'Failed to delete offer');
        this.processingId.set(null);
        this.processingAction.set(null);
      },
    });
  }

  viewOffer(offer: AdminOfferDto): void {
    const mappedOffer: AdminOfferDto = {
      ...offer,
      categoryName:
        offer.categoryName ||
        (offer as any).category?.name ||
        (offer as any).category?.title ||
        (offer as any).category ||
        null,
    };

    // Use list payload to avoid 405 until backend detail endpoint is available
    this.selectedOffer.set(mappedOffer);
  }

  closeOfferDetail(): void {
    this.selectedOffer.set(null);
  }

  getOfferImage(offer: AdminOfferDto): string {
    if (!offer.imageUrls) return 'assets/images/placeholder.jpg';
    const firstImage = offer.imageUrls.split(',')[0]?.trim();
    return firstImage || 'assets/images/placeholder.jpg';
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'assets/images/placeholder.jpg';
  }

  getTabClasses(tab: TabType): string {
    const base = 'px-4 py-3 text-sm font-medium border-b-2 transition';
    if (this.activeTab() === tab) {
      return `${base} border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400`;
    }
    return `${base} border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white`;
  }

  getStatusClasses(status: string): string {
    const base = 'px-3 py-1 rounded-full text-xs font-medium border';
    switch (status) {
      case 'Active':
        return `${base} bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800`;
      case 'PendingApproval':
        return `${base} bg-yellow-100 text-yellow-700 border-yellow-200 dark:bg-yellow-900/30 dark:text-yellow-400 dark:border-yellow-800`;
      case 'Rejected':
        return `${base} bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800`;
      case 'Expired':
        return `${base} bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-700 dark:text-slate-400 dark:border-slate-600`;
      case 'Inactive':
        return `${base} bg-gray-100 text-gray-700 border-gray-200 dark:bg-gray-700 dark:text-gray-400 dark:border-gray-600`;
      default:
        return `${base} bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-700 dark:text-slate-400 dark:border-slate-600`;
    }
  }

  getStatusLabel(status: string): string {
    switch (status) {
      case 'PendingApproval':
        return 'Pending';
      default:
        return status;
    }
  }

  createNewOffer(): void {
    this.router.navigate(['/admin/offers/create']);
  }
}
