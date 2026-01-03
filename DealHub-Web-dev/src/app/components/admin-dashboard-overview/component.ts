import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { AdminService } from '../../core/services/admin.service';
import { AdminDashboard, AdminOfferDto } from '../../core/models/admin.models';
import { ToastService } from '../../shared/services/toast.service';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';

interface StatCard {
  label: string;
  value: number;
  change: string;
  icon: string;
  route?: string;
}

@Component({
  standalone: true,
  selector: 'dh-admin-dashboard-overview',
  imports: [CommonModule, LoadingSpinnerComponent],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div>
        <h1 class="text-3xl font-bold text-slate-900 dark:text-gray-700">Dashboard</h1>
        <p class="text-slate-600 dark:text-slate-400 mt-1">
          Welcome back! Here's what's happening with DealHub.
        </p>
      </div>

      <!-- Loading State -->
      @if (isLoading()) {
      <div class="flex justify-center py-12">
        <app-loading-spinner size="lg" text="Loading dashboard..."></app-loading-spinner>
      </div>
      } @else if (error()) {
      <!-- Error State -->
      <div
        class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 text-center"
      >
        <p class="text-red-600 dark:text-red-400 mb-4">{{ error() }}</p>
        <button
          (click)="loadDashboard()"
          class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
        >
          Retry
        </button>
      </div>
      } @else {
      <!-- Stats Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        @for (stat of stats(); track stat.label) {
        <div
          class="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700 hover:shadow-md transition cursor-pointer"
          [class.ring-2]="stat.label === 'Pending Approval' && stat.value > 0"
          [class.ring-amber-400]="stat.label === 'Pending Approval' && stat.value > 0"
          (click)="stat.route && navigateTo(stat.route)"
        >
          <div class="flex items-start justify-between">
            <div class="flex-1">
              <p class="text-sm font-medium text-slate-600 dark:text-slate-400">{{ stat.label }}</p>
              <p class="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                {{ stat.value | number }}
              </p>
              @if (stat.change) {
              <p class="text-xs text-green-600 dark:text-green-400 mt-2 flex items-center gap-1">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M5 10l7-7m0 0l7 7m-7-7v18"
                  />
                </svg>
                {{ stat.change }}
              </p>
              }
            </div>
            <div class="text-3xl opacity-20">{{ stat.icon }}</div>
          </div>
        </div>
        }
      </div>

      <!-- Additional Stats Row -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- User Stats -->
        <div
          class="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700"
        >
          <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">User Statistics</h3>
          <div class="space-y-3">
            <div class="flex justify-between items-center">
              <span class="text-slate-600 dark:text-slate-400">Total Users</span>
              <span class="font-semibold text-slate-900 dark:text-white">{{
                dashboard()?.totalUsers | number
              }}</span>
            </div>
            <div class="flex justify-between items-center">
              <span class="text-slate-600 dark:text-slate-400">Active Users</span>
              <span class="font-semibold text-green-600">{{
                dashboard()?.activeUsers | number
              }}</span>
            </div>
            <div class="flex justify-between items-center">
              <span class="text-slate-600 dark:text-slate-400">Suspended Users</span>
              <span class="font-semibold text-red-600">{{
                dashboard()?.suspendedUsers | number
              }}</span>
            </div>
            @if (dashboard()?.newUsersThisMonth) {
            <div
              class="flex justify-between items-center pt-2 border-t border-slate-200 dark:border-slate-700"
            >
              <span class="text-slate-600 dark:text-slate-400">New This Month</span>
              <span class="font-semibold text-blue-600"
                >+{{ dashboard()?.newUsersThisMonth | number }}</span
              >
            </div>
            }
          </div>
        </div>

        <!-- Offer Stats -->
        <div
          class="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700"
        >
          <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">
            Offer Statistics
          </h3>
          <div class="space-y-3">
            <div class="flex justify-between items-center">
              <span class="text-slate-600 dark:text-slate-400">Total Offers</span>
              <span class="font-semibold text-slate-900 dark:text-white">{{
                dashboard()?.totalOffers | number
              }}</span>
            </div>
            <div class="flex justify-between items-center">
              <span class="text-slate-600 dark:text-slate-400">Active Offers</span>
              <span class="font-semibold text-green-600">{{
                dashboard()?.activeOffers | number
              }}</span>
            </div>
            <div class="flex justify-between items-center">
              <span class="text-slate-600 dark:text-slate-400">Pending Approval</span>
              <span class="font-semibold text-amber-600">{{
                dashboard()?.draftOffers | number
              }}</span>
            </div>
            <div class="flex justify-between items-center">
              <span class="text-slate-600 dark:text-slate-400">Expired Offers</span>
              <span class="font-semibold text-slate-500">{{
                dashboard()?.expiredOffers | number
              }}</span>
            </div>
          </div>
        </div>

        <!-- Hub Stats -->
        <div
          class="bg-white dark:bg-slate-800 rounded-lg p-6 border border-slate-200 dark:border-slate-700"
        >
          <h3 class="text-lg font-semibold text-slate-900 dark:text-white mb-4">Hub Statistics</h3>
          <div class="space-y-3">
            <div class="flex justify-between items-center">
              <span class="text-slate-600 dark:text-slate-400">Total Hubs</span>
              <span class="font-semibold text-slate-900 dark:text-white">{{
                dashboard()?.totalHubs | number
              }}</span>
            </div>
            <div class="flex justify-between items-center">
              <span class="text-slate-600 dark:text-slate-400">Active Hubs</span>
              <span class="font-semibold text-green-600">{{
                dashboard()?.activeHubs | number
              }}</span>
            </div>
            <div class="flex justify-between items-center">
              <span class="text-slate-600 dark:text-slate-400">Completed Hubs</span>
              <span class="font-semibold text-blue-600">{{
                dashboard()?.completedHubs | number
              }}</span>
            </div>
            <div class="flex justify-between items-center">
              <span class="text-slate-600 dark:text-slate-400">Cancelled Hubs</span>
              <span class="font-semibold text-red-600">{{
                dashboard()?.cancelledHubs | number
              }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Quick Actions -->
      <div
        class="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6"
      >
        <div class="flex items-center justify-between mb-4">
          <div>
            <h2 class="text-xl font-bold text-slate-900 dark:text-white">Quick Actions</h2>
            <p class="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Common administrative tasks
            </p>
          </div>
        </div>
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            (click)="navigateTo('/admin/offers')"
            class="flex items-center gap-4 p-4 border-2 border-blue-200 dark:border-blue-800 bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/30 dark:to-blue-800/30 rounded-lg hover:shadow-md transition text-left"
          >
            <div
              class="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center text-white text-xl"
            >
              📦
            </div>
            <div>
              <h3 class="font-semibold text-slate-900 dark:text-white">Review Pending Offers</h3>
              @if (dashboard()?.draftOffers) {
              <span class="text-sm text-blue-600 dark:text-blue-400"
                >({{ dashboard()?.draftOffers }} pending)</span
              >
              }
            </div>
          </button>
          <button
            (click)="navigateTo('/admin/users')"
            class="flex items-center gap-4 p-4 border-2 border-green-200 dark:border-green-800 bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/30 dark:to-green-800/30 rounded-lg hover:shadow-md transition text-left"
          >
            <div
              class="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center text-white text-xl"
            >
              👥
            </div>
            <h3 class="font-semibold text-slate-900 dark:text-white">Manage Users</h3>
          </button>
          <button
            (click)="navigateTo('/admin/hubs')"
            class="flex items-center gap-4 p-4 border-2 border-purple-200 dark:border-purple-800 bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/30 dark:to-purple-800/30 rounded-lg hover:shadow-md transition text-left"
          >
            <div
              class="w-12 h-12 bg-purple-600 rounded-lg flex items-center justify-center text-white text-xl"
            >
              💬
            </div>
            <h3 class="font-semibold text-slate-900 dark:text-white">View All Hubs</h3>
          </button>
        </div>
      </div>

      <!-- Recent Offers Table -->
      <div
        class="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-6"
      >
        <div class="flex items-center justify-between mb-4">
          <div>
            <h2 class="text-xl font-bold text-slate-900 dark:text-white">Recent Offers</h2>
            <p class="text-sm text-slate-600 dark:text-slate-400 mt-1">
              Latest offers submitted to the platform
            </p>
          </div>
          <button
            (click)="navigateTo('/admin/offers')"
            class="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 text-sm font-medium"
          >
            View All →
          </button>
        </div>

        @if (recentOffers().length === 0) {
        <div class="text-center py-8 text-slate-500 dark:text-slate-400">No offers found</div>
        } @else {
        <div class="overflow-x-auto">
          <table class="w-full">
            <thead class="border-b border-slate-200 dark:border-slate-700">
              <tr>
                <th
                  class="text-left py-3 px-4 text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Offer
                </th>
                <th
                  class="text-left py-3 px-4 text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Price
                </th>
                <th
                  class="text-left py-3 px-4 text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Status
                </th>
                <th
                  class="text-left py-3 px-4 text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Category
                </th>
                <th
                  class="text-left py-3 px-4 text-sm font-semibold text-slate-700 dark:text-slate-300"
                >
                  Created
                </th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-200 dark:divide-slate-700">
              @for (offer of recentOffers(); track offer.id) {
              <tr class="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition">
                <td class="py-4 px-4">
                  <div class="flex items-center gap-3">
                    <img
                      [src]="getOfferImage(offer)"
                      [alt]="offer.title"
                      class="w-12 h-12 rounded-lg object-cover bg-slate-200 dark:bg-slate-700"
                      (error)="onImageError($event)"
                    />
                    <div>
                      <p class="font-semibold text-slate-900 dark:text-white line-clamp-1">
                        {{ offer.title }}
                      </p>
                      <p class="text-sm text-slate-600 dark:text-slate-400">
                        {{ offer.merchantName }}
                      </p>
                    </div>
                  </div>
                </td>
                <td class="py-4 px-4">
                  <div>
                    <p class="font-semibold text-green-600">
                      {{ offer.discountedPrice | currency : 'EGP' : 'symbol' : '1.0-0' }}
                    </p>
                    @if (offer.originalPrice > offer.discountedPrice) {
                    <p class="text-sm text-slate-400 line-through">
                      {{ offer.originalPrice | currency : 'EGP' : 'symbol' : '1.0-0' }}
                    </p>
                    }
                  </div>
                </td>
                <td class="py-4 px-4">
                  <span [class]="getStatusClasses(offer.status)">
                    {{ getStatusLabel(offer.status) }}
                  </span>
                </td>
                <td class="py-4 px-4 text-sm text-slate-600 dark:text-slate-400">
                  {{ offer.categoryName || 'N/A' }}
                </td>
                <td class="py-4 px-4 text-sm text-slate-600 dark:text-slate-400">
                  {{ offer.createdAt | date : 'MMM d, yyyy' }}
                </td>
              </tr>
              }
            </tbody>
          </table>
        </div>
        }
      </div>
      }
    </div>
  `,
})
export class AdminDashboardOverviewComponent implements OnInit {
  private router = inject(Router);
  private adminService = inject(AdminService);
  private toast = inject(ToastService);

  dashboard = signal<AdminDashboard | null>(null);
  recentOffers = signal<AdminOfferDto[]>([]);
  isLoading = signal(true);
  error = signal<string | null>(null);

  stats = signal<StatCard[]>([]);

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.isLoading.set(true);
    this.error.set(null);

    // Load dashboard stats
    this.adminService.getDashboard().subscribe({
      next: (data) => {
        this.dashboard.set(data);
        this.updateStats(data);
        this.loadRecentOffers();
      },
      error: (err) => {
        console.error('Failed to load dashboard', err);
        this.error.set(err.error?.message || 'Failed to load dashboard. Please try again.');
        this.isLoading.set(false);
        this.toast.error('Failed to load dashboard statistics');
      },
    });
  }

  private loadRecentOffers(): void {
    this.adminService.getOffers(1, 5).subscribe({
      next: (response) => {
        this.recentOffers.set(response.items);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to load recent offers', err);
        // Don't show error for offers, just show empty list
        this.recentOffers.set([]);
        this.isLoading.set(false);
      },
    });
  }

  private updateStats(data: AdminDashboard): void {
    this.stats.set([
      {
        label: 'Total Offers',
        value: data.totalOffers,
        change: data.activeOffers > 0 ? `${data.activeOffers} active` : '',
        icon: '📦',
        route: '/admin/offers',
      },
      {
        label: 'Total Users',
        value: data.totalUsers,
        change: data.newUsersThisMonth > 0 ? `+${data.newUsersThisMonth} this month` : '',
        icon: '👥',
        route: '/admin/users',
      },
      {
        label: 'Active Hubs',
        value: data.activeHubs,
        change: data.completedHubs > 0 ? `${data.completedHubs} completed` : '',
        icon: '💬',
        route: '/admin/hubs',
      },
      {
        label: 'Pending Approval',
        value: data.draftOffers,
        change: data.draftOffers > 0 ? 'Requires attention' : 'All clear!',
        icon: '⏰',
        route: '/admin/offers',
      },
    ]);
  }

  getOfferImage(offer: AdminOfferDto): string {
    if (!offer.imageUrls) return 'assets/images/placeholder.jpg';
    // imageUrls might be comma-separated
    const firstImage = offer.imageUrls.split(',')[0]?.trim();
    return firstImage || 'assets/images/placeholder.jpg';
  }

  onImageError(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.src = 'assets/images/placeholder.jpg';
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

  navigateTo(path: string): void {
    this.router.navigate([path]);
  }
}
