# PATCH 2: Offers Management

**Date**: December 2, 2025  
**Status**: ✅ COMPLETE (7/7 done)  
**Priority**: 🔴 HIGH  
**Completed**: December 2, 2025  
**Dependencies**: PATCH 1 ✅

---

## 🎯 DealHub Offer Concept

**DealHub is a GROUP BUYING platform** - users form groups (Hubs) to unlock discounts together.

### How It Works:

```
┌─────────────────────────────────────────────────────────────────┐
│  OFFER: "3 Suits for the Price of 1" at Elite Fashion Store    │
│  Original Price: 3000 EGP per suit                              │
│  Group Deal: Bring 2 friends → Each pays 1000 EGP (67% OFF!)   │
├─────────────────────────────────────────────────────────────────┤
│  1. User sees offer on Feed                                     │
│  2. User creates a HUB to gather participants                   │
│  3. 2 more users JOIN the hub                                   │
│  4. Group of 3 goes to merchant together                        │
│  5. Everyone gets the discounted price!                         │
└─────────────────────────────────────────────────────────────────┘
```

### Offer Examples by Category:

| Category             | Offer Title                                         | How It Works                               | Group Size | Discount |
| -------------------- | --------------------------------------------------- | ------------------------------------------ | ---------- | -------- |
| 🏋️ **Gym**           | "Bring 2 Friends, Get 40% Off Annual Membership"    | 3 friends subscribe together at Gold's Gym | 3 people   | 40%      |
| 👔 **Fashion**       | "3 Suits for the Price of 1"                        | Buy 3 suits at Elite Store, split the deal | 3 people   | 67%      |
| 🍕 **Restaurant**    | "Group of 5 Gets 50% Off Total Bill"                | Dine together at Kazoku Sushi              | 5 people   | 50%      |
| 📱 **Electronics**   | "iPhone 15 Pro - Buy 3, Save 5000 EGP Each"         | Group buy at iStore Egypt                  | 3 people   | ~15%     |
| ✈️ **Travel**        | "Sharm El Sheikh 4-Day Trip - 4 Friends Package"    | Book together with Travco                  | 4 people   | 30%      |
| 💆 **Spa**           | "Couples Spa Day - Bring Another Couple"            | 2 couples at Four Seasons Spa              | 4 people   | 35%      |
| 🏠 **Home**          | "IKEA Furniture Bundle - 3 Families Share Delivery" | Split delivery costs                       | 3 families | 25%      |
| 🎬 **Entertainment** | "Private Cinema Room - 10 Friends"                  | Book VOX Cinema private room               | 10 people  | 40%      |

---

## Overview

**Progress**: 100% Complete ✅

| Endpoint                     | Status  | Description                  |
| ---------------------------- | ------- | ---------------------------- |
| GET `/api/offers/featured`   | ✅ Done | Featured offer for homepage  |
| GET `/api/offers/trending`   | ✅ Done | Trending offers by hub count |
| POST `/api/offers`           | ✅ Done | Create offer (JSON)          |
| POST `/api/offers/form-data` | ✅ Done | Create offer with images     |
| PUT `/api/offers/{id}`       | ✅ Done | Update own offer             |
| DELETE `/api/offers/{id}`    | ✅ Done | Delete own offer (soft)      |
| GET `/api/offers/my-offers`  | ✅ Done | User's offers list           |
| GET `/api/offers/search`     | ✅ Done | Advanced search with filters |

---

## 🌱 Seed Data Prompt for Claude Sonnet

Copy this prompt to seed realistic GROUP BUYING test offers:

```
I need you to seed test offers for DealHub - a GROUP BUYING platform in Egypt.

**Concept**: Users form groups (Hubs) to unlock discounts. Example: "Bring 2 friends to the gym, all 3 get 40% off membership"

**Database**: SQL Server LocalDB
**Connection**: Server=(localdb)\MSSQLLocalDB;Database=DealHubDb;Trusted_Connection=True;

**Offer Entity**:
- Id (int, auto-increment)
- Title (string) - Should mention group/friends requirement
- Description (string) - Explain how the group deal works
- OriginalPrice (decimal) - Price per person without discount
- DiscountedPrice (decimal) - Price per person with group discount
- DiscountPercentage (decimal) - Auto-calculated
- MinParticipants (int) - Minimum group size required
- MaxParticipants (int, nullable) - Maximum group size
- CategoryId (int FK): 1=Electronics, 2=Fashion, 3=Food & Dining, 4=Travel, 5=Health & Beauty, 6=Home & Garden, 7=Entertainment, 8=Services
- MerchantName (string) - Real Egyptian business names
- MerchantContactInfo (string)
- TermsAndConditions (string)
- ValidFrom (DateTime)
- ValidUntil (DateTime)
- Status (int): 0=PendingApproval, 1=Active, 2=Expired, 3=Rejected
- CreatedByUserId (int FK): Use IDs 2, 3, 4, 5, 9
- CreatedAt, UpdatedAt, IsDeleted

**OfferGovernorate** (many-to-many):
- OfferId, GovernorateId (1=Cairo, 2=Alexandria, 3=Giza, 4=Dakahlia, 5=Red Sea, 6=Luxor, 7=Aswan)

**Generate 15 offers with these themes**:

1. 🏋️ GYM: "Bring 2 Friends - 40% Off Annual Membership" at Gold's Gym Cairo
   - Original: 12000 EGP/person, Discounted: 7200 EGP/person
   - MinParticipants: 3

2. 👔 FASHION: "3 Suits for Price of 1" at Concrete Men's Fashion
   - Original: 4500 EGP/person, Discounted: 1500 EGP/person
   - MinParticipants: 3

3. 🍕 RESTAURANT: "Group of 5 - 50% Off Bill" at Kazoku Japanese
   - Original: 800 EGP/person, Discounted: 400 EGP/person
   - MinParticipants: 5

4. 📱 ELECTRONICS: "iPhone 15 Pro - Group Buy" at iStore Egypt
   - Original: 65000 EGP, Discounted: 60000 EGP (save 5000 each)
   - MinParticipants: 3

5. ✈️ TRAVEL: "4 Friends Sharm Package" at Travco Tours
   - Original: 8000 EGP/person, Discounted: 5600 EGP/person
   - MinParticipants: 4

6. 💆 SPA: "Couples Day - Bring Another Couple" at Four Seasons Spa
   - Original: 3000 EGP/couple, Discounted: 1950 EGP/couple
   - MinParticipants: 4

7. 🏠 HOME: "IKEA Bundle - 3 Families Share Delivery"
   - Original: 2000 EGP delivery, Discounted: 700 EGP each
   - MinParticipants: 3

8. 🎬 CINEMA: "Private Room - 10 Friends" at VOX Cinemas
   - Original: 500 EGP/person, Discounted: 300 EGP/person
   - MinParticipants: 10

9. 🚗 CAR WASH: "3 Cars - Premium Detail Package" at Quick Wash
   - Original: 500 EGP/car, Discounted: 300 EGP/car
   - MinParticipants: 3

10. 📚 EDUCATION: "IELTS Prep - Group of 4" at British Council
    - Original: 6000 EGP/person, Discounted: 4500 EGP/person
    - MinParticipants: 4

11. 🏊 POOL: "Family Pool Pass - 3 Families" at Maadi Club
    - Original: 15000 EGP/family, Discounted: 10000 EGP/family
    - MinParticipants: 3

12. 💇 SALON: "Bridal Party - 5 Ladies" at Toni & Guy
    - Original: 2000 EGP/person, Discounted: 1200 EGP/person
    - MinParticipants: 5

13. 🍔 FOOD: "Office Lunch - 10 Meals" at Zooba
    - Original: 200 EGP/meal, Discounted: 140 EGP/meal
    - MinParticipants: 10

14. 🎮 GAMING: "PS5 Tournament Setup - 4 Players" at Game Space
    - Original: 300 EGP/hour/person, Discounted: 180 EGP/hour/person
    - MinParticipants: 4

15. 🏥 HEALTH: "Full Body Checkup - Family of 4" at As-Salam Hospital
    - Original: 3500 EGP/person, Discounted: 2450 EGP/person
    - MinParticipants: 4

**Generate**:
1. SQL INSERT for Offers (set appropriate ValidFrom, ValidUntil, Status)
2. SQL INSERT for OfferGovernorate (2-4 governorates per offer)
3. Mix of statuses: 10 Active, 3 PendingApproval, 2 Expired
4. Use realistic Egyptian prices in EGP
5. Calculate DiscountPercentage: ((Original - Discounted) / Original) * 100
```

---

## API Endpoints Detail

### 1. GET /api/offers/trending

Returns offers ranked by active hub count (most popular group deals).

**Query Parameters**:

- `limit` (int, default: 10) - Number of offers
- `categoryId` (int, optional) - Filter by category
- `governorateId` (int, optional) - Filter by governorate

**Response**: List of `TrendingOfferDto`

### 2. POST /api/offers

Create a new group deal offer.

**Request Body**:

```json
{
  "title": "Bring 2 Friends - 40% Off Gym Membership",
  "description": "Join Gold's Gym with 2 friends and all 3 of you get 40% off annual membership. Valid for new members only.",
  "originalPrice": 12000,
  "discountedPrice": 7200,
  "minParticipants": 3,
  "maxParticipants": 10,
  "categoryId": 5,
  "merchantName": "Gold's Gym Cairo",
  "merchantContactInfo": "+20 100 123 4567",
  "termsAndConditions": "Valid for new members. Must join together on same day.",
  "validFrom": "2025-12-01T00:00:00Z",
  "validUntil": "2025-12-31T23:59:59Z",
  "governorateIds": [1, 3]
}
```

### 3. PUT /api/offers/{id}

Update your own offer. Only the offer creator can update.

### 4. DELETE /api/offers/{id}

Soft delete your offer. Blocked if offer has active hubs.

### 5. GET /api/offers/my-offers

Get paginated list of your offers with sorting options.

### 6. GET /api/offers/search

Advanced search with filters:

- `searchTerm` - Search in title/description
- `categoryId` - Filter by category
- `governorateId`, `cityId` - Filter by location
- `minPrice`, `maxPrice` - Price range
- `minParticipants` - Minimum group size
- `hasActiveHub` - Only offers with active hubs
- `expiringWithinDays` - Offers expiring soon

---

## Business Rules

1. **Ownership**: Only offer creator can update/delete
2. **Active Hubs Block Delete**: Cannot delete offer if active hubs exist
3. **Status Reset**: Content update resets status to PendingApproval
4. **Trending Algorithm**: Score = (HubCount × 10) + (Participants × 2) + RecencyBonus
5. **Group Requirement**: MinParticipants must be ≥ 2 (it's a group deal!)

---

## Files Implemented

```
src/DealHub.Application/
├── Commands/Offers/
│   ├── CreateOfferCommand.cs ✅
│   ├── CreateOfferCommandHandler.cs ✅
│   ├── UpdateOfferCommand.cs ✅
│   ├── UpdateOfferCommandHandler.cs ✅
│   ├── DeleteOfferCommand.cs ✅
│   └── DeleteOfferCommandHandler.cs ✅
├── Queries/Offers/
│   ├── GetTrendingOffersQuery.cs ✅
│   ├── GetTrendingOffersQueryHandler.cs ✅
│   ├── GetFeaturedOfferQuery.cs ✅
│   ├── GetMyOffersQuery.cs ✅
│   └── GetOffersQueryHandler.cs ✅ (search)
└── DTOs/
    ├── Requests/Offers/
    │   ├── CreateOfferDto.cs ✅
    │   ├── UpdateOfferDto.cs ✅
    │   └── OfferFilterDto.cs ✅
    └── Responses/Offers/
        ├── OfferDto.cs ✅
        ├── OfferDetailsDto.cs ✅
        └── TrendingOfferDto.cs ✅

src/DealHub.API/Controllers/
└── OffersController.cs ✅
```

---

## ✅ Completion Checklist

- [x] Featured offer endpoint
- [x] Trending offers endpoint
- [x] Create offer (JSON)
- [x] Create offer (multipart/form-data)
- [x] Update offer
- [x] Delete offer (soft delete)
- [x] My offers with pagination
- [x] Search with advanced filters
- [x] Ownership verification
- [x] Active hub block on delete
- [x] Build succeeds

---

**Status**: ✅ COMPLETE - Ready for Production 🚀

---

## 🔗 Angular Integration Guide

### 📌 IMPORTANT: Feed vs Offers - Understanding the Difference

| Concept      | Feed Page (`/feed`)       | Offers Page (`/offers`)     |
| ------------ | ------------------------- | --------------------------- |
| **Purpose**  | Guest/Public browsing     | Authenticated user features |
| **Target**   | Unauthenticated users     | Logged-in users             |
| **Endpoint** | `/api/feed`               | `/api/offers`               |
| **Data**     | Limited info (no creator) | Full offer details          |
| **Service**  | `FeedService`             | `OfferService`              |

### Feed Endpoints (4 endpoints - Guest Access)

| Method | Endpoint                 | Description                          | Response                        |
| ------ | ------------------------ | ------------------------------------ | ------------------------------- |
| GET    | `/api/feed`              | Paginated trending offers for guests | `PaginatedResult<FeedOfferDto>` |
| GET    | `/api/feed/categories`   | Categories with active offer counts  | `FeedCategoryDto[]`             |
| GET    | `/api/feed/governorates` | Governorates with offer counts       | `FeedGovernorateDto[]`          |
| GET    | `/api/feed/offers/{id}`  | Single offer preview (limited info)  | `FeedOfferDetailDto`            |

### Offers Endpoints (10 endpoints)

| Method | Endpoint                | Auth      | Description                         |
| ------ | ----------------------- | --------- | ----------------------------------- |
| GET    | `/api/offers`           | ❌ Public | List offers with filters/pagination |
| GET    | `/api/offers/featured`  | ❌ Public | Featured offer for homepage banner  |
| GET    | `/api/offers/trending`  | ❌ Public | Trending offers by hub activity     |
| GET    | `/api/offers/search?q=` | ❌ Public | Full-text search offers             |
| GET    | `/api/offers/{id}`      | ❌ Public | Get full offer details              |
| GET    | `/api/offers/my-offers` | ✅ Auth   | Current user's offers               |
| POST   | `/api/offers`           | ✅ Auth   | Create offer (JSON)                 |
| POST   | `/api/offers/form-data` | ✅ Auth   | Create offer with image upload      |
| PUT    | `/api/offers/{id}`      | ✅ Auth   | Update own offer                    |
| DELETE | `/api/offers/{id}`      | ✅ Auth   | Delete own offer (soft delete)      |

---

## 🤖 Angular Agent Prompt

Copy this prompt for Angular integration:

````
I need you to complete the Angular Offers & Feed module for DealHub - a GROUP BUYING platform.

**Project Context:**
DealHub is where users form groups (Hubs) to unlock group discounts.
Example: "Bring 2 friends to the gym, all 3 get 40% off membership"

**Backend Status:** ✅ All 14 endpoints are COMPLETE and tested
**API Base URL:** https://localhost:7068/api
**Auth:** JWT Bearer token (stored in localStorage as 'access_token')

---

## ⚠️ CRITICAL: Feed vs Offers - Two Separate Services!

| Service | Purpose | Endpoints | Auth |
|---------|---------|-----------|------|
| **FeedService** | Guest/public browsing | `/api/feed/*` (4 endpoints) | ❌ None |
| **OfferService** | User offer management | `/api/offers/*` (10 endpoints) | Mixed |

**DO NOT mix these!** Feed is for guests, Offers is for authenticated users.

---

## FEED ENDPOINTS (4 Total) - Create FeedService

### 1. GET /api/feed
Paginated trending offers for guest users.
```
Query: ?page=1&pageSize=20&categoryId=&governorateId=&sortBy=trending
sortBy options: trending, newest, popular, expiring
Response: {
  items: FeedOfferDto[],
  total: number,
  page: number,
  pageSize: number,
  totalPages: number
}
```

### 2. GET /api/feed/categories
Categories for filter chips.
```
Response: FeedCategoryDto[]
```

### 3. GET /api/feed/governorates
Governorates for location filter.
```
Response: FeedGovernorateDto[]
```

### 4. GET /api/feed/offers/{id}
Single offer preview for guests (limited info, no creator details).
```
Response: FeedOfferDetailDto
```

---

## OFFERS ENDPOINTS (10 Total) - Update OfferService

### Public (No Auth)

1. **GET /api/offers**
   Query: ?pageNumber=1&pageSize=20&categoryId=&governorateId=&isActive=true&sortBy=CreatedAt&sortDirection=desc
   Response: { items: OfferDto[], total, pageNumber, pageSize, totalPages }

2. **GET /api/offers/featured**
   Response: OfferDetailsDto (single featured offer for homepage banner)

3. **GET /api/offers/trending?limit=10&categoryId=&governorateId=**
   Response: TrendingOfferDto[]

4. **GET /api/offers/search?q=keyword&categoryId=&governorateId=&page=1&pageSize=20**
   Response: { items: OfferDto[], total, ... }

5. **GET /api/offers/{id}**
   Response: OfferDetailsDto (full details for authenticated view)

### Authenticated (Require JWT)

6. **GET /api/offers/my-offers?pageNumber=1&pageSize=10&status=&sortBy=CreatedAt&sortDirection=desc**
   Status options: PendingApproval, Active, Expired, Rejected
   Response: { items: OfferDto[], total, ... }

7. **POST /api/offers**
   Create new offer (JSON body)
   Body: CreateOfferRequest
   Response: OfferDetailsDto

8. **POST /api/offers/form-data**
   Create offer with image upload (multipart/form-data)
   Max 5 images, 5MB each, types: jpg, jpeg, png, gif, webp
   Response: OfferDetailsDto

9. **PUT /api/offers/{id}**
   Update own offer (resets status to PendingApproval)
   Body: UpdateOfferRequest (partial update)
   Response: OfferDetailsDto

10. **DELETE /api/offers/{id}**
    Soft delete own offer (blocked if active hubs exist)
    Response: 204 No Content

---

## DTO INTERFACES (Exact Match to Backend)

```typescript
// ==================== FEED DTOs ====================
// These are for GUEST users - limited information

interface FeedOfferDto {
  id: number;
  title: string;
  description: string;
  thumbnailUrl: string;           // Single image thumbnail
  originalPrice: number;
  discountedPrice: number;
  discountPercentage: number;     // Integer (e.g., 40 for 40%)
  categoryId: number;
  categoryName: string;
  location: string;               // Primary governorate name
  merchantName: string;
  expiresAt: string;              // ISO date
  daysLeft: number;               // Calculated days until expiry
  isExpiringSoon: boolean;        // true if < 3 days left
  hubCount: number;               // How many hubs for this offer
  totalParticipants: number;      // Total users across all hubs
  trendingScore: number;          // Score for ranking
  createdAt: string;
}

interface FeedOfferDetailDto {
  id: number;
  title: string;
  description: string;
  imageUrls: string[];            // All images
  originalPrice: number;
  discountedPrice: number;
  discountPercentage: number;
  categoryId: number;
  categoryName: string;
  governorateIds: number[];
  governorateNames: string[];
  merchantName: string;
  termsAndConditions?: string;
  validFrom: string;
  validUntil: string;
  daysLeft: number;
  activeHubCount: number;
  totalParticipants: number;
  callToAction: string;           // "Login to join a hub and save money!"
}

interface FeedCategoryDto {
  id: number;
  name: string;
  iconUrl?: string;
  offerCount: number;             // Active offers in this category
}

interface FeedGovernorateDto {
  id: number;
  name: string;
  offerCount: number;             // Active offers in this governorate
}

// ==================== OFFER DTOs ====================
// These are for AUTHENTICATED users - full information

interface OfferDto {
  id: number;
  title: string;
  description: string;
  originalPrice: number;
  discountedPrice: number;
  discountPercentage: number;
  imageUrls: string[];
  categoryId: number;
  categoryName: string;
  merchantName: string;
  hubCount: number;
  createdByUserId: number;
  createdByName: string;
  validFrom: string;
  validUntil: string;
  status: 'PendingApproval' | 'Active' | 'Expired' | 'Rejected';
  createdAt: string;
}

interface TrendingOfferDto extends OfferDto {
  activeHubCount: number;
  totalParticipants: number;
  governorateIds: number[];
  governorateNames: string[];
  daysLeft: number;
}

interface OfferDetailsDto extends OfferDto {
  merchantContactInfo: string;
  termsAndConditions: string;
  governorates: { id: number; name: string }[];
  createdBy: {
    id: number;
    fullName: string;
    profilePhotoUrl: string;
  };
  minParticipants: number;
  maxParticipants?: number;
}

// ==================== REQUEST DTOs ====================

interface CreateOfferRequest {
  title: string;
  description: string;
  originalPrice: number;
  discountedPrice: number;
  categoryId: number;
  merchantName: string;
  merchantContactInfo?: string;
  termsAndConditions?: string;
  validFrom: string;              // ISO date
  validUntil: string;             // ISO date
  governorateIds: number[];
  imageUrls?: string[];
  minParticipants?: number;       // Default: 2
  maxParticipants?: number;
}

interface UpdateOfferRequest {
  title?: string;
  description?: string;
  originalPrice?: number;
  discountedPrice?: number;
  categoryId?: number;
  merchantName?: string;
  merchantContactInfo?: string;
  termsAndConditions?: string;
  validFrom?: string;
  validUntil?: string;
  governorateIds?: number[];
  imageUrls?: string[];
}

// ==================== COMMON ====================

interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
```

---

## YOUR TASKS

### 1. Create FeedService (NEW - Priority 1)
Location: `src/app/core/services/feed.service.ts`

```typescript
@Injectable({ providedIn: 'root' })
export class FeedService {
  private readonly API_URL = environment.apiUrl + '/feed';

  getFeed(params: FeedParams): Observable<PaginatedResult<FeedOfferDto>>;
  getCategories(): Observable<FeedCategoryDto[]>;
  getGovernorates(): Observable<FeedGovernorateDto[]>;
  getOfferPreview(id: number): Observable<FeedOfferDetailDto>;
}
```

### 2. Update OfferService (Priority 2)
Location: `src/app/core/services/offers.service.ts`
- Ensure all 10 endpoints are implemented
- Remove any mock data
- Use proper error handling

### 3. Update DTOs (Priority 3)
Location: `src/app/core/models/offer.dto.ts`
- Add all interfaces from above
- Ensure they match backend exactly

### 4. Pages to Implement

**Feed Page** (`/feed`) - Priority 1 - GUEST ACCESS
- Uses: `FeedService.getFeed()`, `getCategories()`, `getGovernorates()`
- Category filter chips (horizontal scroll)
- Governorate dropdown filter
- Sort: Trending, Newest, Expiring Soon
- Offer cards grid with pagination
- Click card → `/feed/offers/:id` (guest preview)

**Feed Offer Preview** (`/feed/offers/:id`) - Priority 2 - GUEST ACCESS
- Uses: `FeedService.getOfferPreview(id)`
- Limited info display
- CTA: "Login to join a hub!" → redirect to login

**Offer Details** (`/offers/:id`) - Priority 3 - PUBLIC (full info)
- Uses: `OfferService.getOfferById(id)`
- Full offer details
- Creator info visible
- "Create Hub" / "Browse Hubs" buttons

**My Offers** (`/my-offers`) - Priority 4 - AUTH REQUIRED
- Uses: `OfferService.getMyOffers()`
- Tab filter: All | Active | Pending | Expired | Rejected
- Status badges (color-coded)
- Actions: Edit, Delete

**Create Offer** (`/offers/create`) - Priority 5 - AUTH REQUIRED
- Uses: `OfferService.createOffer()` or `createOfferWithImages()`
- Multi-step form with validation
- Image upload (drag-drop, max 5)

**Edit Offer** (`/offers/:id/edit`) - Priority 6 - AUTH REQUIRED
- Uses: `OfferService.updateOffer()`
- Pre-filled form
- Warning: "Editing resets status to Pending"

### 5. Routing Structure

```typescript
// Public routes
{ path: 'feed', component: FeedComponent },
{ path: 'feed/offers/:id', component: FeedOfferPreviewComponent },
{ path: 'offers', component: OfferListComponent },
{ path: 'offers/:id', component: OfferDetailsComponent },

// Auth required
{ path: 'my-offers', component: MyOffersComponent, canActivate: [AuthGuard] },
{ path: 'offers/create', component: CreateOfferComponent, canActivate: [AuthGuard] },
{ path: 'offers/:id/edit', component: EditOfferComponent, canActivate: [AuthGuard, OwnerGuard] },
```

---

## BUSINESS RULES

1. **Discount Calculation:** `((original - discounted) / original) * 100`
2. **Group Buying:** Minimum 2 participants (minParticipants >= 2)
3. **Ownership:** Only offer creator can Edit/Delete
4. **Status Reset:** Editing resets status to PendingApproval
5. **Delete Block:** Cannot delete if active hubs exist
6. **Images:** Max 5 files, 5MB each, jpg/jpeg/png/gif/webp

---

## EXPECTED DELIVERABLES

1. ✅ `FeedService` with 4 endpoints
2. ✅ `OfferService` updated with 10 endpoints (no mocks)
3. ✅ DTOs matching backend exactly
4. ✅ Feed page with filters and pagination
5. ✅ Feed offer preview (guest view)
6. ✅ Offer details page (full view)
7. ✅ My Offers page with status tabs
8. ✅ Create/Edit offer forms
9. ✅ Reusable components: OfferCard, PriceDisplay, ImageUpload

---

## SAMPLE TEST DATA

```json
{
  "id": 1,
  "title": "Bring 2 Friends - 40% Off Gym Membership",
  "description": "Join Gold's Gym with 2 friends and all 3 get 40% off annual membership",
  "thumbnailUrl": "https://example.com/gym.jpg",
  "originalPrice": 12000,
  "discountedPrice": 7200,
  "discountPercentage": 40,
  "categoryId": 5,
  "categoryName": "Health & Beauty",
  "location": "Cairo",
  "merchantName": "Gold's Gym Cairo",
  "expiresAt": "2025-12-31T23:59:59Z",
  "daysLeft": 29,
  "isExpiringSoon": false,
  "hubCount": 5,
  "totalParticipants": 12,
  "trendingScore": 85.5
}
```

---

Please start by:
1. Checking existing Angular structure for offers/feed components
2. Identifying what's implemented vs missing
3. Creating implementation plan with time estimates
````

---

**End of Document**
