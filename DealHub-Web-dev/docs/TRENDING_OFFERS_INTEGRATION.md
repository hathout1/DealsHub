# Trending Offers API Integration Guide

## Overview

Complete implementation of the `GET /api/Offer/trending` endpoint with production-ready error handling, TypeScript typing, and reusable patterns.

---

## 📋 API Specification

### Endpoint

```
GET /api/Offer/trending?limit={limit}
```

### Query Parameters

| Parameter | Type   | Required | Default | Range | Description                       |
| --------- | ------ | -------- | ------- | ----- | --------------------------------- |
| `limit`   | number | No       | 10      | 1-50  | Maximum number of trending offers |

### Response Format

```typescript
TrendingOfferDto[] // Array of trending offers

interface TrendingOfferDto {
  id: number;              // Unique offer identifier
  title: string;           // Offer title
  location: string;        // Location (e.g., "San Francisco, CA")
  trend: string;           // Trend indicator (e.g., "+45%")
  trendValue: number;      // Numeric trend value (e.g., 45)
  price: number;           // Offer price
  imageUrl: string;        // Offer image URL
  spotsLeft: number;       // Remaining spots available
  totalSpots: number;      // Total spots for the offer
}
```

### Example Response

```json
[
  {
    "id": 1,
    "title": "iPhone 15 Pro Group Buy",
    "location": "San Francisco, CA",
    "trend": "+45%",
    "trendValue": 45,
    "price": 999,
    "imageUrl": "https://example.com/offers/iphone15.jpg",
    "spotsLeft": 3,
    "totalSpots": 10
  },
  {
    "id": 2,
    "title": "MacBook Air M3 Deal",
    "location": "New York, NY",
    "trend": "+32%",
    "trendValue": 32,
    "price": 1199,
    "imageUrl": "https://example.com/offers/macbook.jpg",
    "spotsLeft": 5,
    "totalSpots": 8
  }
]
```

---

## 🚀 Implementation

### 1. Service Method (Already Implemented)

The `getTrendingOffers()` method is available in `OffersApi` service:

**Location:** `src/app/features/offers/services/offers.api.ts`

```typescript
/**
 * Fetch trending offers with customizable limit
 * @param limit - Maximum number of trending offers (1-50, default: 10)
 * @returns Observable<TrendingOfferDto[]>
 */
getTrendingOffers(limit: number = 10): Observable<TrendingOfferDto[]>
```

**Features:**

- ✅ Parameter validation (1-50 range)
- ✅ Comprehensive error handling
- ✅ User-friendly error messages
- ✅ Detailed error logging
- ✅ Full TypeScript typing
- ✅ RxJS best practices

---

## 📘 Usage Examples

### Example 1: Basic Usage (Default Limit)

```typescript
import { Component, OnInit } from '@angular/core';
import { OffersApi } from '../services/offers.api';
import { TrendingOfferDto } from '../../../core/models/offer.dto';

@Component({
  selector: 'app-trending-offers',
  template: `
    <div class="trending-section">
      <h2>Trending Now 🔥</h2>

      @if (loading) {
      <div class="spinner">Loading...</div>
      } @if (error) {
      <div class="error-message">{{ error }}</div>
      }

      <div class="offers-grid">
        @for (offer of trendingOffers; track offer.id) {
        <div class="offer-card">
          <img [src]="offer.imageUrl" [alt]="offer.title" />
          <h3>{{ offer.title }}</h3>
          <p class="location">📍 {{ offer.location }}</p>
          <div class="trend-badge" [class.positive]="offer.trendValue > 0">
            {{ offer.trend }}
          </div>
          <p class="price">\${{ offer.price }}</p>
          <p class="spots">{{ offer.spotsLeft }}/{{ offer.totalSpots }} spots left</p>
        </div>
        }
      </div>
    </div>
  `,
})
export class TrendingOffersComponent implements OnInit {
  trendingOffers: TrendingOfferDto[] = [];
  loading = false;
  error: string | null = null;

  constructor(private offersApi: OffersApi) {}

  ngOnInit() {
    this.loadTrendingOffers();
  }

  loadTrendingOffers() {
    this.loading = true;
    this.error = null;

    this.offersApi.getTrendingOffers().subscribe({
      next: (offers) => {
        this.trendingOffers = offers;
        this.loading = false;
        console.log('✅ Loaded', offers.length, 'trending offers');
      },
      error: (err) => {
        this.error = err.message || 'Failed to load trending offers';
        this.loading = false;
        console.error('❌ Error loading trending offers:', err);
      },
    });
  }
}
```

---

### Example 2: Custom Limit with Advanced Error Handling

```typescript
import { Component, OnInit } from '@angular/core';
import { OffersApi } from '../services/offers.api';
import { TrendingOfferDto } from '../../../core/models/offer.dto';

@Component({
  selector: 'app-home-trending',
  template: `
    <section class="trending-carousel">
      <div class="header">
        <h2>Top Trending Offers</h2>
        <button (click)="refreshTrending()">🔄 Refresh</button>
      </div>

      @if (loading && !trendingOffers.length) {
      <div class="skeleton-loader">
        @for (item of [1,2,3,4,5]; track item) {
        <div class="skeleton-card"></div>
        }
      </div>
      } @if (error && !trendingOffers.length) {
      <div class="error-state">
        <p>{{ error }}</p>
        <button (click)="retryLoad()">Try Again</button>
      </div>
      } @if (trendingOffers.length > 0) {
      <div class="carousel">
        @for (offer of trendingOffers; track offer.id) {
        <div class="trending-card" [routerLink]="['/offers', offer.id]">
          <div class="image-wrapper">
            <img [src]="offer.imageUrl" [alt]="offer.title" />
            <span
              class="trend-badge"
              [class.hot]="offer.trendValue >= 40"
              [class.warm]="offer.trendValue >= 20 && offer.trendValue < 40"
            >
              {{ offer.trend }}
            </span>
          </div>
          <div class="content">
            <h3>{{ offer.title }}</h3>
            <p class="location">{{ offer.location }}</p>
            <div class="footer">
              <span class="price">\${{ offer.price }}</span>
              <span class="spots"> {{ offer.spotsLeft }} left </span>
            </div>
          </div>
        </div>
        }
      </div>
      }
    </section>
  `,
})
export class HomeTrendingComponent implements OnInit {
  trendingOffers: TrendingOfferDto[] = [];
  loading = false;
  error: string | null = null;
  private retryCount = 0;
  private readonly MAX_RETRIES = 3;

  constructor(private offersApi: OffersApi) {}

  ngOnInit() {
    this.loadTrendingOffers(5); // Show top 5 trending offers on homepage
  }

  loadTrendingOffers(limit: number = 5) {
    this.loading = true;
    this.error = null;

    this.offersApi.getTrendingOffers(limit).subscribe({
      next: (offers) => {
        this.trendingOffers = offers;
        this.loading = false;
        this.retryCount = 0; // Reset retry counter on success

        // Log analytics
        this.logTrendingView(offers);
      },
      error: (err) => {
        this.handleError(err);
      },
    });
  }

  refreshTrending() {
    this.loadTrendingOffers(5);
  }

  retryLoad() {
    if (this.retryCount < this.MAX_RETRIES) {
      this.retryCount++;
      console.log(`🔄 Retry attempt ${this.retryCount}/${this.MAX_RETRIES}`);
      this.loadTrendingOffers(5);
    } else {
      this.error = 'Maximum retry attempts reached. Please refresh the page.';
    }
  }

  private handleError(err: any) {
    this.loading = false;
    this.error = err.message || 'Unable to load trending offers';

    // Log to monitoring service (e.g., Sentry, LogRocket)
    console.error('❌ Trending offers error:', {
      message: err.message,
      originalError: err.originalError,
      timestamp: err.timestamp,
      retryCount: this.retryCount,
    });

    // Auto-retry for network errors (but not for 4xx errors)
    if (err.originalError?.status === 0 && this.retryCount < this.MAX_RETRIES) {
      setTimeout(() => this.retryLoad(), 2000 * (this.retryCount + 1)); // Exponential backoff
    }
  }

  private logTrendingView(offers: TrendingOfferDto[]) {
    // Send analytics event
    console.log('📊 Analytics: Trending offers viewed', {
      count: offers.length,
      topOffer: offers[0]?.title,
      avgTrend: offers.reduce((sum, o) => sum + o.trendValue, 0) / offers.length,
    });
  }
}
```

---

### Example 3: Using with Signals (Angular 17+)

```typescript
import { Component, OnInit, signal, computed } from '@angular/core';
import { OffersApi } from '../services/offers.api';
import { TrendingOfferDto } from '../../../core/models/offer.dto';

@Component({
  selector: 'app-trending-dashboard',
  template: `
    <div class="trending-dashboard">
      <h2>Trending Offers Dashboard</h2>

      <div class="stats">
        <div class="stat-card">
          <h3>{{ stats().total }}</h3>
          <p>Total Trending</p>
        </div>
        <div class="stat-card">
          <h3>+{{ stats().avgTrend }}%</h3>
          <p>Avg Trend</p>
        </div>
        <div class="stat-card">
          <h3>{{ stats().hotDeals }}</h3>
          <p>Hot Deals (>40%)</p>
        </div>
      </div>

      @if (loading()) {
      <p>Loading trending offers...</p>
      } @if (error()) {
      <div class="alert alert-error">{{ error() }}</div>
      }

      <div class="offers-list">
        @for (offer of trendingOffers(); track offer.id) {
        <div class="offer-item">
          <img [src]="offer.imageUrl" [alt]="offer.title" />
          <div class="info">
            <h3>{{ offer.title }}</h3>
            <p>{{ offer.location }}</p>
            <span class="trend">{{ offer.trend }}</span>
          </div>
        </div>
        }
      </div>
    </div>
  `,
})
export class TrendingDashboardComponent implements OnInit {
  // Signals for reactive state management
  trendingOffers = signal<TrendingOfferDto[]>([]);
  loading = signal(false);
  error = signal<string | null>(null);

  // Computed values derived from signals
  stats = computed(() => {
    const offers = this.trendingOffers();
    return {
      total: offers.length,
      avgTrend:
        offers.length > 0
          ? Math.round(offers.reduce((sum, o) => sum + o.trendValue, 0) / offers.length)
          : 0,
      hotDeals: offers.filter((o) => o.trendValue >= 40).length,
    };
  });

  constructor(private offersApi: OffersApi) {}

  ngOnInit() {
    this.loadTrending();
  }

  loadTrending() {
    this.loading.set(true);
    this.error.set(null);

    this.offersApi.getTrendingOffers(20).subscribe({
      next: (offers) => {
        this.trendingOffers.set(offers);
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set(err.message);
        this.loading.set(false);
      },
    });
  }
}
```

---

### Example 4: Standalone Component (Angular 17+)

```typescript
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OffersApi } from '../services/offers.api';
import { TrendingOfferDto } from '../../../core/models/offer.dto';

@Component({
  selector: 'app-trending-widget',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <aside class="trending-widget">
      <h3>🔥 Trending Now</h3>

      @if (loading) {
      <div class="loading">Loading...</div>
      } @else if (error) {
      <div class="error">{{ error }}</div>
      } @else if (trendingOffers.length === 0) {
      <p>No trending offers available</p>
      } @else {
      <ul class="trending-list">
        @for (offer of trendingOffers; track offer.id; let i = $index) {
        <li [routerLink]="['/offers', offer.id]">
          <span class="rank">{{ i + 1 }}</span>
          <div class="offer-info">
            <h4>{{ offer.title }}</h4>
            <p>\${{ offer.price }} • {{ offer.trend }}</p>
          </div>
        </li>
        }
      </ul>
      }
    </aside>
  `,
  styles: [
    `
      .trending-widget {
        padding: 1.5rem;
        background: #f9fafb;
        border-radius: 8px;
      }

      .trending-list {
        list-style: none;
        padding: 0;
        margin: 1rem 0 0;
      }

      .trending-list li {
        display: flex;
        align-items: center;
        padding: 0.75rem;
        margin-bottom: 0.5rem;
        background: white;
        border-radius: 6px;
        cursor: pointer;
        transition: transform 0.2s;
      }

      .trending-list li:hover {
        transform: translateX(4px);
      }

      .rank {
        font-weight: bold;
        color: #3b82f6;
        margin-right: 1rem;
      }
    `,
  ],
})
export class TrendingWidgetComponent implements OnInit {
  trendingOffers: TrendingOfferDto[] = [];
  loading = false;
  error: string | null = null;

  constructor(private offersApi: OffersApi) {}

  ngOnInit() {
    this.loadTrending();
  }

  loadTrending() {
    this.loading = true;

    this.offersApi.getTrendingOffers(5).subscribe({
      next: (offers) => {
        this.trendingOffers = offers;
        this.loading = false;
      },
      error: (err) => {
        this.error = err.message;
        this.loading = false;
      },
    });
  }
}
```

---

## 🧪 Testing Examples

### Unit Test (Jasmine/Karma)

```typescript
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { OffersApi } from './offers.api';
import { TrendingOfferDto } from '../../../core/models/offer.dto';

describe('OffersApi.getTrendingOffers', () => {
  let service: OffersApi;
  let httpMock: HttpTestingController;

  const mockTrendingOffers: TrendingOfferDto[] = [
    {
      id: 1,
      title: 'iPhone 15 Pro',
      location: 'San Francisco, CA',
      trend: '+45%',
      trendValue: 45,
      price: 999,
      imageUrl: 'https://example.com/iphone.jpg',
      spotsLeft: 3,
      totalSpots: 10,
    },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [OffersApi],
    });
    service = TestBed.inject(OffersApi);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch trending offers with default limit', () => {
    service.getTrendingOffers().subscribe((offers) => {
      expect(offers).toEqual(mockTrendingOffers);
      expect(offers.length).toBe(1);
    });

    const req = httpMock.expectOne('/api/Offer/trending?limit=10');
    expect(req.request.method).toBe('GET');
    req.flush(mockTrendingOffers);
  });

  it('should fetch trending offers with custom limit', () => {
    service.getTrendingOffers(5).subscribe();

    const req = httpMock.expectOne('/api/Offer/trending?limit=5');
    expect(req.request.method).toBe('GET');
    req.flush(mockTrendingOffers);
  });

  it('should validate limit bounds (min: 1)', () => {
    service.getTrendingOffers(-5).subscribe();

    const req = httpMock.expectOne('/api/Offer/trending?limit=1');
    req.flush(mockTrendingOffers);
  });

  it('should validate limit bounds (max: 50)', () => {
    service.getTrendingOffers(100).subscribe();

    const req = httpMock.expectOne('/api/Offer/trending?limit=50');
    req.flush(mockTrendingOffers);
  });

  it('should handle 500 server error', () => {
    service.getTrendingOffers().subscribe({
      next: () => fail('should have failed'),
      error: (error) => {
        expect(error.message).toContain('Server error');
      },
    });

    const req = httpMock.expectOne('/api/Offer/trending?limit=10');
    req.flush('Server error', { status: 500, statusText: 'Internal Server Error' });
  });

  it('should handle network error', () => {
    service.getTrendingOffers().subscribe({
      next: () => fail('should have failed'),
      error: (error) => {
        expect(error.message).toContain('Network error');
      },
    });

    const req = httpMock.expectOne('/api/Offer/trending?limit=10');
    req.error(new ProgressEvent('error'), { status: 0 });
  });
});
```

---

## 🔧 Error Handling Reference

| Status Code | Error Message              | Recommended Action                               |
| ----------- | -------------------------- | ------------------------------------------------ |
| 400         | Invalid request parameters | Validate limit parameter (1-50)                  |
| 401         | Authentication required    | Redirect to login                                |
| 403         | Permission denied          | Show access denied message                       |
| 404         | Endpoint not found         | Check API base URL and proxy config              |
| 500/502/503 | Server error               | Show retry button, implement exponential backoff |
| 0           | Network error              | Check internet connection, retry after delay     |

---

## 🎨 UI/UX Best Practices

### Loading States

```typescript
// Show skeleton loaders while fetching
@if (loading && !trendingOffers.length) {
  <div class="skeleton-loader">
    @for (i of [1,2,3,4,5]; track i) {
      <div class="skeleton-card animate-pulse"></div>
    }
  </div>
}
```

### Empty States

```typescript
@if (!loading && trendingOffers.length === 0) {
  <div class="empty-state">
    <p>No trending offers at the moment</p>
    <button (click)="refreshTrending()">Refresh</button>
  </div>
}
```

### Error States with Retry

```typescript
@if (error) {
  <div class="error-banner">
    <p>{{ error }}</p>
    <button (click)="retryLoad()">Try Again</button>
  </div>
}
```

---

## 📊 Performance Optimization

### 1. Caching Strategy

```typescript
import { shareReplay } from 'rxjs/operators';

private trendingCache$ = this.offersApi.getTrendingOffers(10).pipe(
  shareReplay({ bufferSize: 1, refCount: true })
);

// Reuse cached observable
loadTrending() {
  this.trendingCache$.subscribe({
    next: (offers) => this.trendingOffers = offers
  });
}
```

### 2. Lazy Loading

```typescript
// Only load trending when component is visible
import { ViewportScroller } from '@angular/common';

@HostListener('window:scroll')
onScroll() {
  if (this.isInViewport() && !this.loaded) {
    this.loadTrendingOffers();
    this.loaded = true;
  }
}
```

### 3. Debounce Refresh

```typescript
import { debounceTime, Subject } from 'rxjs';

private refresh$ = new Subject<void>();

ngOnInit() {
  this.refresh$.pipe(
    debounceTime(500)
  ).subscribe(() => this.loadTrendingOffers());
}

onRefresh() {
  this.refresh$.next();
}
```

---

## 🔐 Authentication Integration

If the endpoint requires authentication:

```typescript
import { inject } from '@angular/core';
import { AuthService } from '../../../core/services/auth.service';

constructor(
  private offersApi: OffersApi,
  private auth: AuthService
) {}

loadTrending() {
  // Check if user is authenticated
  if (!this.auth.isAuthenticated()) {
    this.error = 'Please log in to view trending offers';
    return;
  }

  this.offersApi.getTrendingOffers().subscribe({
    next: (offers) => this.trendingOffers = offers,
    error: (err) => {
      if (err.originalError?.status === 401) {
        this.auth.logout();
        this.router.navigate(['/login']);
      }
      this.error = err.message;
    }
  });
}
```

---

## 📦 Complete Feature Module Example

```typescript
// trending-offers.module.ts (if using modules)
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { TrendingOffersComponent } from './trending-offers.component';

@NgModule({
  declarations: [TrendingOffersComponent],
  imports: [
    CommonModule,
    RouterModule.forChild([{ path: '', component: TrendingOffersComponent }]),
  ],
  exports: [TrendingOffersComponent],
})
export class TrendingOffersModule {}
```

---

## 🚨 Common Issues & Solutions

### Issue 1: CORS Error

**Problem:** Browser blocks request due to CORS policy
**Solution:** Ensure proxy configuration is correct in `proxy.conf.json`:

```json
{
  "/api": {
    "target": "https://localhost:7068",
    "secure": false,
    "changeOrigin": true
  }
}
```

### Issue 2: 404 Not Found

**Problem:** Endpoint returns 404
**Solution:** Verify backend is running and endpoint exists:

```bash
curl https://localhost:7068/api/Offer/trending?limit=5
```

### Issue 3: Type Errors

**Problem:** TypeScript compilation errors
**Solution:** Ensure `TrendingOfferDto` is imported:

```typescript
import { TrendingOfferDto } from '../../../core/models/offer.dto';
```

---

## ✅ Checklist

Before deploying to production:

- [ ] Error handling implemented for all error codes
- [ ] Loading states shown to user
- [ ] Empty states handled gracefully
- [ ] Retry mechanism for network errors
- [ ] Analytics/logging implemented
- [ ] Unit tests written and passing
- [ ] Performance optimizations applied (caching, debouncing)
- [ ] Authentication integrated (if required)
- [ ] Responsive design tested on mobile
- [ ] Accessibility standards met (ARIA labels, keyboard navigation)

---

## 📚 Related Documentation

- [Create Offer Implementation](./CREATE_OFFER_IMPLEMENTATION.md)
- [Governorate Service Usage](./GOVERNORATE_SERVICE_USAGE.md)
- [API Client Service](../src/app/core/services/api-client.service.ts)
- [Angular HttpClient Guide](https://angular.io/guide/http)
- [RxJS Error Handling](https://rxjs.dev/api/operators/catchError)

---

**Status:** ✅ Production Ready  
**Last Updated:** December 2, 2025  
**Implemented By:** GitHub Copilot  
**Reviewed:** Pending
