# 🚀 Quick Start: Trending Offers API

## TL;DR - Copy & Paste Ready

### 1️⃣ Import & Inject Service

```typescript
import { OffersApi } from '@features/offers/services/offers.api';
import { TrendingOfferDto } from '@core/models/offer.dto';

constructor(private offersApi: OffersApi) {}
```

### 2️⃣ Fetch Trending Offers

```typescript
// Default (10 offers)
this.offersApi.getTrendingOffers().subscribe({
  next: (offers) => console.log(offers),
  error: (err) => console.error(err.message),
});

// Custom limit (5 offers)
this.offersApi.getTrendingOffers(5).subscribe({
  next: (offers) => (this.trendingOffers = offers),
});
```

### 3️⃣ Component Template

```html
@if (loading) {
<div>Loading...</div>
} @if (error) {
<div class="error">{{ error }}</div>
} @for (offer of trendingOffers; track offer.id) {
<div class="offer-card">
  <img [src]="offer.imageUrl" [alt]="offer.title" />
  <h3>{{ offer.title }}</h3>
  <span class="trend">{{ offer.trend }}</span>
  <span class="price">\${{ offer.price }}</span>
  <span>{{ offer.spotsLeft }}/{{ offer.totalSpots }} left</span>
</div>
}
```

---

## 🎯 Complete Working Component (Copy-Paste Ready)

```typescript
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OffersApi } from '../services/offers.api';
import { TrendingOfferDto } from '../../../core/models/offer.dto';

@Component({
  selector: 'app-trending-offers',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <section class="trending-section">
      <h2>🔥 Trending Offers</h2>

      @if (loading) {
      <p>Loading trending offers...</p>
      } @if (error) {
      <div class="alert-error">
        {{ error }}
        <button (click)="retry()">Retry</button>
      </div>
      }

      <div class="offers-grid">
        @for (offer of trendingOffers; track offer.id) {
        <div class="offer-card" [routerLink]="['/offers', offer.id]">
          <img [src]="offer.imageUrl" [alt]="offer.title" />
          <div class="content">
            <h3>{{ offer.title }}</h3>
            <p class="location">📍 {{ offer.location }}</p>
            <div class="trend-badge">{{ offer.trend }}</div>
            <div class="footer">
              <span class="price">\${{ offer.price }}</span>
              <span class="spots">{{ offer.spotsLeft }}/{{ offer.totalSpots }}</span>
            </div>
          </div>
        </div>
        }
      </div>
    </section>
  `,
  styles: [
    `
      .trending-section {
        padding: 2rem;
      }

      .offers-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 1.5rem;
        margin-top: 1rem;
      }

      .offer-card {
        background: white;
        border-radius: 12px;
        overflow: hidden;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
        cursor: pointer;
        transition: transform 0.2s;
      }

      .offer-card:hover {
        transform: translateY(-4px);
      }

      .offer-card img {
        width: 100%;
        height: 200px;
        object-fit: cover;
      }

      .content {
        padding: 1rem;
      }

      .trend-badge {
        display: inline-block;
        padding: 0.25rem 0.75rem;
        background: #10b981;
        color: white;
        border-radius: 999px;
        font-size: 0.875rem;
        font-weight: 600;
      }

      .footer {
        display: flex;
        justify-content: space-between;
        margin-top: 1rem;
      }

      .price {
        font-size: 1.25rem;
        font-weight: bold;
        color: #3b82f6;
      }

      .alert-error {
        padding: 1rem;
        background: #fee;
        color: #c00;
        border-radius: 8px;
        margin-bottom: 1rem;
      }
    `,
  ],
})
export class TrendingOffersComponent implements OnInit {
  trendingOffers: TrendingOfferDto[] = [];
  loading = false;
  error: string | null = null;

  constructor(private offersApi: OffersApi) {}

  ngOnInit() {
    this.loadTrending();
  }

  loadTrending() {
    this.loading = true;
    this.error = null;

    this.offersApi.getTrendingOffers(10).subscribe({
      next: (offers) => {
        this.trendingOffers = offers;
        this.loading = false;
      },
      error: (err) => {
        this.error = err.message || 'Failed to load trending offers';
        this.loading = false;
      },
    });
  }

  retry() {
    this.loadTrending();
  }
}
```

---

## 📋 Method Signature

```typescript
getTrendingOffers(limit: number = 10): Observable<TrendingOfferDto[]>
```

**Parameters:**

- `limit` (optional): Number of offers to return (default: 10, range: 1-50)

**Returns:**

- `Observable<TrendingOfferDto[]>`: Stream of trending offers array

**Errors:**

- Automatically handles all HTTP errors (400, 401, 403, 404, 500, network)
- Returns user-friendly error messages

---

## 🔥 Common Use Cases

### Homepage Widget (Top 5)

```typescript
this.offersApi.getTrendingOffers(5).subscribe((offers) => (this.topTrending = offers));
```

### Full Trending Page (20 items)

```typescript
this.offersApi.getTrendingOffers(20).subscribe((offers) => (this.allTrending = offers));
```

### Dashboard Stats

```typescript
this.offersApi.getTrendingOffers(10).subscribe((offers) => {
  this.stats = {
    count: offers.length,
    avgTrend: offers.reduce((s, o) => s + o.trendValue, 0) / offers.length,
    hotDeals: offers.filter((o) => o.trendValue >= 40).length,
  };
});
```

---

## 🎨 Response Data Structure

```typescript
interface TrendingOfferDto {
  id: number; // 1
  title: string; // "iPhone 15 Pro Group Buy"
  location: string; // "San Francisco, CA"
  trend: string; // "+45%"
  trendValue: number; // 45
  price: number; // 999
  imageUrl: string; // "https://..."
  spotsLeft: number; // 3
  totalSpots: number; // 10
}
```

---

## ✅ Features Included

- ✅ Parameter validation (1-50 range)
- ✅ Comprehensive error handling
- ✅ User-friendly error messages
- ✅ TypeScript type safety
- ✅ RxJS best practices
- ✅ Detailed error logging
- ✅ Network error detection
- ✅ Status code handling

---

## 🐛 Troubleshooting

**404 Error?**

- Check backend is running: `curl https://localhost:7068/api/Offer/trending?limit=5`
- Verify proxy config in `proxy.conf.json`
- Restart dev server: `npm start`

**CORS Error?**

- Ensure dev server runs with proxy: `npm start` (not `ng serve`)

**Type Error?**

- Import `TrendingOfferDto` from `@core/models/offer.dto`

---

## 📚 Full Documentation

For complete examples, testing, and advanced patterns:
👉 **[TRENDING_OFFERS_INTEGRATION.md](./TRENDING_OFFERS_INTEGRATION.md)**

---

**Status:** ✅ Ready to Use  
**Location:** `src/app/features/offers/services/offers.api.ts`  
**Last Updated:** December 2, 2025
