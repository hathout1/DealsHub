# Fix: My Hubs Navigation & Routing

## 🎯 Problem Summary

The "My Hubs" button navigates to a non-existent route (`/hubs/my-hubs`) and shows the wrong page. We need to:
1. Create a dedicated **My Hubs Page** component (full page, not sidebar)
2. Add proper routing
3. Fix the API endpoint typo (`Hub` → `Hubs`)
4. Implement filters: Offer → Governorate → City

---

## 📁 Files to Create/Modify

### 1. CREATE: `src/app/features/hubs/my-hubs-page/my-hubs-page.component.ts`

```typescript
import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { HubService } from '../../../core/services/hub.service';
import { OfferService } from '../../../core/services/offer.service';
import { GovernorateService } from '../../../core/services/governorate.service';
import { MyHubDto, PaginatedResult } from '../../../core/models/hub.models';

interface FilterOption {
  id: number;
  name: string;
}

@Component({
  selector: 'app-my-hubs-page',
  standalone: true,
  imports: [CommonModule, RouterLink, FormsModule],
  templateUrl: './my-hubs-page.component.html',
  styleUrls: ['./my-hubs-page.component.scss']
})
export class MyHubsPageComponent implements OnInit, OnDestroy {
  private hubService = inject(HubService);
  private offerService = inject(OfferService);
  private governorateService = inject(GovernorateService);
  private destroy$ = new Subject<void>();

  // Data
  hubs: MyHubDto[] = [];
  totalCount = 0;
  
  // Filters
  offers: FilterOption[] = [];
  governorates: FilterOption[] = [];
  cities: FilterOption[] = [];
  
  selectedOfferId: number | null = null;
  selectedGovernorateId: number | null = null;
  selectedCityId: number | null = null;
  
  // Pagination
  currentPage = 1;
  pageSize = 12;
  totalPages = 0;
  
  // States
  loading = false;
  loadingOffers = false;
  loadingGovernorates = false;
  loadingCities = false;
  error: string | null = null;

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
    this.loadingOffers = true;
    this.offerService.getMyOffers({ pageSize: 100 }).subscribe({
      next: (response) => {
        this.offers = response.data.map(o => ({ id: o.id, name: o.title }));
        this.loadingOffers = false;
      },
      error: () => {
        this.loadingOffers = false;
      }
    });

    // Load governorates
    this.loadingGovernorates = true;
    this.governorateService.getAll().subscribe({
      next: (governorates) => {
        this.governorates = governorates.map(g => ({ id: g.id, name: g.nameEn }));
        this.loadingGovernorates = false;
      },
      error: () => {
        this.loadingGovernorates = false;
      }
    });
  }

  onGovernorateChange(): void {
    // Reset city when governorate changes
    this.selectedCityId = null;
    this.cities = [];
    
    if (this.selectedGovernorateId) {
      this.loadingCities = true;
      this.governorateService.getCities(this.selectedGovernorateId).subscribe({
        next: (cities) => {
          this.cities = cities.map(c => ({ id: c.id, name: c.nameEn }));
          this.loadingCities = false;
        },
        error: () => {
          this.loadingCities = false;
        }
      });
    }
    
    this.applyFilters();
  }

  onFilterChange(): void {
    this.currentPage = 1;
    this.loadHubs();
  }

  applyFilters(): void {
    this.currentPage = 1;
    this.loadHubs();
  }

  clearFilters(): void {
    this.selectedOfferId = null;
    this.selectedGovernorateId = null;
    this.selectedCityId = null;
    this.cities = [];
    this.currentPage = 1;
    this.loadHubs();
  }

  loadHubs(): void {
    this.loading = true;
    this.error = null;

    const params: any = {
      page: this.currentPage,
      pageSize: this.pageSize
    };

    if (this.selectedOfferId) {
      params.offerId = this.selectedOfferId;
    }
    if (this.selectedGovernorateId) {
      params.governorateId = this.selectedGovernorateId;
    }
    if (this.selectedCityId) {
      params.cityId = this.selectedCityId;
    }

    this.hubService.getMyHubs(params.page, params.pageSize).subscribe({
      next: (response) => {
        this.hubs = response.data;
        this.totalCount = response.totalCount;
        this.totalPages = response.totalPages;
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load my hubs:', err);
        this.loading = false;
        if (err.status === 401) {
          this.error = 'Please log in to view your hubs.';
        } else {
          this.error = 'Failed to load your hubs. Please try again.';
        }
      }
    });
  }

  loadMore(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
      this.loading = true;
      
      this.hubService.getMyHubs(this.currentPage, this.pageSize).subscribe({
        next: (response) => {
          this.hubs = [...this.hubs, ...response.data];
          this.loading = false;
        },
        error: () => {
          this.currentPage--;
          this.loading = false;
        }
      });
    }
  }

  retry(): void {
    this.loadHubs();
  }

  getStatusClass(status: string): string {
    switch (status?.toLowerCase()) {
      case 'open': return 'status-open';
      case 'full': return 'status-full';
      case 'completed': return 'status-completed';
      case 'cancelled': return 'status-cancelled';
      default: return '';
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
```

### 2. CREATE: `src/app/features/hubs/my-hubs-page/my-hubs-page.component.html`

```html
<div class="my-hubs-page">
  <!-- Header -->
  <div class="page-header">
    <div class="header-content">
      <h1>My Hubs</h1>
      <p>Hubs you've created or joined</p>
    </div>
    <a routerLink="/hubs/create" class="btn-create">
      <span class="icon">+</span>
      Create Hub
    </a>
  </div>

  <!-- Filters -->
  <div class="filters-section">
    <div class="filters-row">
      <!-- Offer Filter -->
      <div class="filter-group">
        <label for="offerFilter">Offer</label>
        <select 
          id="offerFilter" 
          [(ngModel)]="selectedOfferId"
          (ngModelChange)="onFilterChange()"
          [disabled]="loadingOffers"
        >
          <option [ngValue]="null">All Offers</option>
          <option *ngFor="let offer of offers" [ngValue]="offer.id">
            {{ offer.name }}
          </option>
        </select>
      </div>

      <!-- Governorate Filter -->
      <div class="filter-group">
        <label for="governorateFilter">Governorate</label>
        <select 
          id="governorateFilter" 
          [(ngModel)]="selectedGovernorateId"
          (ngModelChange)="onGovernorateChange()"
          [disabled]="loadingGovernorates"
        >
          <option [ngValue]="null">All Governorates</option>
          <option *ngFor="let gov of governorates" [ngValue]="gov.id">
            {{ gov.name }}
          </option>
        </select>
      </div>

      <!-- City Filter (dependent on Governorate) -->
      <div class="filter-group">
        <label for="cityFilter">City</label>
        <select 
          id="cityFilter" 
          [(ngModel)]="selectedCityId"
          (ngModelChange)="onFilterChange()"
          [disabled]="!selectedGovernorateId || loadingCities"
        >
          <option [ngValue]="null">
            {{ loadingCities ? 'Loading...' : 'All Cities' }}
          </option>
          <option *ngFor="let city of cities" [ngValue]="city.id">
            {{ city.name }}
          </option>
        </select>
      </div>

      <!-- Clear Filters -->
      <button 
        class="btn-clear" 
        (click)="clearFilters()"
        *ngIf="selectedOfferId || selectedGovernorateId || selectedCityId"
      >
        Clear Filters
      </button>
    </div>
  </div>

  <!-- Loading State -->
  <div *ngIf="loading && hubs.length === 0" class="loading-state">
    <div class="spinner"></div>
    <p>Loading your hubs...</p>
  </div>

  <!-- Error State -->
  <div *ngIf="error" class="error-state">
    <div class="error-icon">⚠️</div>
    <p>{{ error }}</p>
    <button class="btn-retry" (click)="retry()">Try Again</button>
  </div>

  <!-- Empty State -->
  <div *ngIf="!loading && !error && hubs.length === 0" class="empty-state">
    <div class="empty-icon">📭</div>
    <h3>No Hubs Found</h3>
    <p *ngIf="selectedOfferId || selectedGovernorateId">
      No hubs match your current filters. Try adjusting your filters.
    </p>
    <p *ngIf="!selectedOfferId && !selectedGovernorateId">
      You haven't joined any hubs yet. Browse available hubs or create your own!
    </p>
    <div class="empty-actions">
      <a routerLink="/hubs" class="btn-browse">Browse Hubs</a>
      <a routerLink="/hubs/create" class="btn-create">Create Hub</a>
    </div>
  </div>

  <!-- Hub Grid -->
  <div *ngIf="!error && hubs.length > 0" class="hubs-grid">
    <a 
      *ngFor="let hub of hubs" 
      [routerLink]="['/hubs', hub.id]"
      class="hub-card"
      [class.is-owner]="hub.isOwner"
    >
      <!-- Hub Image / Placeholder -->
      <div class="hub-image">
        <img 
          *ngIf="hub.offerImageUrl" 
          [src]="hub.offerImageUrl" 
          [alt]="hub.offerTitle"
        />
        <div *ngIf="!hub.offerImageUrl" class="image-placeholder">
          🤝
        </div>
        
        <!-- Status Badge -->
        <span class="status-badge" [class]="getStatusClass(hub.status)">
          {{ hub.status }}
        </span>
        
        <!-- Unread Badge -->
        <span *ngIf="hub.unreadCount > 0" class="unread-badge">
          {{ hub.unreadCount > 99 ? '99+' : hub.unreadCount }}
        </span>
      </div>

      <!-- Hub Info -->
      <div class="hub-info">
        <h3 class="hub-name">{{ hub.name }}</h3>
        <p class="hub-offer">{{ hub.offerTitle }}</p>
        
        <!-- Last Message -->
        <div *ngIf="hub.lastMessage" class="last-message">
          <span class="sender">{{ hub.lastMessageSender }}:</span>
          <span class="message">{{ hub.lastMessage }}</span>
        </div>

        <!-- Meta Info -->
        <div class="hub-meta">
          <span class="members">
            👥 {{ hub.members }}/{{ hub.maxMembers }}
          </span>
          <span class="time">
            {{ formatLastActivity(hub.lastActivityTime) }}
          </span>
        </div>

        <!-- Owner Badge -->
        <span *ngIf="hub.isOwner" class="owner-badge">Owner</span>
      </div>
    </a>
  </div>

  <!-- Load More -->
  <div *ngIf="!loading && !error && currentPage < totalPages" class="load-more">
    <button class="btn-load-more" (click)="loadMore()" [disabled]="loading">
      {{ loading ? 'Loading...' : 'Load More' }}
    </button>
  </div>

  <!-- Loading More Indicator -->
  <div *ngIf="loading && hubs.length > 0" class="loading-more">
    <div class="spinner-small"></div>
  </div>

  <!-- Results Info -->
  <div *ngIf="!loading && hubs.length > 0" class="results-info">
    Showing {{ hubs.length }} of {{ totalCount }} hubs
  </div>
</div>
```

### 3. CREATE: `src/app/features/hubs/my-hubs-page/my-hubs-page.component.scss`

```scss
.my-hubs-page {
  max-width: 1200px;
  margin: 0 auto;
  padding: 24px;
}

// Header
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  
  .header-content {
    h1 {
      font-size: 28px;
      font-weight: 700;
      color: #1a1a2e;
      margin: 0 0 4px 0;
    }
    
    p {
      color: #6b7280;
      margin: 0;
    }
  }
  
  .btn-create {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 12px 24px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border-radius: 12px;
    text-decoration: none;
    font-weight: 600;
    transition: transform 0.2s, box-shadow 0.2s;
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    }
    
    .icon {
      font-size: 20px;
    }
  }
}

// Filters
.filters-section {
  background: white;
  padding: 20px;
  border-radius: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  margin-bottom: 24px;
}

.filters-row {
  display: flex;
  gap: 16px;
  flex-wrap: wrap;
  align-items: flex-end;
}

.filter-group {
  flex: 1;
  min-width: 180px;
  
  label {
    display: block;
    font-size: 13px;
    font-weight: 600;
    color: #374151;
    margin-bottom: 6px;
  }
  
  select {
    width: 100%;
    padding: 10px 12px;
    border: 1px solid #e5e7eb;
    border-radius: 8px;
    font-size: 14px;
    color: #1f2937;
    background: white;
    cursor: pointer;
    transition: border-color 0.2s;
    
    &:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }
    
    &:disabled {
      background: #f9fafb;
      cursor: not-allowed;
    }
  }
}

.btn-clear {
  padding: 10px 16px;
  background: #f3f4f6;
  border: none;
  border-radius: 8px;
  color: #6b7280;
  font-size: 14px;
  cursor: pointer;
  transition: background 0.2s;
  
  &:hover {
    background: #e5e7eb;
    color: #374151;
  }
}

// States
.loading-state,
.error-state,
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
  text-align: center;
}

.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid #e5e7eb;
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.error-state {
  .error-icon {
    font-size: 48px;
    margin-bottom: 16px;
  }
  
  p {
    color: #dc2626;
    margin-bottom: 16px;
  }
}

.btn-retry {
  padding: 10px 24px;
  background: #667eea;
  color: white;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  
  &:hover {
    background: #5a67d8;
  }
}

.empty-state {
  .empty-icon {
    font-size: 64px;
    margin-bottom: 16px;
  }
  
  h3 {
    font-size: 20px;
    color: #1f2937;
    margin: 0 0 8px 0;
  }
  
  p {
    color: #6b7280;
    margin: 0 0 24px 0;
    max-width: 400px;
  }
}

.empty-actions {
  display: flex;
  gap: 12px;
  
  a {
    padding: 10px 24px;
    border-radius: 8px;
    font-weight: 600;
    text-decoration: none;
    transition: transform 0.2s;
    
    &:hover {
      transform: translateY(-2px);
    }
  }
  
  .btn-browse {
    background: #f3f4f6;
    color: #374151;
  }
  
  .btn-create {
    background: #667eea;
    color: white;
  }
}

// Hub Grid
.hubs-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 20px;
}

.hub-card {
  display: block;
  background: white;
  border-radius: 16px;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  text-decoration: none;
  transition: transform 0.2s, box-shadow 0.2s;
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12);
  }
  
  &.is-owner {
    border: 2px solid #667eea;
  }
}

.hub-image {
  position: relative;
  height: 140px;
  background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
  
  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
  
  .image-placeholder {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 100%;
    font-size: 48px;
  }
}

.status-badge {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 4px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 600;
  text-transform: uppercase;
  
  &.status-open {
    background: #d1fae5;
    color: #065f46;
  }
  
  &.status-full {
    background: #fef3c7;
    color: #92400e;
  }
  
  &.status-completed {
    background: #dbeafe;
    color: #1e40af;
  }
  
  &.status-cancelled {
    background: #fee2e2;
    color: #991b1b;
  }
}

.unread-badge {
  position: absolute;
  top: 12px;
  right: 12px;
  min-width: 24px;
  height: 24px;
  padding: 0 6px;
  background: #ef4444;
  color: white;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 700;
  display: flex;
  align-items: center;
  justify-content: center;
}

.hub-info {
  padding: 16px;
  position: relative;
}

.hub-name {
  font-size: 16px;
  font-weight: 700;
  color: #1f2937;
  margin: 0 0 4px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.hub-offer {
  font-size: 14px;
  color: #6b7280;
  margin: 0 0 12px 0;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.last-message {
  font-size: 13px;
  color: #9ca3af;
  margin-bottom: 12px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  
  .sender {
    font-weight: 600;
    color: #6b7280;
  }
}

.hub-meta {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  color: #9ca3af;
}

.owner-badge {
  position: absolute;
  bottom: 16px;
  right: 16px;
  padding: 2px 8px;
  background: #667eea;
  color: white;
  border-radius: 4px;
  font-size: 11px;
  font-weight: 600;
  text-transform: uppercase;
}

// Load More
.load-more {
  display: flex;
  justify-content: center;
  margin-top: 32px;
}

.btn-load-more {
  padding: 12px 32px;
  background: white;
  border: 2px solid #667eea;
  color: #667eea;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover:not(:disabled) {
    background: #667eea;
    color: white;
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

.loading-more {
  display: flex;
  justify-content: center;
  padding: 20px;
}

.spinner-small {
  width: 24px;
  height: 24px;
  border: 3px solid #e5e7eb;
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

.results-info {
  text-align: center;
  margin-top: 16px;
  font-size: 14px;
  color: #9ca3af;
}

// Responsive
@media (max-width: 768px) {
  .my-hubs-page {
    padding: 16px;
  }
  
  .page-header {
    flex-direction: column;
    gap: 16px;
    align-items: flex-start;
    
    .btn-create {
      width: 100%;
      justify-content: center;
    }
  }
  
  .filters-row {
    flex-direction: column;
  }
  
  .filter-group {
    min-width: 100%;
  }
  
  .hubs-grid {
    grid-template-columns: 1fr;
  }
}
```

---

## 📝 Files to Modify

### 4. MODIFY: `src/app/features/hubs/hubs.routes.ts`

Add the new route for My Hubs page:

```typescript
import { Routes } from '@angular/router';
import { authGuard } from '../../core/guards/auth.guard';

export const HUBS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./hub-list/hub-list.component').then((m) => m.HubListComponent),
    title: 'Browse Hubs - DealHub',
  },
  {
    path: 'my',  // <-- ADD THIS ROUTE
    loadComponent: () => import('./my-hubs-page/my-hubs-page.component').then((m) => m.MyHubsPageComponent),
    canActivate: [authGuard],
    title: 'My Hubs - DealHub',
  },
  {
    path: 'create',
    loadComponent: () => import('./hub-create/hub-create.component').then((m) => m.HubCreateComponent),
    canActivate: [authGuard],
    title: 'Create Hub - DealHub',
  },
  {
    path: ':hubCode',
    loadComponent: () => import('./hub-chat/hub-chat.component').then((m) => m.HubChatComponent),
    canActivate: [authGuard],
    title: 'Hub Chat - DealHub',
  },
];
```

### 5. MODIFY: `src/app/layout/home-navbar.component.ts`

Find the My Hubs button click handler and fix the navigation:

```typescript
// FIND THIS (around line 1003):
this.router.navigate(['/hubs/my-hubs']);

// CHANGE TO:
this.router.navigate(['/hubs/my']);
```

### 6. MODIFY: `src/app/core/services/hub.service.ts` (or `hubs.service.ts`)

Fix the API endpoint typo:

```typescript
// FIND THIS:
return this.http.get<PaginatedResult<MyHubDto>>(`${environment.apiUrl}/Hub/my-hubs`, {

// CHANGE TO:
return this.http.get<PaginatedResult<MyHubDto>>(`${environment.apiUrl}/Hubs/my-hubs`, {
//                                                                      ^^^^
//                                                                      Note: "Hubs" not "Hub"
```

Also, ensure the baseUrl uses `Hubs` (plural):

```typescript
private baseUrl = `${environment.apiUrl}/api/Hubs`;  // NOT /api/Hub
```

---

## ✅ Testing Checklist

After implementing the changes:

- [ ] Click "My Hubs" button in sidebar → navigates to `/hubs/my`
- [ ] Page shows "My Hubs" heading (not "Discover Hubs")
- [ ] Filter dropdowns load correctly (Offers, Governorates)
- [ ] Selecting a governorate loads its cities
- [ ] Filters apply correctly (page refreshes with filtered data)
- [ ] "Clear Filters" button works
- [ ] Hub cards display correctly with all info
- [ ] Clicking a hub card navigates to chat (`/hubs/:hubCode`)
- [ ] Empty state shows when no hubs match filters
- [ ] Error state shows with retry button when API fails
- [ ] Loading state shows while fetching data
- [ ] Pagination works (Load More button)
- [ ] Owner badge shows on hubs user created
- [ ] Unread count badges display correctly
- [ ] No console errors (especially 404/401)

---

## 🔗 API Endpoint Reference

| Endpoint | Method | Description |
|----------|--------|-------------|
| `GET /api/Hubs/my-hubs` | GET | Get user's hubs (created + joined) |
| `GET /api/Hubs/my-hubs?page=1&pageSize=12` | GET | With pagination |
| `GET /api/Offers/my` | GET | Get user's offers (for filter) |
| `GET /api/Governorates` | GET | Get all governorates |
| `GET /api/Governorates/{id}/cities` | GET | Get cities in governorate |

---

## ⚠️ Common Issues

### Issue: 401 Unauthorized
**Cause:** User not logged in or token expired
**Fix:** Ensure auth guard is working and token is being sent

### Issue: 404 Not Found
**Cause:** Wrong API endpoint (`/Hub/` instead of `/Hubs/`)
**Fix:** Check all service methods use `/api/Hubs/` (plural)

### Issue: Route not matching
**Cause:** Route order in hubs.routes.ts
**Fix:** Ensure `my` route comes BEFORE `:hubCode` route

### Issue: Filters not updating
**Cause:** Missing change detection
**Fix:** Call `loadHubs()` in `onFilterChange()` method

---

**Last Updated:** December 3, 2025
