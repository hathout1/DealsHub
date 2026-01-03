import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OffersApi } from '../../features/offers/services/offers.api';
import { OfferDto } from '../../core/models/offer.dto';

@Component({
  standalone: true,
  selector: 'dh-offers-list',
  imports: [CommonModule],
  template: `
    <div class="space-y-4">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <h2 class="text-2xl font-bold text-slate-900">All Offers (Admin View)</h2>
      </div>

      <!-- Filters (placeholder) -->
      <div class="bg-white rounded-lg border border-slate-200 p-4 flex gap-3">
        <input
          type="text"
          placeholder="Search offers..."
          class="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <select
          class="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option>All Categories</option>
          <option>Electronics</option>
          <option>Fashion</option>
          <option>Services</option>
        </select>
        <select
          class="px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
      </div>

      <!-- Loading State -->
      <div *ngIf="loading" class="space-y-3">
        <div
          *ngFor="let i of [1, 2, 3]"
          class="bg-white rounded-lg border border-slate-200 p-4 h-32 animate-pulse"
        ></div>
      </div>

      <!-- Empty State -->
      <div
        *ngIf="!loading && !offers.length"
        class="bg-white rounded-lg border border-slate-200 p-12 text-center"
      >
        <div class="text-slate-400 mb-2">
          <svg class="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"
            ></path>
          </svg>
        </div>
        <h3 class="text-lg font-semibold text-slate-900">No offers yet</h3>
        <p class="text-slate-600 mt-1">Be the first to create an offer!</p>
      </div>

      <!-- Offers Grid -->
      <div class="grid gap-4">
        <div
          *ngFor="let o of offers"
          class="bg-white rounded-lg border border-slate-200 hover:shadow-md transition"
        >
          <!-- Card Header -->
          <div class="p-4 border-b border-slate-100">
            <div class="flex items-start justify-between">
              <div class="flex-1">
                <h3 class="text-lg font-semibold text-slate-900">
                  {{ o.title }}
                </h3>
                <p class="text-sm text-slate-600 mt-1">{{ o.description }}</p>
                <p class="text-xs text-slate-500 mt-2">
                  Created by:
                  <span class="font-medium">{{ o.createdByName || 'Unknown User' }}</span>
                </p>
              </div>
              <div
                *ngIf="o.discountPercentage"
                class="ml-4 px-3 py-1 bg-red-50 border border-red-200 rounded-full"
              >
                <span class="text-sm font-bold text-red-700">-{{ o.discountPercentage }}%</span>
              </div>
            </div>
          </div>

          <!-- Card Body -->
          <div class="p-4 space-y-3">
            <div class="flex items-center justify-between">
              <div>
                <p class="text-xs text-slate-500 uppercase tracking-wide">Price</p>
                <p class="text-xl font-bold text-slate-900">
                  {{ o.discountedPrice ? o.discountedPrice : 'N/A' }} EGP
                </p>
              </div>
              <div class="text-right">
                <p class="text-xs text-slate-500 uppercase tracking-wide">Status</p>
                <span
                  *ngIf="o.status === 'Active'"
                  class="inline-block px-2 py-1 bg-green-50 border border-green-200 rounded text-xs font-medium text-green-700"
                >
                  Active
                </span>
                <span
                  *ngIf="o.status !== 'Active'"
                  class="inline-block px-2 py-1 bg-slate-50 border border-slate-200 rounded text-xs font-medium text-slate-700"
                >
                  {{ o.status }}
                </span>
              </div>
            </div>
          </div>

          <!-- Card Footer -->
          <div
            class="px-4 py-3 bg-slate-50 border-t border-slate-100 flex items-center justify-between"
          >
            <p class="text-xs text-slate-500">{{ o.createdAt | date : 'short' }}</p>
            <div class="flex gap-2">
              <button class="text-sm font-medium text-blue-600 hover:text-blue-700 px-3 py-1">
                View
              </button>
              <button class="text-sm font-medium text-red-600 hover:text-red-700 px-3 py-1">
                Delete
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class OffersListComponent {
  private api = inject(OffersApi);
  offers: OfferDto[] = [];
  loading = true;

  ngOnInit() {
    this.api
      .list({ pageNumber: 1, pageSize: 10, sortBy: 'CreatedAt', sortDirection: 'desc' })
      .subscribe({
        next: (res) => {
          this.offers = res.items || [];
          this.loading = false;
        },
        error: () => (this.loading = false),
      });
  }
}
