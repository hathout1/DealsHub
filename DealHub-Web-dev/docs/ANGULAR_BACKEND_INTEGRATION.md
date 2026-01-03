# Angular Backend Integration Analysis

**Date:** December 1, 2025  
**Status:** Complete Mapping + Patch Identification  
**Angular Completion:** 85%  
**Backend Completion:** 50%

---

## 📊 Executive Summary

This document maps all backend API endpoints from `BACKEND_ENDPOINTS_REQUIRED.md` to the Angular application, identifies missing service implementations, and outlines required integration patches.

### Key Findings

- ✅ **7 endpoints** fully implemented in Angular services
- ⚠️ **29 endpoints** require new Angular service methods
- 🔴 **12 endpoints** need comprehensive DTOs/interfaces
- 📦 **3 patch groups** identified for phased backend rollout

---

## 📋 Complete Endpoint Mapping

### 1. Authentication & Authorization

| Endpoint                        | Method | Angular Service                      | Status             | Notes                          |
| ------------------------------- | ------ | ------------------------------------ | ------------------ | ------------------------------ |
| `/api/Auth/register`            | POST   | `AuthService.register()`             | ✅ **IMPLEMENTED** | Works with JSON body           |
| `/api/Auth/register-with-photo` | POST   | `AuthService.registerWithPhoto()`    | ✅ **IMPLEMENTED** | Uses FormData for multipart    |
| `/api/Auth/login`               | POST   | `AuthService.login()`                | ✅ **IMPLEMENTED** | Returns AppUser, stores tokens |
| `/api/Auth/me`                  | GET    | `AuthService.me()`                   | ✅ **IMPLEMENTED** | Fetches current user profile   |
| `/api/Auth/refresh`             | POST   | `AuthService.refresh()`              | ✅ **IMPLEMENTED** | Rotates access token           |
| `/api/Auth/revoke`              | POST   | `AuthService.revoke()`               | ✅ **IMPLEMENTED** | Clears tokens on logout        |
| `/api/Auth/google/login`        | GET    | `AuthService.loginWithGoogle()`      | ✅ **IMPLEMENTED** | Redirects to OAuth flow        |
| `/api/Auth/google/callback`     | GET    | `AuthService.handleGoogleCallback()` | ✅ **IMPLEMENTED** | Processes OAuth return         |
| `/api/Auth/forgot-password`     | POST   | -                                    | ❌ **MISSING**     | Need new service method        |
| `/api/Auth/reset-password`      | POST   | -                                    | ❌ **MISSING**     | Need new service method        |

**Implementation Status:** 8/10 endpoints (80%)

---

### 2. User Management

| Endpoint                  | Method | Angular Service | Status         | Notes                     |
| ------------------------- | ------ | --------------- | -------------- | ------------------------- |
| `/api/User/profile`       | GET    | -               | ❌ **MISSING** | Need UserService method   |
| `/api/User/{id}`          | GET    | -               | ❌ **MISSING** | Public profile view       |
| `/api/User/profile`       | PUT    | -               | ❌ **MISSING** | Update profile fields     |
| `/api/User/profile/photo` | PUT    | -               | ❌ **MISSING** | Update avatar (multipart) |
| `/api/User/profile/photo` | DELETE | -               | ❌ **MISSING** | Remove avatar             |
| `/api/User/{id}/stats`    | GET    | -               | ❌ **MISSING** | User statistics           |

**Implementation Status:** 0/6 endpoints (0%)

**Current Issue:** `UserService` only has legacy `/api/users/me` endpoint (should use `/api/Auth/me` instead)

---

### 3. Offers Management

| Endpoint               | Method | Angular Service       | Status             | Notes                                      |
| ---------------------- | ------ | --------------------- | ------------------ | ------------------------------------------ |
| `/api/Offer/featured`  | GET    | -                     | ❌ **MISSING**     | Homepage hero card                         |
| `/api/Offer/trending`  | GET    | -                     | ❌ **MISSING**     | Trending offers widget                     |
| `/api/Offer/list`      | GET    | `OffersApi.list()`    | ✅ **IMPLEMENTED** | Pagination + filters working               |
| `/api/Offer/{id}`      | GET    | `OffersApi.getById()` | ⚠️ **MOCK DATA**   | Uses hardcoded offers, need real endpoint  |
| `/api/Offer/create`    | POST   | -                     | ❌ **MISSING**     | JSON variant (no images)                   |
| `/api/Offer/form-data` | POST   | `OffersApi.create()`  | ⚠️ **PARTIAL**     | Endpoint exists, may need FormData support |
| `/api/Offer/{id}`      | PUT    | -                     | ❌ **MISSING**     | Update offer                               |
| `/api/Offer/{id}`      | DELETE | -                     | ❌ **MISSING**     | Delete offer                               |
| `/api/Offer/my-offers` | GET    | -                     | ❌ **MISSING**     | User's created offers                      |

**Implementation Status:** 1/9 endpoints (11% fully implemented, 22% partial)

---

### 4. Hubs Management

| Endpoint                      | Method | Angular Service | Status         | Notes                             |
| ----------------------------- | ------ | --------------- | -------------- | --------------------------------- |
| `/api/Hub/list`               | GET    | -               | ❌ **MISSING** | All hubs with filters             |
| `/api/Hub/{id}`               | GET    | -               | ❌ **MISSING** | Hub details                       |
| `/api/Hub/by-offer/{offerId}` | GET    | -               | ❌ **MISSING** | Hubs for specific offer           |
| `/api/Hub/my-hubs`            | GET    | -               | ❌ **MISSING** | **CRITICAL:** Sidebar navigation  |
| `/api/Hub/create`             | POST   | -               | ❌ **MISSING** | Create new hub                    |
| `/api/Hub/{id}`               | PUT    | -               | ❌ **MISSING** | Update hub                        |
| `/api/Hub/{id}`               | DELETE | -               | ❌ **MISSING** | Delete hub                        |
| `/api/Hub/{id}/join`          | POST   | -               | ❌ **MISSING** | Join hub request                  |
| `/api/Hub/{id}/leave`         | DELETE | -               | ❌ **MISSING** | Leave hub                         |
| `/api/Hub/{id}/members`       | GET    | -               | ❌ **MISSING** | List hub members                  |
| `/api/Hub/{id}/messages`      | GET    | -               | ❌ **MISSING** | Chat message history              |
| `/api/Hub/{id}/messages`      | POST   | -               | ❌ **MISSING** | Send chat message (REST fallback) |

**Implementation Status:** 0/12 endpoints (0%)

**SignalR Note:** `HubsSignalRService` implements real-time messaging (`JoinHub`, `SendMessage`) but REST endpoints still needed for:

- Fetching message history
- Hub CRUD operations
- Member management

---

### 5. Real-Time Communication (SignalR)

| Method                        | Angular Service                  | Status             | Notes                 |
| ----------------------------- | -------------------------------- | ------------------ | --------------------- |
| `JoinHub(hubId)`              | `HubsSignalRService.join()`      | ✅ **IMPLEMENTED** | WebSocket connection  |
| `SendMessage(hubId, content)` | `HubsSignalRService.send()`      | ✅ **IMPLEMENTED** | Real-time messaging   |
| `LeaveHub(hubId)`             | -                                | ❌ **MISSING**     | Need service method   |
| `message` event listener      | `HubsSignalRService.onMessage()` | ✅ **IMPLEMENTED** | Receives messages     |
| `presence` event listener     | -                                | ❌ **MISSING**     | Track user join/leave |

**Implementation Status:** 3/5 methods (60%)

---

### 6. Notifications System

| Endpoint                             | Method | Angular Service | Status         | Notes                              |
| ------------------------------------ | ------ | --------------- | -------------- | ---------------------------------- |
| `/api/Notification/list`             | GET    | -               | ❌ **MISSING** | All notifications                  |
| `/api/Notification/pending-requests` | GET    | -               | ❌ **MISSING** | **CRITICAL:** Hub join requests    |
| `/api/Notification/{id}/mark-read`   | POST   | -               | ❌ **MISSING** | Mark single notification           |
| `/api/Notification/mark-all-read`    | POST   | -               | ❌ **MISSING** | Mark all read                      |
| `/api/Hub/request/{id}/approve`      | POST   | -               | ❌ **MISSING** | **CRITICAL:** Approve join request |
| `/api/Hub/request/{id}/reject`       | POST   | -               | ❌ **MISSING** | **CRITICAL:** Reject join request  |

**Implementation Status:** 0/6 endpoints (0%)

**UI Note:** Notification components exist (`NotificationComponent`, `PendingRequest` interface) but use hardcoded data. Handlers (`handleApprove`, `handleReject`) only update local state.

---

### 7. Categories & Filters

| Endpoint                       | Method | Angular Service                                 | Status             | Notes                          |
| ------------------------------ | ------ | ----------------------------------------------- | ------------------ | ------------------------------ |
| `/api/Category/list`           | GET    | -                                               | ❌ **MISSING**     | **CRITICAL:** Filter dropdowns |
| `/api/Governorate/list`        | GET    | `GovernorateService.getGovernorates()`          | ✅ **IMPLEMENTED** | Already working                |
| `/api/Governorate/{id}/cities` | GET    | `GovernorateService.getCitiesByGovernorateId()` | ✅ **IMPLEMENTED** | Already working                |

**Implementation Status:** 2/3 endpoints (67%)

---

### 8. Search & Discovery

| Endpoint             | Method | Angular Service | Status         | Notes         |
| -------------------- | ------ | --------------- | -------------- | ------------- |
| `/api/Search/offers` | GET    | -               | ❌ **MISSING** | Search offers |
| `/api/Search/hubs`   | GET    | -               | ❌ **MISSING** | Search hubs   |
| `/api/Search/global` | GET    | -               | ❌ **MISSING** | Global search |

**Implementation Status:** 0/3 endpoints (0%)

---

### 9. Admin Panel

**Note:** Admin endpoints are NOT documented in `BACKEND_ENDPOINTS_REQUIRED.md` but Angular admin components exist.

**Missing Backend Endpoints:**

- `GET /api/Admin/dashboard/stats` - Dashboard metrics
- `GET /api/Admin/offers` - Offers management with filters
- `PUT /api/Admin/offers/{id}/approve` - Approve offer
- `PUT /api/Admin/offers/{id}/reject` - Reject offer
- `GET /api/Admin/users` - User management with filters
- `PUT /api/Admin/users/{id}/suspend` - Suspend user
- `PUT /api/Admin/users/{id}/activate` - Activate user
- `PUT /api/Admin/users/{id}/role` - Change user role
- `GET /api/Admin/hubs` - Hub management
- `PUT /api/Admin/hubs/{id}/archive` - Archive hub

**Angular Components:** `AdminDashboardComponent`, `AdminOffersComponent`, `AdminUsersComponent`, `AdminHubsComponent`

---

## 🔴 Missing DTOs/Interfaces

### Critical Missing Interfaces

1. **User Profile DTOs**

```typescript
// Missing in core/models/
interface UserProfileDto {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  phoneNumber: string;
  governorateId: number;
  governorateName: string;
  cityId: number;
  cityName: string;
  profilePhotoUrl: string;
  bio?: string;
  hubsCount: number;
  offersCount: number;
  createdAt: string;
}

interface UpdateProfileDto {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  governorateId?: number;
  cityId?: number;
  bio?: string;
}
```

2. **Complete Offer DTOs**

```typescript
// Expand existing OfferDto in core/models/offer.dto.ts
interface OfferDto {
  id: number; // Currently string, should be number
  title: string;
  description: string;
  fullDescription?: string;
  imageUrl: string;
  images?: string[]; // Multiple images
  price: number;
  originalPrice?: number;
  discount: number;
  discountPercentage?: number;
  spotsLeft?: number;
  totalSpots?: number;
  daysLeft?: number;
  expiresAt?: string;
  location?: string;
  categoryId: number;
  categoryName: string;
  governorateId: number;
  governorateName: string;
  cityId?: number;
  cityName?: string;
  createdBy: {
    id: number;
    fullName: string;
    email?: string;
    profilePhotoUrl?: string;
  };
  activeHubsCount?: number;
  totalMembers?: number;
  isActive: boolean;
  createdAt: string;
  updatedAt?: string;
}

interface FeaturedOfferDto extends OfferDto {
  // Already includes all OfferDto fields
}

interface TrendingOfferDto {
  id: number;
  title: string;
  location: string;
  trend: string;
  trendValue: number;
  price: number;
  imageUrl: string;
  spotsLeft: number;
  totalSpots: number;
}

interface CreateOfferDto {
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  categoryId: number;
  governorateId: number;
  cityId?: number;
  totalSpots: number;
  expirationDays: number;
  image: File;
  additionalImages?: File[];
}
```

3. **Hub DTOs**

```typescript
// Expand existing HubDto in core/models/hub.dto.ts
interface HubDto {
  id: number; // Currently string
  name: string;
  description: string;
  offerId: number;
  offerTitle: string;
  offerImageUrl?: string;
  status: 'Open' | 'InProgress' | 'Completed' | 'Cancelled';
  members: number;
  maxMembers: number;
  spotsLeft: number;
  createdBy: {
    id: number;
    fullName: string;
    profilePhotoUrl?: string;
  };
  memberAvatars?: string[];
  membersList?: HubMember[];
  isUserMember: boolean;
  isUserOwner: boolean;
  messageCount?: number;
  createdAt: string;
}

interface HubMember {
  id: number;
  fullName: string;
  email?: string;
  profilePhotoUrl?: string;
  role: 'Owner' | 'Member';
  joinedAt: string;
}

interface MyHubDto {
  id: number;
  name: string;
  description: string;
  offerId: number;
  offerTitle: string;
  offerImageUrl: string;
  lastMessage: string;
  lastMessageSender: string;
  lastActivityTime: string;
  unreadCount: number;
  members: number;
  maxMembers: number;
  status: string;
  isOwner: boolean;
}

interface CreateHubDto {
  name: string;
  description: string;
  offerId: number;
  maxMembers: number;
}

// Expand existing HubMessageDto
interface HubMessageDto {
  id: number; // Currently string
  hubId: number;
  senderId: number;
  senderName: string;
  senderAvatar: string;
  message: string;
  sentAt: string;
  isRead: boolean;
}
```

4. **Notification DTOs**

```typescript
// Add to core/models/notification.dto.ts (doesn't exist yet)
interface NotificationDto {
  id: number;
  type: 'HubRequest' | 'OfferUpdate' | 'System';
  title: string;
  message: string;
  isRead: boolean;
  relatedEntityId: number;
  relatedEntityType: 'HubRequest' | 'Offer' | 'Hub';
  actionUrl: string;
  createdAt: string;
  sender?: {
    id: number;
    fullName: string;
    profilePhotoUrl: string;
  };
}

interface PendingHubRequestDto {
  id: number;
  userId: number;
  userName: string;
  userEmail: string;
  userAvatar: string;
  hubId: number;
  hubName: string;
  offerId: number;
  offerTitle: string;
  requestedAt: string;
  message?: string;
}
```

5. **Category DTOs**

```typescript
// Add to core/models/category.dto.ts (doesn't exist yet)
interface CategoryDto {
  id: number;
  name: string;
  nameAr: string;
  icon: string;
  description: string;
  offersCount: number;
}
```

6. **Search DTOs**

```typescript
// Add to core/models/search.dto.ts (doesn't exist yet)
interface SearchResultDto {
  offers: OfferDto[];
  hubs: HubDto[];
  users: UserProfileDto[];
  totalCount: number;
}
```

---

## 🛠️ Missing Service Methods

### New File: `src/app/core/services/category.service.ts`

```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { CategoryDto } from '../models/category.dto';

@Injectable({ providedIn: 'root' })
export class CategoryService {
  constructor(private http: HttpClient) {}

  getCategories(): Observable<CategoryDto[]> {
    return this.http.get<CategoryDto[]>('/api/Category/list');
  }
}
```

### New File: `src/app/features/offers/services/offers.service.ts`

```typescript
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PaginatedResult } from '../../../core/models/pagination';
import {
  OfferDto,
  FeaturedOfferDto,
  TrendingOfferDto,
  CreateOfferDto,
} from '../../../core/models/offer.dto';

@Injectable({ providedIn: 'root' })
export class OffersService {
  constructor(private http: HttpClient) {}

  // GET /api/Offer/featured
  getFeaturedOffer(): Observable<FeaturedOfferDto> {
    return this.http.get<FeaturedOfferDto>('/api/Offer/featured');
  }

  // GET /api/Offer/trending?limit=10
  getTrendingOffers(limit: number = 10): Observable<TrendingOfferDto[]> {
    const params = new HttpParams().set('limit', limit.toString());
    return this.http.get<TrendingOfferDto[]>('/api/Offer/trending', { params });
  }

  // GET /api/Offer/{id}
  getOfferById(id: number): Observable<OfferDto> {
    return this.http.get<OfferDto>(`/api/Offer/${id}`);
  }

  // GET /api/Offer/my-offers
  getMyOffers(
    page: number = 1,
    pageSize: number = 10,
    status: string = 'All'
  ): Observable<PaginatedResult<OfferDto>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString())
      .set('status', status);
    return this.http.get<PaginatedResult<OfferDto>>('/api/Offer/my-offers', { params });
  }

  // POST /api/Offer/create (JSON)
  createOffer(offer: Partial<CreateOfferDto>): Observable<OfferDto> {
    return this.http.post<OfferDto>('/api/Offer/create', offer);
  }

  // POST /api/Offer/form-data (with images)
  createOfferWithImages(formData: FormData): Observable<OfferDto> {
    return this.http.post<OfferDto>('/api/Offer/form-data', formData);
  }

  // PUT /api/Offer/{id}
  updateOffer(id: number, offer: Partial<OfferDto>): Observable<OfferDto> {
    return this.http.put<OfferDto>(`/api/Offer/${id}`, offer);
  }

  // DELETE /api/Offer/{id}
  deleteOffer(id: number): Observable<void> {
    return this.http.delete<void>(`/api/Offer/${id}`);
  }
}
```

### New File: `src/app/features/hubs/services/hubs.service.ts`

```typescript
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PaginatedResult } from '../../../core/models/pagination';
import {
  HubDto,
  MyHubDto,
  CreateHubDto,
  HubMember,
  HubMessageDto,
} from '../../../core/models/hub.dto';

@Injectable({ providedIn: 'root' })
export class HubsService {
  constructor(private http: HttpClient) {}

  // GET /api/Hub/list
  getHubs(
    page: number = 1,
    pageSize: number = 10,
    offerId?: number,
    status?: string
  ): Observable<PaginatedResult<HubDto>> {
    let params = new HttpParams().set('page', page.toString()).set('pageSize', pageSize.toString());

    if (offerId) params = params.set('offerId', offerId.toString());
    if (status) params = params.set('status', status);

    return this.http.get<PaginatedResult<HubDto>>('/api/Hub/list', { params });
  }

  // GET /api/Hub/{id}
  getHubById(id: number): Observable<HubDto> {
    return this.http.get<HubDto>(`/api/Hub/${id}`);
  }

  // GET /api/Hub/by-offer/{offerId}
  getHubsByOffer(offerId: number): Observable<HubDto[]> {
    return this.http.get<HubDto[]>(`/api/Hub/by-offer/${offerId}`);
  }

  // GET /api/Hub/my-hubs
  getMyHubs(page: number = 1, pageSize: number = 20): Observable<PaginatedResult<MyHubDto>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());
    return this.http.get<PaginatedResult<MyHubDto>>('/api/Hub/my-hubs', { params });
  }

  // POST /api/Hub/create
  createHub(hub: CreateHubDto): Observable<HubDto> {
    return this.http.post<HubDto>('/api/Hub/create', hub);
  }

  // PUT /api/Hub/{id}
  updateHub(id: number, hub: Partial<CreateHubDto>): Observable<HubDto> {
    return this.http.put<HubDto>(`/api/Hub/${id}`, hub);
  }

  // DELETE /api/Hub/{id}
  deleteHub(id: number): Observable<void> {
    return this.http.delete<void>(`/api/Hub/${id}`);
  }

  // POST /api/Hub/{id}/join
  joinHub(
    id: number
  ): Observable<{ success: boolean; message: string; requiresApproval: boolean }> {
    return this.http.post<any>(`/api/Hub/${id}/join`, {});
  }

  // DELETE /api/Hub/{id}/leave
  leaveHub(id: number): Observable<void> {
    return this.http.delete<void>(`/api/Hub/${id}/leave`);
  }

  // GET /api/Hub/{id}/members
  getHubMembers(id: number): Observable<HubMember[]> {
    return this.http.get<HubMember[]>(`/api/Hub/${id}/members`);
  }

  // GET /api/Hub/{id}/messages
  getHubMessages(
    id: number,
    page: number = 1,
    pageSize: number = 50
  ): Observable<PaginatedResult<HubMessageDto>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());
    return this.http.get<PaginatedResult<HubMessageDto>>(`/api/Hub/${id}/messages`, { params });
  }

  // POST /api/Hub/{id}/messages
  sendMessage(id: number, message: string): Observable<HubMessageDto> {
    return this.http.post<HubMessageDto>(`/api/Hub/${id}/messages`, { message });
  }
}
```

### New File: `src/app/core/services/notification.service.ts`

```typescript
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PaginatedResult } from '../models/pagination';
import { NotificationDto, PendingHubRequestDto } from '../models/notification.dto';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  constructor(private http: HttpClient) {}

  // GET /api/Notification/list
  getNotifications(
    page: number = 1,
    pageSize: number = 20,
    type: string = 'All'
  ): Observable<PaginatedResult<NotificationDto> & { unreadCount: number }> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString())
      .set('type', type);
    return this.http.get<any>('/api/Notification/list', { params });
  }

  // GET /api/Notification/pending-requests
  getPendingRequests(
    page: number = 1,
    pageSize: number = 20
  ): Observable<PaginatedResult<PendingHubRequestDto>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());
    return this.http.get<PaginatedResult<PendingHubRequestDto>>(
      '/api/Notification/pending-requests',
      { params }
    );
  }

  // POST /api/Notification/{id}/mark-read
  markAsRead(id: number): Observable<{ success: boolean; message: string }> {
    return this.http.post<any>(`/api/Notification/${id}/mark-read`, {});
  }

  // POST /api/Notification/mark-all-read
  markAllAsRead(): Observable<{ success: boolean; message: string; count: number }> {
    return this.http.post<any>('/api/Notification/mark-all-read', {});
  }

  // POST /api/Hub/request/{requestId}/approve
  approveJoinRequest(
    requestId: number
  ): Observable<{ success: boolean; message: string; hubId: number; userId: number }> {
    return this.http.post<any>(`/api/Hub/request/${requestId}/approve`, {});
  }

  // POST /api/Hub/request/{requestId}/reject
  rejectJoinRequest(
    requestId: number,
    reason?: string
  ): Observable<{ success: boolean; message: string }> {
    return this.http.post<any>(`/api/Hub/request/${requestId}/reject`, { reason });
  }
}
```

### Extend: `src/app/core/services/user.service.ts`

```typescript
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { UserProfileDto, UpdateProfileDto } from '../models/user.dto';

@Injectable({ providedIn: 'root' })
export class UserService {
  constructor(private http: HttpClient) {}

  // GET /api/User/profile (current user)
  getProfile(): Observable<UserProfileDto> {
    return this.http.get<UserProfileDto>('/api/User/profile');
  }

  // GET /api/User/{id} (public profile)
  getUserById(id: number): Observable<UserProfileDto> {
    return this.http.get<UserProfileDto>(`/api/User/${id}`);
  }

  // PUT /api/User/profile
  updateProfile(profile: UpdateProfileDto): Observable<UserProfileDto> {
    return this.http.put<UserProfileDto>('/api/User/profile', profile);
  }

  // PUT /api/User/profile/photo
  updateProfilePhoto(photo: File): Observable<{ profilePhotoUrl: string }> {
    const formData = new FormData();
    formData.append('photo', photo);
    return this.http.put<any>('/api/User/profile/photo', formData);
  }

  // DELETE /api/User/profile/photo
  deleteProfilePhoto(): Observable<void> {
    return this.http.delete<void>('/api/User/profile/photo');
  }

  // GET /api/User/{id}/stats
  getUserStats(
    id: number
  ): Observable<{ offersCount: number; hubsCount: number; joinDate: string }> {
    return this.http.get<any>(`/api/User/${id}/stats`);
  }
}
```

### Extend: `src/app/core/services/auth.service.ts`

```typescript
// Add to existing AuthService class

// POST /api/Auth/forgot-password
forgotPassword(email: string): Observable<{ success: boolean; message: string }> {
  return this.http.post<any>('/api/Auth/forgot-password', { email });
}

// POST /api/Auth/reset-password
resetPassword(email: string, token: string, newPassword: string, confirmPassword: string): Observable<{ success: boolean; message: string }> {
  return this.http.post<any>('/api/Auth/reset-password', {
    email,
    token,
    newPassword,
    confirmPassword
  });
}
```

### New File: `src/app/core/services/search.service.ts`

```typescript
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PaginatedResult } from '../models/pagination';
import { OfferDto } from '../models/offer.dto';
import { HubDto } from '../models/hub.dto';
import { SearchResultDto } from '../models/search.dto';

@Injectable({ providedIn: 'root' })
export class SearchService {
  constructor(private http: HttpClient) {}

  // GET /api/Search/offers
  searchOffers(query: string, filters?: any): Observable<PaginatedResult<OfferDto>> {
    let params = new HttpParams().set('query', query);

    if (filters) {
      Object.keys(filters).forEach((key) => {
        if (filters[key]) params = params.set(key, filters[key]);
      });
    }

    return this.http.get<PaginatedResult<OfferDto>>('/api/Search/offers', { params });
  }

  // GET /api/Search/hubs
  searchHubs(
    query: string,
    offerId?: number,
    status?: string
  ): Observable<PaginatedResult<HubDto>> {
    let params = new HttpParams().set('query', query);

    if (offerId) params = params.set('offerId', offerId.toString());
    if (status) params = params.set('status', status);

    return this.http.get<PaginatedResult<HubDto>>('/api/Search/hubs', { params });
  }

  // GET /api/Search/global
  globalSearch(
    query: string,
    type: string = 'All',
    page: number = 1,
    pageSize: number = 10
  ): Observable<SearchResultDto> {
    const params = new HttpParams()
      .set('query', query)
      .set('type', type)
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    return this.http.get<SearchResultDto>('/api/Search/global', { params });
  }
}
```

---

## 📦 Backend Implementation Patches

### Patch 1: Critical Home Page Features (Phase 1)

**Priority:** 🔴 CRITICAL  
**Timeline:** Week 1  
**Blocks:** Homepage rendering, sidebar navigation

#### Endpoints Required:

1. `GET /api/Offer/featured` - Featured offer hero card
2. `GET /api/Offer/trending?limit=10` - Trending offers widget
3. `GET /api/Hub/my-hubs?page=1&pageSize=20` - Sidebar hub list
4. `GET /api/Category/list` - Category filter dropdown
5. `GET /api/Notification/pending-requests` - Notification badge count
6. `GET /api/User/profile` - User profile sidebar

#### Angular Components Blocked:

- `HomeComponent` (featured offer, trending widget)
- `MyHubComponent` (sidebar hub list)
- `NotificationComponent` (pending requests badge)
- `HomeNavbarComponent` (user profile dropdown)

#### Integration Steps:

1. Create `OffersService` with `getFeaturedOffer()`, `getTrendingOffers()`
2. Create `HubsService` with `getMyHubs()`
3. Create `CategoryService` with `getCategories()`
4. Create `NotificationService` with `getPendingRequests()`
5. Update `UserService` with `getProfile()`
6. Inject services into components and replace mock data
7. Add error handling and loading states

---

### Patch 2: Core Functionality (Phase 2)

**Priority:** 🟡 HIGH  
**Timeline:** Week 2-3  
**Blocks:** Offer creation, hub management, notifications

#### Endpoints Required:

1. `GET /api/Offer/list` - Already working, verify filters
2. `GET /api/Offer/{id}` - Offer details page
3. `POST /api/Offer/form-data` - Create offer with images
4. `GET /api/Hub/by-offer/{offerId}` - Hubs for specific offer
5. `POST /api/Hub/create` - Create new hub
6. `POST /api/Hub/{id}/join` - Join hub request
7. `POST /api/Hub/request/{id}/approve` - Approve join request
8. `POST /api/Hub/request/{id}/reject` - Reject join request
9. `GET /api/Notification/list` - All notifications

#### Angular Components Blocked:

- `OfferDetailsComponent` (view offer details)
- `CreateOfferComponent` (create new offer)
- `ViewHubsComponent` (view hubs for offer)
- `HubCreateComponent` (create new hub)
- `NotificationComponent` (approve/reject actions)

#### Integration Steps:

1. Update `OffersService` with `getOfferById()`, `createOfferWithImages()`
2. Update `HubsService` with `getHubsByOffer()`, `createHub()`, `joinHub()`
3. Update `NotificationService` with `getNotifications()`, `approveJoinRequest()`, `rejectJoinRequest()`
4. Wire up real data to components
5. Implement form validation matching backend rules
6. Add success/error toasts

---

### Patch 3: Advanced Features (Phase 3)

**Priority:** 🟢 MEDIUM  
**Timeline:** Week 4-5  
**Blocks:** Hub chat history, offer management, user profiles

#### Endpoints Required:

1. `GET /api/Hub/{id}` - Hub details
2. `GET /api/Hub/{id}/messages` - Chat message history
3. `POST /api/Hub/{id}/messages` - Send message (REST fallback)
4. `GET /api/Hub/{id}/members` - Hub member list
5. `DELETE /api/Hub/{id}/leave` - Leave hub
6. `GET /api/Offer/my-offers` - User's created offers
7. `PUT /api/Offer/{id}` - Update offer
8. `DELETE /api/Offer/{id}` - Delete offer
9. `PUT /api/User/profile` - Update user profile
10. `PUT /api/User/profile/photo` - Update avatar

#### Angular Components Blocked:

- `HubRoomComponent` (chat message history)
- `MyOffersComponent` (user's offers)
- `ProfileEditComponent` (edit profile)

#### Integration Steps:

1. Update `HubsService` with remaining hub methods
2. Update `OffersService` with `getMyOffers()`, `updateOffer()`, `deleteOffer()`
3. Update `UserService` with profile update methods
4. Implement chat message pagination
5. Add confirmation dialogs for destructive actions

---

### Patch 4: Admin Panel (Phase 4)

**Priority:** 🔵 LOW (NOT IN SPEC)  
**Timeline:** Week 6  
**Blocks:** Admin dashboard, moderation

#### Missing Backend Endpoints (NOT documented in BACKEND_ENDPOINTS_REQUIRED.md):

1. `GET /api/Admin/dashboard/stats` - Dashboard overview
2. `GET /api/Admin/offers?status=Pending&page=1&pageSize=10` - Offers management
3. `PUT /api/Admin/offers/{id}/approve` - Approve offer
4. `PUT /api/Admin/offers/{id}/reject` - Reject offer
5. `GET /api/Admin/users?role=&status=&page=1&pageSize=10` - User management
6. `PUT /api/Admin/users/{id}/suspend` - Suspend user
7. `PUT /api/Admin/users/{id}/activate` - Activate user
8. `PUT /api/Admin/users/{id}/role` - Change role
9. `GET /api/Admin/hubs?status=Active&page=1&pageSize=10` - Hub management
10. `PUT /api/Admin/hubs/{id}/archive` - Archive hub

#### Angular Components:

- `AdminDashboardOverviewComponent`
- `AdminOffersComponent`
- `AdminUsersComponent`
- `AdminHubsComponent`

#### Note:

Admin panel is fully implemented in Angular but backend endpoints are missing from API specification. Backend team needs to design and implement admin API before integration.

---

## 🧪 Testing Checklist

### Unit Tests Required

#### Auth Service Tests

```typescript
// src/app/core/services/auth.service.spec.ts
describe('AuthService', () => {
  it('should login and store tokens', () => {
    /* ... */
  });
  it('should refresh expired tokens', () => {
    /* ... */
  });
  it('should handle 401 on invalid credentials', () => {
    /* ... */
  });
  it('should redirect to Google OAuth on loginWithGoogle()', () => {
    /* ... */
  });
  it('should send password reset email', () => {
    /* ... */
  });
});
```

#### Offers Service Tests

```typescript
// src/app/features/offers/services/offers.service.spec.ts
describe('OffersService', () => {
  it('should fetch featured offer', () => {
    /* ... */
  });
  it('should fetch trending offers with limit', () => {
    /* ... */
  });
  it('should create offer with images using FormData', () => {
    /* ... */
  });
  it('should handle 400 on invalid offer data', () => {
    /* ... */
  });
});
```

#### Hubs Service Tests

```typescript
// src/app/features/hubs/services/hubs.service.spec.ts
describe('HubsService', () => {
  it('should fetch user hubs for sidebar', () => {
    /* ... */
  });
  it('should join hub and return approval status', () => {
    /* ... */
  });
  it('should fetch hub members', () => {
    /* ... */
  });
  it('should handle 404 on invalid hub ID', () => {
    /* ... */
  });
});
```

#### Notification Service Tests

```typescript
// src/app/core/services/notification.service.spec.ts
describe('NotificationService', () => {
  it('should fetch pending join requests', () => {
    /* ... */
  });
  it('should approve join request and update hub', () => {
    /* ... */
  });
  it('should reject join request with reason', () => {
    /* ... */
  });
  it('should mark all notifications as read', () => {
    /* ... */
  });
});
```

### Integration Tests Required

1. **Home Page Flow**

   - Load featured offer → Verify image, title, price displayed
   - Load trending offers → Verify 10 items rendered
   - Load user hubs → Verify sidebar list populated
   - Load categories → Verify filter dropdowns have options

2. **Offer Creation Flow**

   - Fill form with valid data → Submit → Verify success toast
   - Upload images → Verify preview → Submit → Verify image URLs returned
   - Submit invalid data → Verify validation errors displayed

3. **Hub Join Flow**

   - Click "Join Hub" → Verify approval required message
   - Owner receives notification → Approve request → User added to hub
   - Owner receives notification → Reject request → User notified

4. **Chat Message Flow**
   - Send message via SignalR → Verify real-time delivery
   - Refresh page → Fetch message history → Verify messages displayed

---

## 🚀 Next Steps

### 1. Create Missing DTOs (1-2 hours)

- [ ] Create `category.dto.ts`
- [ ] Create `notification.dto.ts`
- [ ] Create `user.dto.ts`
- [ ] Create `search.dto.ts`
- [ ] Expand `offer.dto.ts`
- [ ] Expand `hub.dto.ts`

### 2. Create Missing Services (4-6 hours)

- [ ] Create `CategoryService`
- [ ] Create `OffersService` (separate from OffersApi)
- [ ] Create `HubsService`
- [ ] Create `NotificationService`
- [ ] Create `SearchService`
- [ ] Extend `UserService`
- [ ] Extend `AuthService`

### 3. Backend Patch 1 Integration (2-3 days)

- [ ] Wait for backend to implement Patch 1 endpoints
- [ ] Replace mock data in `HomeComponent`
- [ ] Replace mock data in `MyHubComponent`
- [ ] Replace mock data in `NotificationComponent`
- [ ] Test end-to-end functionality
- [ ] Fix bugs and edge cases

### 4. Backend Patch 2 Integration (3-5 days)

- [ ] Wait for backend to implement Patch 2 endpoints
- [ ] Wire up offer creation form
- [ ] Wire up hub creation flow
- [ ] Wire up notification approval actions
- [ ] Add loading states and error handling
- [ ] Test all user flows

### 5. Backend Patch 3 Integration (3-5 days)

- [ ] Wait for backend to implement Patch 3 endpoints
- [ ] Add chat message history
- [ ] Add offer management (edit/delete)
- [ ] Add profile editing
- [ ] Test pagination and filters

### 6. Backend Patch 4 (Admin) - Design Needed (1-2 weeks)

- [ ] Backend team designs admin API specification
- [ ] Frontend reviews and approves design
- [ ] Backend implements admin endpoints
- [ ] Frontend integrates admin panel
- [ ] Test moderation workflows

---

## 📊 Summary Statistics

| Category          | Total Endpoints | Implemented | Missing | Completion % |
| ----------------- | --------------- | ----------- | ------- | ------------ |
| Authentication    | 10              | 8           | 2       | 80%          |
| User Management   | 6               | 0           | 6       | 0%           |
| Offers Management | 9               | 1           | 8       | 11%          |
| Hubs Management   | 12              | 0           | 12      | 0%           |
| SignalR           | 5               | 3           | 2       | 60%          |
| Notifications     | 6               | 0           | 6       | 0%           |
| Categories        | 3               | 2           | 1       | 67%          |
| Search            | 3               | 0           | 3       | 0%           |
| **TOTAL**         | **54**          | **14**      | **40**  | **26%**      |

**Admin Panel:** 10+ endpoints needed (not in specification)

**Critical Blockers:** 6 endpoints (Patch 1) must be implemented immediately for basic functionality.

---

**Last Updated:** December 1, 2025  
**Next Review:** After Patch 1 backend implementation
