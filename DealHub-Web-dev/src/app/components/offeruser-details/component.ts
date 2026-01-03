import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { OffersApi } from '../../features/offers/services/offers.api';
import { OfferDto } from '../../core/models/offer.dto';

@Component({
  standalone: true,
  selector: 'dh-offeruser-details',
  imports: [CommonModule],
  template: `
    <div class="max-w-4xl mx-auto p-6">
      @if (loading()) {
      <div class="flex justify-center items-center py-12">
        <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
      } @else if (error()) {
      <div class="bg-red-50 border border-red-200 rounded-lg p-4">
        <p class="text-red-800">{{ error() }}</p>
        <button
          (click)="goBack()"
          class="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
        >
          Go Back
        </button>
      </div>
      } @else if (offer()) {
      <div class="bg-white rounded-lg shadow-lg overflow-hidden">
        <!-- Header -->
        <div class="bg-gradient-to-r from-blue-600 to-blue-700 px-6 py-4">
          <button (click)="goBack()" class="text-white hover:text-blue-100 mb-2 flex items-center">
            <span class="mr-2">←</span> Back
          </button>
          <h1 class="text-2xl font-bold text-white">{{ offer()!.title }}</h1>
        </div>

        <!-- Image Section -->
        @if (offer()!.imageUrls && offer()!.imageUrls.length > 0) {
        <div class="relative h-96 bg-gray-100">
          <img
            [src]="offer()!.imageUrls[0]"
            [alt]="offer()!.title"
            class="w-full h-full object-cover"
            (error)="onImageError($event)"
          />
        </div>
        } @else {
        <div
          class="h-96 bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center"
        >
          <div class="text-center">
            <svg
              class="w-24 h-24 mx-auto text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              ></path>
            </svg>
            <p class="mt-2 text-gray-500">No image available</p>
          </div>
        </div>
        }

        <!-- Details Grid -->
        <div class="px-6 py-6">
          @if (offer(); as currentOffer) {
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- Price & Discount -->
            <div class="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4">
              <h3 class="text-sm font-medium text-green-800 mb-2">Price</h3>
              <div class="flex items-baseline">
                @if (currentOffer.discountPercentage != null && currentOffer.discountPercentage > 0)
                {
                <span class="text-3xl font-bold text-green-600"
                  >{{ currentOffer.discountedPrice }}EGP</span
                >
                <span class="ml-2 px-2 py-1 bg-red-500 text-white text-sm font-semibold rounded"
                  >-{{ currentOffer.discountPercentage }}%</span
                >
                } @else {
                <span class="text-3xl font-bold text-green-600"
                  >{{ currentOffer.discountedPrice }}EGP</span
                >
                }
              </div>
            </div>

            <!-- Status -->
            <div class="bg-gray-50 rounded-lg p-4">
              <h3 class="text-sm font-medium text-gray-700 mb-2">Status</h3>
              <span
                [class]="
                  currentOffer.status === 'Active'
                    ? 'px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium'
                    : 'px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm font-medium'
                "
              >
                {{ currentOffer.status === 'Active' ? '✓ Active' : currentOffer.status }}
              </span>
            </div>

            <!-- Category -->
            @if (currentOffer.categoryName) {
            <div class="bg-purple-50 rounded-lg p-4">
              <h3 class="text-sm font-medium text-purple-800 mb-2">Category</h3>
              <p class="text-purple-900 font-semibold">{{ currentOffer.categoryName }}</p>
            </div>
            }

            <!-- Location -->
            @if (currentOffer.governorateNames && currentOffer.governorateNames.length > 0) {
            <div class="bg-blue-50 rounded-lg p-4">
              <h3 class="text-sm font-medium text-blue-800 mb-2">Location</h3>
              <p class="text-blue-900 font-semibold">
                {{ currentOffer.governorateNames.join(', ') }}
              </p>
            </div>
            }

            <!-- Creator -->
            @if (currentOffer.createdByName) {
            <div class="bg-orange-50 rounded-lg p-4">
              <h3 class="text-sm font-medium text-orange-800 mb-2">Created By</h3>
              <p class="text-orange-900 font-semibold">{{ currentOffer.createdByName }}</p>
            </div>
            }

            <!-- Created Date -->
            @if (currentOffer.createdAt) {
            <div class="bg-gray-50 rounded-lg p-4">
              <h3 class="text-sm font-medium text-gray-700 mb-2">Created On</h3>
              <p class="text-gray-900 font-semibold">{{ formatDate(currentOffer.createdAt) }}</p>
            </div>
            }
          </div>

          <!-- Description -->
          @if (currentOffer.description) {
          <div class="mt-6 bg-gray-50 rounded-lg p-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-3">Description</h3>
            <p class="text-gray-700 leading-relaxed whitespace-pre-wrap">
              {{ currentOffer.description }}
            </p>
          </div>
          } }
        </div>

        <!-- Action Buttons -->
        <div class="px-6 py-4 bg-gray-50 border-t">
          <!-- Primary Actions -->
          <div class="flex gap-3 mb-3">
            <button
              (click)="viewHubs()"
              class="flex-1 bg-gradient-to-r from-purple-600 to-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-blue-700 transition-colors shadow-md"
            >
              👥 View Hubs
            </button>
            <button
              (click)="createHub()"
              class="flex-1 bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors shadow-md"
            >
              ➕ Create Hub
            </button>
          </div>

          <!-- Secondary Actions -->
          <div class="flex gap-3">
            <button
              (click)="onEdit()"
              class="flex-1 bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Edit Offer
            </button>
            <button
              (click)="onDelete()"
              class="px-6 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors"
            >
              Delete
            </button>
            <button
              (click)="onShare()"
              class="px-6 py-3 border border-gray-300 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Share
            </button>
          </div>
        </div>
      </div>
      }
    </div>
  `,
})
export class OfferUserDetailsComponent {
  offer = signal<OfferDto | null>(null);
  loading = signal(false);
  error = signal<string | null>(null);

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private offersApi: OffersApi
  ) {}

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.loadOffer(id);
    } else {
      this.error.set('Invalid offer ID');
    }
  }

  loadOffer(id: string) {
    this.loading.set(true);
    this.error.set(null);

    this.offersApi.getById(id).subscribe({
      next: (data) => {
        this.offer.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Failed to load offer details. Please try again.');
        this.loading.set(false);
        console.error('Error loading offer:', err);
      },
    });
  }

  onImageError(event: Event) {
    const img = event.target as HTMLImageElement;
    img.src =
      'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23f3f4f6" width="400" height="300"/%3E%3Ctext fill="%239ca3af" font-family="sans-serif" font-size="18" x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle"%3EImage not available%3C/text%3E%3C/svg%3E';
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }

  goBack() {
    this.router.navigate(['/offeruser/my-offers']);
  }

  viewHubs() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.router.navigate(['/hubs/offer', id]);
    }
  }

  createHub() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.router.navigate(['/hubs/create'], { queryParams: { offerId: id } });
    }
  }

  onEdit() {
    const id = this.route.snapshot.paramMap.get('id');
    this.router.navigate(['/offeruser/edit', id]);
  }

  onDelete() {
    if (confirm('Are you sure you want to delete this offer? This action cannot be undone.')) {
      const id = this.route.snapshot.paramMap.get('id');
      if (!id) {
        return;
      }

      this.loading.set(true);
      this.offersApi.delete(id).subscribe({
        next: () => {
          this.loading.set(false);
          this.router.navigate(['/offeruser/my-offers']);
        },
        error: (err) => {
          this.loading.set(false);
          this.error.set('Failed to delete the offer. Please try again.');
          console.error('Delete failed:', err);
        },
      });
    }
  }

  onShare() {
    const url = window.location.href;
    const offerTitle = this.offer()?.title || 'Check out this offer';
    const offerDescription = this.offer()?.description || 'Amazing deal on DealHub';

    if (navigator.share) {
      // Use native share API if available
      navigator
        .share({
          title: offerTitle,
          text: offerDescription,
          url: url,
        })
        .then(() => {
          console.log('Shared successfully');
        })
        .catch((err) => {
          if (err.name !== 'AbortError') {
            console.log('Share failed:', err);
            this.fallbackShare(url);
          }
        });
    } else {
      // Fallback: Show share options
      this.fallbackShare(url);
    }
  }

  private fallbackShare(url: string) {
    // Copy to clipboard
    navigator.clipboard
      .writeText(url)
      .then(() => {
        alert('✓ Link copied to clipboard!\n\nShare this offer:\n' + url);
      })
      .catch(() => {
        // If clipboard fails, show the URL in a prompt
        prompt('Copy this link to share:', url);
      });
  }
}
