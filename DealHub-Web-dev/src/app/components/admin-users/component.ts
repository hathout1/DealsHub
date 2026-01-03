import { Component, signal, inject, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../core/services/admin.service';
import { AdminUserDto, AdminUserActivity } from '../../core/models/admin.models';
import { ToastService } from '../../shared/services/toast.service';
import { ConfirmDialogService } from '../../shared/services/confirm-dialog.service';
import { TableSkeletonComponent } from '../../shared/components/table-skeleton/table-skeleton.component';

@Component({
  standalone: true,
  selector: 'dh-admin-users',
  imports: [CommonModule, FormsModule, TableSkeletonComponent],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-slate-900 dark:text-gray-700">Users Management</h1>
          <p class="text-slate-600 dark:text-slate-400">Manage users, roles, and access</p>
        </div>
        <button
          (click)="loadUsers()"
          class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-sm transition"
        >
          Refresh
        </button>
      </div>

      <!-- Filters and content container -->
      <div
        class="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden"
      >
        <div class="p-4 border-b border-slate-200 dark:border-slate-700">
          <div class="flex flex-wrap gap-4">
            <div class="flex-1 min-w-[200px]">
              <input
                type="text"
                [(ngModel)]="searchTerm"
                (ngModelChange)="onSearchChange()"
                placeholder="Search users by name or email..."
                class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg 
                       bg-white dark:bg-slate-700 text-slate-900 dark:text-white
                       focus:ring-2 focus:ring-blue-500 focus:border-blue-500
                       placeholder-slate-400 dark:placeholder-slate-500"
              />
            </div>
            <select
              [(ngModel)]="statusFilter"
              (ngModelChange)="onFilterChange()"
              class="px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg 
                     bg-white dark:bg-slate-700 text-slate-900 dark:text-white
                     focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Status</option>
              <option value="Active">Active</option>
              <option value="Suspended">Suspended</option>
              <option value="Inactive">Inactive</option>
            </select>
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

        @if (isLoading()) {
        <div class="p-4">
          <app-table-skeleton [rows]="5"></app-table-skeleton>
        </div>
        } @else if (error()) {
        <div class="p-6 text-center">
          <div
            class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 inline-block"
          >
            <p class="text-red-600 dark:text-red-400 mb-4">{{ error() }}</p>
            <button
              (click)="loadUsers()"
              class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
            >
              Retry
            </button>
          </div>
        </div>
        } @else if (users().length === 0) {
        <div class="p-8 text-center">
          <p class="text-slate-500 dark:text-slate-400 text-lg">No users found</p>
        </div>
        } @else {
        <div class="p-4">
          <div class="grid gap-4">
            @for (user of users(); track user.id) {
            <div
              class="rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/60 p-4 transition hover:shadow-md"
            >
              <div class="flex flex-wrap items-start justify-between gap-4">
                <div class="flex items-center gap-3 min-w-[200px]">
                  @if (user.profileImageUrl) {
                  <img
                    [src]="user.profileImageUrl"
                    [alt]="user.fullName"
                    class="w-12 h-12 rounded-full object-cover shadow-sm"
                    (error)="onImageError($event, user)"
                  />
                  } @else {
                  <div
                    class="w-12 h-12 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold shadow-sm"
                  >
                    {{ getInitials(user) }}
                  </div>
                  }
                  <div class="space-y-1">
                    <div class="flex items-center gap-2 flex-wrap">
                      <span class="font-semibold text-slate-900 dark:text-white text-base">
                        {{ user.fullName }}
                      </span>
                      @if (user.emailConfirmed) {
                      <span class="text-green-500" title="Email verified">✓</span>
                      }
                    </div>
                    <div
                      class="text-sm text-slate-600 dark:text-slate-400 break-words max-w-[260px]"
                    >
                      {{ user.email }}
                    </div>
                  </div>
                </div>

                <div class="flex flex-wrap items-center gap-2 text-sm">
                  <span [class]="getRoleClasses(user.role)">{{ user.role }}</span>
                  <span [class]="getStatusClasses(user.status)">{{ user.status }}</span>
                  <div
                    class="flex items-center gap-1 px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                      />
                    </svg>
                    <span>{{ user.offersCount || 0 }} offers</span>
                  </div>
                  <div
                    class="flex items-center gap-1 px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                      />
                    </svg>
                    <span>{{ user.hubsCount || 0 }} hubs</span>
                  </div>
                  <div
                    class="flex items-center gap-2 text-slate-600 dark:text-slate-300 px-2 py-1 rounded-full bg-slate-100 dark:bg-slate-800"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                    <span>Joined {{ user.createdAt | date : 'mediumDate' }}</span>
                  </div>
                </div>
              </div>

              <div
                class="mt-3 flex flex-wrap items-center justify-end gap-2 border-t border-slate-200 dark:border-slate-700 pt-3"
              >
                <button
                  (click)="viewUser(user)"
                  class="px-3 py-1 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 text-sm rounded font-medium hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                >
                  View
                </button>
                @if (user.role !== 'Admin') {
                <button
                  (click)="resetOfferCooldown(user)"
                  [disabled]="processingId() === user.id"
                  class="px-3 py-1 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300 text-sm rounded font-semibold hover:bg-blue-50 dark:hover:bg-blue-900/20 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Reset offer creation cooldown"
                >
                  Reset Offer
                </button>
                <button
                  (click)="resetHubCooldown(user)"
                  [disabled]="processingId() === user.id"
                  class="px-3 py-1 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 text-sm rounded font-semibold hover:bg-green-50 dark:hover:bg-green-900/20 transition disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Reset hub creation cooldown"
                >
                  Reset Hub
                </button>
                } @if (user.status === 'Active' && user.role !== 'Admin') {
                <button
                  (click)="suspendUser(user)"
                  [disabled]="processingId() === user.id"
                  class="px-3 py-1 border border-amber-300 dark:border-amber-700 text-amber-600 dark:text-amber-400 text-sm rounded font-semibold hover:bg-amber-50 dark:hover:bg-amber-900/20 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Suspend
                </button>
                } @if (user.status === 'Suspended') {
                <button
                  (click)="activateUser(user)"
                  [disabled]="processingId() === user.id"
                  class="px-3 py-1 bg-green-600 hover:bg-green-700 text-white text-sm rounded font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Activate
                </button>
                } @if (user.role !== 'Admin') {
                <button
                  (click)="deleteUser(user)"
                  [disabled]="processingId() === user.id"
                  class="px-3 py-1 border border-red-300 dark:border-red-700 text-red-600 dark:text-red-400 text-sm rounded font-semibold hover:bg-red-50 dark:hover:bg-red-900/20 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Delete
                </button>
                }
              </div>
            </div>
            }
          </div>

          <div
            class="flex items-center justify-between px-2 py-4 md:px-6 border-t border-slate-200 dark:border-slate-700"
          >
            <p class="text-sm text-slate-600 dark:text-slate-400">
              Showing {{ (page() - 1) * pageSize() + 1 }} to
              {{ Math.min(page() * pageSize(), total()) }} of {{ total() }} users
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
        </div>
        }
      </div>

      <!-- User Detail Modal -->
      @if (selectedUser()) {
      <div
        class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        (click)="closeUserDetail()"
      >
        <div
          class="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
          (click)="$event.stopPropagation()"
        >
          @if (selectedUser(); as user) {
          <!-- Modal Header -->
          <div
            class="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between"
          >
            <h3 class="text-lg font-semibold text-slate-900 dark:text-white">User Details</h3>
            <button
              (click)="closeUserDetail()"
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
          <div class="px-6 py-4 space-y-6">
            <!-- User Profile Header -->
            <div class="flex items-center gap-4">
              @if (user.profileImageUrl) {
              <img
                [src]="user.profileImageUrl"
                [alt]="user.fullName"
                class="w-20 h-20 rounded-full object-cover"
              />
              } @else {
              <div
                class="w-20 h-20 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white text-2xl font-bold"
              >
                {{ getInitials(user) }}
              </div>
              }
              <div>
                <h4 class="text-xl font-bold text-slate-900 dark:text-white">
                  {{ user.fullName }}
                </h4>
                <p class="text-slate-600 dark:text-slate-400">{{ user.email }}</p>
                <div class="flex items-center gap-2 mt-2">
                  <span [class]="getRoleClasses(user.role)">{{ user.role }}</span>
                  <span [class]="getStatusClasses(user.status)">{{ user.status }}</span>
                </div>
              </div>
            </div>

            <!-- Details Grid -->
            <div class="grid grid-cols-2 gap-4">
              <div>
                <p class="text-sm text-slate-500 dark:text-slate-400">User ID</p>
                <p class="font-medium text-slate-900 dark:text-white">#{{ user.id }}</p>
              </div>
              <div>
                <p class="text-sm text-slate-500 dark:text-slate-400">Email Verified</p>
                <p class="font-medium text-slate-900 dark:text-white">
                  {{ user.emailConfirmed ? 'Yes ✓' : 'No' }}
                </p>
              </div>
              <div>
                <p class="text-sm text-slate-500 dark:text-slate-400">Phone Number</p>
                <p class="font-medium text-slate-900 dark:text-white">
                  {{ user.phoneNumber || 'Not provided' }}
                </p>
              </div>
              <div>
                <p class="text-sm text-slate-500 dark:text-slate-400">Location</p>
                <p class="font-medium text-slate-900 dark:text-white">
                  @if (user.governorateName) {
                  {{ user.governorateName }}@if (user.cityName) {, {{ user.cityName }}} } @else {
                  Not provided }
                </p>
              </div>
              <!-- <div>
                <p class="text-sm text-slate-500 dark:text-slate-400">Member Since</p>
                <p class="font-medium text-slate-900 dark:text-white">
                  {{ user.createdAt | date : 'longDate' }}
                </p>
              </div> -->
              <div>
                <p class="text-sm text-slate-500 dark:text-slate-400">Last Login</p>
                <p class="font-medium text-slate-900 dark:text-white">
                  {{ user.lastLoginAt ? (user.lastLoginAt | date : 'medium') : 'Never' }}
                </p>
              </div>
              <div>
                <p class="text-sm text-slate-500 dark:text-slate-400">Last Offer Created</p>
                <p class="font-medium text-slate-900 dark:text-white">
                  {{
                    user.lastOfferCreatedAt
                      ? (user.lastOfferCreatedAt | date : 'medium')
                      : 'Not recorded'
                  }}
                </p>
              </div>
            </div>

            <!-- Activity Stats -->
            <div class="bg-slate-50 dark:bg-slate-700/50 rounded-lg p-4">
              <h5 class="font-medium text-slate-900 dark:text-white mb-3">Activity Overview</h5>
              <div class="grid grid-cols-2 gap-4 text-center">
                <div>
                  <p class="text-2xl font-bold text-blue-600">{{ user.offersCount || 0 }}</p>
                  <p class="text-sm text-slate-500 dark:text-slate-400">Offers Created</p>
                </div>
                <div>
                  <p class="text-2xl font-bold text-purple-600">{{ user.hubsCount || 0 }}</p>
                  <p class="text-sm text-slate-500 dark:text-slate-400">Hubs Joined</p>
                </div>
              </div>
            </div>

            <!-- Activity Log -->
            @if (userActivity().length > 0) {
            <div>
              <h5 class="font-medium text-slate-900 dark:text-white mb-3">Recent Activity</h5>
              <div class="space-y-2 max-h-40 overflow-y-auto">
                @for (activity of userActivity(); track activity.id) {
                <div class="flex items-center gap-3 p-2 bg-slate-50 dark:bg-slate-700/50 rounded">
                  <span class="text-xs text-slate-500 dark:text-slate-400">
                    {{ activity.timestamp | date : 'short' }}
                  </span>
                  <span class="text-sm text-slate-700 dark:text-slate-300">{{
                    activity.description
                  }}</span>
                </div>
                }
              </div>
            </div>
            }
          </div>

          <!-- Modal Footer -->
          <div
            class="px-6 py-4 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3"
          >
            @if (user.role !== 'Admin') {
            <button
              (click)="resetOfferCooldown(user)"
              [disabled]="processingId() === user.id"
              class="px-4 py-2 border border-blue-200 dark:border-blue-800 text-blue-700 dark:text-blue-300
                         rounded-lg font-medium hover:bg-blue-50 dark:hover:bg-blue-900/20 transition
                         disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Reset Offer Cooldown
            </button>
            <button
              (click)="resetHubCooldown(user)"
              [disabled]="processingId() === user.id"
              class="px-4 py-2 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300
                         rounded-lg font-medium hover:bg-green-50 dark:hover:bg-green-900/20 transition
                         disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Reset Hub Cooldown
            </button>
            } @if (user.status === 'Active' && user.role !== 'Admin') {
            <button
              (click)="suspendUser(user); closeUserDetail()"
              class="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white rounded-lg font-medium transition"
            >
              Suspend User
            </button>
            } @if (user.status === 'Suspended') {
            <button
              (click)="activateUser(user); closeUserDetail()"
              class="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition"
            >
              Activate User
            </button>
            }
            <button
              (click)="closeUserDetail()"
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
export class AdminUsersComponent implements OnInit {
  private adminService = inject(AdminService);
  private toast = inject(ToastService);
  private confirmDialog = inject(ConfirmDialogService);

  // State
  users = signal<AdminUserDto[]>([]);
  isLoading = signal(true);
  error = signal<string | null>(null);

  // Pagination
  page = signal(1);
  pageSize = signal(10);
  total = signal(0);
  totalPages = signal(0);

  // Filters
  searchTerm = '';
  statusFilter = '';
  private searchTimeout: any;

  // Processing state
  processingId = signal<number | null>(null);

  // Detail modal
  selectedUser = signal<AdminUserDto | null>(null);
  userActivity = signal<AdminUserActivity[]>([]);

  // Helper for template
  Math = Math;

  pageNumbers = computed(() => {
    const total = this.totalPages();
    const current = this.page();
    const pages: number[] = [];

    let start = Math.max(1, current - 2);
    let end = Math.min(total, current + 2);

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
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoading.set(true);
    this.error.set(null);

    this.adminService
      .getUsers(
        this.page(),
        this.pageSize(),
        this.searchTerm || undefined,
        this.statusFilter || undefined
      )
      .subscribe({
        next: (response) => {
          // Map API response fields to component fields
          const mappedUsers = response.items.map((user) => ({
            ...user,
            offersCount: user.totalOffers ?? user.offersCount ?? 0,
            hubsCount: user.totalHubs ?? user.hubsCount ?? 0,
          }));
          this.users.set(mappedUsers);
          this.total.set(response.total ?? response.totalCount ?? 0);
          this.totalPages.set(
            (response.totalPages ??
              Math.ceil((response.total ?? response.totalCount ?? 0) / this.pageSize())) ||
              1
          );
          this.isLoading.set(false);
        },
        error: (err) => {
          console.error('Failed to load users', err);
          this.error.set(err.error?.message || 'Failed to load users. Please try again.');
          this.isLoading.set(false);
          this.toast.error('Failed to load users');
        },
      });
  }

  onSearchChange(): void {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.page.set(1);
      this.loadUsers();
    }, 300);
  }

  onFilterChange(): void {
    this.page.set(1);
    this.loadUsers();
  }

  resetFilters(): void {
    this.searchTerm = '';
    this.statusFilter = '';
    this.page.set(1);
    this.loadUsers();
  }

  goToPage(newPage: number): void {
    if (newPage < 1 || newPage > this.totalPages()) return;
    this.page.set(newPage);
    this.loadUsers();
  }

  async resetOfferCooldown(user: AdminUserDto): Promise<void> {
    const result = await this.confirmDialog.confirm({
      title: 'Reset offer cooldown',
      message: `Allow "${user.fullName}" to create an offer immediately?`,
      confirmText: 'Reset cooldown',
      cancelText: 'Cancel',
      confirmButtonClass: 'primary',
    });

    if (!result.confirmed) return;

    this.processingId.set(user.id);

    this.adminService.resetOfferCooldown(user.id).subscribe({
      next: (res) => {
        this.toast.success(res?.message || 'Offer creation cooldown cleared');
        this.processingId.set(null);
        this.loadUsers();

        if (this.selectedUser()?.id === user.id) {
          this.refreshSelectedUser(user.id);
        }
      },
      error: (err) => {
        console.error('Failed to reset offer cooldown', err);
        this.toast.error(err.error?.message || 'Failed to reset offer cooldown');
        this.processingId.set(null);
      },
    });
  }

  async resetHubCooldown(user: AdminUserDto): Promise<void> {
    const result = await this.confirmDialog.confirm({
      title: 'Reset hub cooldown',
      message: `Allow "${user.fullName}" to create a hub immediately?`,
      confirmText: 'Reset cooldown',
      cancelText: 'Cancel',
      confirmButtonClass: 'primary',
    });

    if (!result.confirmed) return;

    this.processingId.set(user.id);

    this.adminService.resetHubCooldown(user.id).subscribe({
      next: (res) => {
        this.toast.success(res?.message || 'Hub creation cooldown cleared');
        this.processingId.set(null);
        this.loadUsers();

        if (this.selectedUser()?.id === user.id) {
          this.refreshSelectedUser(user.id);
        }
      },
      error: (err) => {
        console.error('Failed to reset hub cooldown', err);
        this.toast.error(err.error?.message || 'Failed to reset hub cooldown');
        this.processingId.set(null);
      },
    });
  }

  async suspendUser(user: AdminUserDto): Promise<void> {
    const result = await this.confirmDialog.confirmSuspend(user.fullName);

    if (!result.confirmed) return;

    this.processingId.set(user.id);

    this.adminService.suspendUser(user.id, { reason: result.reason }).subscribe({
      next: () => {
        this.toast.success(`User "${user.fullName}" has been suspended`);
        this.processingId.set(null);
        this.loadUsers();
      },
      error: (err) => {
        console.error('Failed to suspend user', err);
        this.toast.error(err.error?.message || 'Failed to suspend user');
        this.processingId.set(null);
      },
    });
  }

  activateUser(user: AdminUserDto): void {
    this.processingId.set(user.id);

    this.adminService.activateUser(user.id).subscribe({
      next: () => {
        this.toast.success(`User "${user.fullName}" has been activated`);
        this.processingId.set(null);
        this.loadUsers();
      },
      error: (err) => {
        console.error('Failed to activate user', err);
        this.toast.error(err.error?.message || 'Failed to activate user');
        this.processingId.set(null);
      },
    });
  }

  async deleteUser(user: AdminUserDto): Promise<void> {
    const result = await this.confirmDialog.confirmDelete(user.fullName, 'user');

    if (!result.confirmed) return;

    this.processingId.set(user.id);

    this.adminService.deleteUser(user.id).subscribe({
      next: () => {
        this.toast.success(`User "${user.fullName}" has been deleted`);
        this.processingId.set(null);
        this.loadUsers();
      },
      error: (err) => {
        console.error('Failed to delete user', err);
        this.toast.error(err.error?.message || 'Failed to delete user');
        this.processingId.set(null);
      },
    });
  }

  viewUser(user: AdminUserDto): void {
    // Fetch full user details from API
    this.adminService.getUserById(user.id).subscribe({
      next: (fullUser) => {
        const mappedUser = {
          ...fullUser,
          offersCount: fullUser.totalOffers ?? fullUser.offersCount ?? 0,
          hubsCount: fullUser.totalHubs ?? fullUser.hubsCount ?? 0,
        };
        this.selectedUser.set(mappedUser);
        this.loadUserActivity(fullUser.id);
      },
      error: (err) => {
        console.error('Failed to load user details', err);
        this.toast.error('Failed to load user details');
      },
    });
  }

  private loadUserActivity(userId: number): void {
    this.adminService.getUserActivity(userId).subscribe({
      next: (activity) => {
        this.userActivity.set(activity);
      },
      error: () => {
        // Silent fail - activity is optional
        this.userActivity.set([]);
      },
    });
  }

  private refreshSelectedUser(userId: number): void {
    this.adminService.getUserById(userId).subscribe({
      next: (user) => {
        const mappedUser = {
          ...user,
          offersCount: user.totalOffers ?? user.offersCount ?? 0,
          hubsCount: user.totalHubs ?? user.hubsCount ?? 0,
        };
        this.selectedUser.set(mappedUser);
      },
      error: () => {
        // Ignore refresh errors; keep existing data in modal
      },
    });
  }

  closeUserDetail(): void {
    this.selectedUser.set(null);
    this.userActivity.set([]);
  }

  getInitials(user: AdminUserDto): string {
    const first = user.firstName?.charAt(0) || '';
    const last = user.lastName?.charAt(0) || '';
    return (first + last).toUpperCase() || user.email.charAt(0).toUpperCase();
  }

  onImageError(event: Event, user: AdminUserDto): void {
    // Hide broken image and show initials instead
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
  }

  getRoleClasses(role: string): string {
    const base = 'px-3 py-1 rounded-full text-xs font-medium border';
    switch (role) {
      case 'Admin':
        return `${base} bg-purple-100 text-purple-700 border-purple-200 dark:bg-purple-900/30 dark:text-purple-400 dark:border-purple-800`;
      case 'User':
        return `${base} bg-blue-100 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-400 dark:border-blue-800`;
      default:
        return `${base} bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-700 dark:text-slate-400 dark:border-slate-600`;
    }
  }

  getStatusClasses(status: string | undefined): string {
    const base = 'px-3 py-1 rounded-full text-xs font-medium border';
    switch (status) {
      case 'Active':
        return `${base} bg-green-100 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-800`;
      case 'Suspended':
        return `${base} bg-red-100 text-red-700 border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800`;
      case 'Inactive':
        return `${base} bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-700 dark:text-slate-400 dark:border-slate-600`;
      default:
        return `${base} bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-700 dark:text-slate-400 dark:border-slate-600`;
    }
  }
}
