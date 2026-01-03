# DealHub Frontend - Issues & Implementation Plan

**Date:** December 4, 2025  
**Status:** Fixes Applied - Testing Required  
**Reference:** Backend API Documentation from `COMPLETE_API_ROUTES_AND_FLOWS.md`

---

## 📋 Table of Contents

1. [Critical Issues Summary](#critical-issues-summary)
2. [API Endpoint Mapping](#api-endpoint-mapping)
3. [Issue Details & Fixes](#issue-details--fixes)
4. [Implementation Priority](#implementation-priority)
5. [Checklist](#checklist)

---

## 🚨 Critical Issues Summary

| #   | Issue                                     | Severity    | Status    |
| --- | ----------------------------------------- | ----------- | --------- |
| 1   | Hub Create - No offers in dropdown        | 🔴 Critical | ✅ Fixed  |
| 2   | Cannot open Hub/Chat room                 | 🔴 Critical | To Verify |
| 3   | Home page - Offers not loading properly   | 🔴 Critical | To Verify |
| 4   | Notifications endpoints mismatch          | 🟡 Medium   | ✅ Fixed  |
| 5   | Hub navigation uses ID instead of hubCode | 🔴 Critical | To Verify |
| 6   | API case sensitivity issues               | 🔴 Critical | ✅ Fixed  |
| 7   | Missing trending offers endpoint usage    | 🟡 Medium   | To Fix    |
| 8   | SignalR hub URL case sensitivity          | 🟡 Medium   | To Verify |

---

## 🔗 API Endpoint Mapping

### Backend Base URL

```
https://localhost:7068/api
SignalR Hub: https://localhost:7068/hubs/dealhub
```

### Correct Endpoints (from backend docs)

| Feature           | Correct Endpoint       | Frontend Using |
| ----------------- | ---------------------- | -------------- |
| **Auth**          | `/api/auth/*`          | ✅ Fixed       |
| **Offers**        | `/api/offers/*`        | ✅ Fixed       |
| **Hubs**          | `/api/hubs/*`          | ✅ Fixed       |
| **Notifications** | `/api/notifications/*` | ✅ Fixed       |
| **Feed**          | `/api/feed/*`          | ✅ Correct     |
| **Governorates**  | `/api/governorates/*`  | ✅ Fixed       |
| **Categories**    | `/api/categories/list` | ✅ Fixed       |
| **Users**         | `/api/users/*`         | ✅ Correct     |
| **Admin**         | `/api/admin/*`         | ✅ Fixed       |

---

## 🔍 Issue Details & Fixes

### Issue #1: Hub Create - No Offers in Dropdown

**File:** `src/app/features/hubs/hub-create/hub-create.component.ts`

**Problem:**
The component calls `getMyOffers()` which fetches only the user's OWN created offers. If the user hasn't created any offers, the dropdown is empty.

**Current Code:**

```typescript
private loadUserOffers() {
  this.offersService.getMyOffers({ status: 'Active', pageSize: 100 }).subscribe({...});
}
```

**Solution:**
For creating a hub, users should be able to select from ALL active offers, not just their own. Use `getOffers()` or `getFeed()` instead.

**Fix Required:**

```typescript
// Option 1: Use OffersService.getOffers() for all public offers
private loadOffers() {
  this.offersService.getOffers({ status: 'Active', pageSize: 100 }).subscribe({...});
}

// Option 2: Use FeedService.getFeed()
private loadOffers() {
  this.feedService.getFeed({ pageSize: 100 }).subscribe({...});
}
```

---

### Issue #2: Cannot Open Hub/Chat Room

**Files:**

- `src/app/features/hubs/hub-chat/hub-chat.component.ts`
- `src/app/core/services/hub.service.ts`

**Problem:**

1. Hub details endpoint uses `hubCode` (string like "HUB8X7K2"), not numeric ID
2. Navigation might be passing numeric ID from my-hubs response
3. Backend returns 500 when numeric ID is passed instead of hubCode

**Current Flow:**

```
User clicks hub → Navigate to /hubs/:hubCode → getHubByCode(hubCode) → API /api/hubs/{hubCode}
```

**Backend Expects:**

- `GET /api/hubs/{hubCode}` where hubCode is like "HUB8X7K2"
- NOT numeric ID

**Fix Required:**

1. Ensure `MyHubDto` from backend includes `hubCode` field
2. Update navigation to always use `hubCode`:

```typescript
// my-hubs-page.component.html
<a [routerLink]="['/hubs', hub.hubCode]">  <!-- NOT hub.id -->
```

3. Verify hub-chat component extracts hubCode correctly from route

---

### Issue #3: Home Page - Offers Not Loading

**File:** `src/app/components/home/component.ts`

**Problem:**
The home page uses `FeedService.getFeed()` which should work, but may have issues with:

1. Empty response handling
2. Pagination not working
3. API returning different structure than expected

**API Response Format (from docs):**

```json
{
  "items": [...],      // ← Frontend expects this
  "pageNumber": 1,
  "pageSize": 20,
  "totalCount": 100,
  "totalPages": 5,
  "hasNextPage": true,
  "hasPreviousPage": false
}
```

**Verify:**

- Check browser console for API errors
- Verify `result.items` exists in response
- Check if `getFeed()` is using correct query params

---

### Issue #4: Notifications Endpoints

**File:** `src/app/core/services/notification.service.ts`

**Backend Endpoints (from docs):**
| # | Method | Route | Description |
|---|--------|-------|-------------|
| 1 | GET | `/api/notifications` | Get notifications (with ?unreadOnly, ?page, ?pageSize) |
| 2 | GET | `/api/notifications/unread-count` | Get unread count |
| 3 | POST | `/api/notifications/{id}/read` | Mark as read |
| 4 | POST | `/api/notifications/read-all` | Mark all as read |
| 5 | DELETE | `/api/notifications/{id}` | Delete notification |

**Missing in Frontend:**

```typescript
// Add to NotificationService:

/**
 * GET /api/notifications/unread-count
 * Get count of unread notifications
 */
getUnreadCount(): Observable<{ count: number }> {
  return this.http.get<{ count: number }>(`${environment.apiUrl}/notifications/unread-count`);
}
```

**NOTE:** There is NO `/api/notifications/pending-requests` endpoint. Pending hub requests are fetched via:

- `GET /api/hubs/{hubCode}/participants/pending` (per-hub)

---

### Issue #5: Hub Navigation - ID vs hubCode

**Files:**

- `src/app/features/hubs/my-hubs-page/my-hubs-page.component.html`
- `src/app/core/models/hub.models.ts`

**Problem:**
My Hubs page may be passing numeric `id` instead of `hubCode` for navigation.

**Current Template:**

```html
<a [routerLink]="['/hubs', hub.hubCode || hub.id]"></a>
```

**Backend MyHubDto Response (expected):**

```json
{
  "id": 5,
  "hubCode": "HUB8X7K2",  // ← This is what we need
  "name": "iPhone Group Buy",
  ...
}
```

**Fix Required:**

1. Ensure `MyHubDto` interface has `hubCode: string`
2. Backend MUST return `hubCode` in my-hubs response
3. Always use `hubCode` for navigation, never `id`

---

### Issue #6: API Case Sensitivity ✅ FIXED

All API endpoints have been updated to use lowercase:

- `/api/auth/*` ✅
- `/api/offers/*` ✅
- `/api/hubs/*` ✅
- `/api/notifications/*` ✅
- `/api/governorates/*` ✅
- `/api/categories/*` ✅
- `/api/admin/*` ✅

---

### Issue #7: Trending Offers

**File:** `src/app/components/home/component.ts`

**Problem:**
Trending offers use `OffersApi.getTrending()` which calls non-existent endpoint.

**Backend Correct Endpoint:**

```
GET /api/feed/trending  (returns trending offers)
```

OR

```
GET /api/offers/trending?limit=10  (if available)
```

**Fix:**
Use FeedService or verify the correct trending endpoint.

---

### Issue #8: SignalR Hub URL

**File:** `src/environments/environment.ts`

**Backend SignalR Hub:**

```
wss://localhost:7068/hubs/dealhub
```

**Verify:**

```typescript
// environment.ts
export const environment = {
  apiUrl: 'https://localhost:7068/api',
  signalRHubUrl: 'https://localhost:7068/hubs/dealhub', // lowercase!
};
```

---

## 📊 Implementation Priority

### Phase 1: Critical ✅ COMPLETED

1. ✅ Fix Hub Create - Now loads ALL offers from FeedService
2. ✅ Fix API endpoints - All lowercase
3. ✅ Add getUnreadCount() to NotificationService
4. ✅ MyHubDto already has hubCode field

### Phase 2: Verification Required (Test Now)

5. ⬜ Test Hub Create page - Offers should appear in dropdown
6. ⬜ Test Hub Navigation - Click hub from My Hubs
7. ⬜ Test Hub Chat - Messages should load
8. ⬜ Test Home page - Offers should load and paginate

### Phase 3: Backend Verification

9. ⬜ Verify GET /api/hubs/{hubCode} works with string code
10. ⬜ Verify GET /api/hubs/my-hubs returns hubCode field
11. ⬜ Verify GET /api/feed returns offers
12. ⬜ Verify GET /api/notifications/unread-count works

---

## ✅ Checklist

### Hub Create Page

- [ ] Offers dropdown shows ALL active offers
- [ ] Can select an offer
- [ ] Form validation works
- [ ] Create hub API call succeeds
- [ ] Redirects to hub chat after creation

### Hub Chat/Room

- [ ] Can navigate to hub from My Hubs
- [ ] Hub details load correctly
- [ ] Messages load correctly
- [ ] Can send message
- [ ] SignalR real-time updates work

### Home Page

- [ ] Offers list loads
- [ ] Pagination works (Load More)
- [ ] Category filter works
- [ ] Governorate filter works
- [ ] Sort works

### Notifications

- [ ] Notifications list loads
- [ ] Unread count shows in navbar
- [ ] Mark as read works
- [ ] Mark all as read works

### My Hubs

- [ ] My hubs list loads
- [ ] Can click to open hub
- [ ] Hub status shows correctly
- [ ] Unread message count shows

---

## 🔧 Quick Fixes to Apply

### Fix 1: Hub Create - Use All Offers

```typescript
// hub-create.component.ts
import { FeedService } from '../../../core/services/feed.service';

private feedService = inject(FeedService);

private loadOffers() {
  this.isLoadingOffers.set(true);
  this.feedService.getFeed({ pageSize: 100 }).subscribe({
    next: (response) => {
      // Map feed offers to dropdown format
      this.offers.set(response.items.map(o => ({
        id: o.id,
        title: o.title
      })));
      this.isLoadingOffers.set(false);
    },
    error: (err: any) => {
      console.error('Failed to load offers:', err);
      this.isLoadingOffers.set(false);
    },
  });
}
```

### Fix 2: Add Unread Count to Notification Service

```typescript
// notification.service.ts
getUnreadCount(): Observable<{ count: number }> {
  return this.http.get<{ count: number }>(`${environment.apiUrl}/notifications/unread-count`);
}
```

### Fix 3: Verify Hub Models

```typescript
// hub.models.ts
export interface MyHubDto {
  id: number;
  hubCode: string; // ← REQUIRED for navigation
  name: string;
  offerTitle?: string;
  // ... other fields
}
```

---

## 📝 Notes for Backend Team

If any of these endpoints are not implemented or return errors:

1. **GET /api/offers/my-offers** - Should return user's created offers
2. **GET /api/hubs/{hubCode}** - Must accept hubCode string, not numeric ID
3. **GET /api/hubs/my-hubs** - Response MUST include `hubCode` field
4. **GET /api/notifications/unread-count** - Should return `{ count: number }`
5. **GET /api/feed/trending** - Should return trending offers

---

## 🔧 Fixes Already Applied (This Session)

### 1. API Endpoints - All Lowercase

**Files Changed:**

- `src/app/core/services/auth.service.ts` - `/api/auth/*`
- `src/app/features/offers/services/offers.service.ts` - `/api/offers/*`
- `src/app/core/services/hub.service.ts` - `/api/hubs/*`
- `src/app/features/hubs/services/hubs.service.ts` - `/api/hubs/*`
- `src/app/core/services/notification.service.ts` - `/api/notifications/*`
- `src/app/core/services/governorate.service.ts` - `/api/governorates/*`
- `src/app/core/services/category.service.ts` - `/api/categories/*`
- `src/app/core/services/admin.service.ts` - `/api/admin/*`

### 2. Hub Create - Load ALL Offers

**File:** `src/app/features/hubs/hub-create/hub-create.component.ts`

- Changed from `OffersService.getMyOffers()` to `FeedService.getFeed()`
- Now loads ALL active offers, not just user's own offers

### 3. Notification Service - Added Unread Count

**File:** `src/app/core/services/notification.service.ts`

- Added `getUnreadCount()` method
- Endpoint: `GET /api/notifications/unread-count`

### 4. Create Offer Endpoint

**File:** `src/app/features/offers/services/offers.service.ts`

- Changed from `/api/offers/create` to `/api/offers/formdata`

---

## 🚀 What To Test Now

1. **Go to Create Hub page** (`/hubs/create?offerId=2`)

   - Dropdown should now show all offers

2. **Go to Home page** (`/`)

   - Offers should load in the feed
   - Load More should work

3. **Go to My Hubs** (`/hubs/my`)

   - Your hubs should appear
   - Clicking should open hub chat

4. **Check browser console** for any remaining 404/500 errors

---

## ⚠️ If Issues Persist

Check these in browser DevTools (F12 > Network tab):

1. **No offers in dropdown:**

   - Check `GET /api/feed` response
   - Should return `{ items: [...], totalCount: N }`

2. **Cannot open hub:**

   - Check `GET /api/hubs/{hubCode}`
   - Backend must accept string hubCode like "HUB8X7K2"

3. **Home offers empty:**

   - Check `GET /api/feed` response status
   - Check response body structure

4. **Backend not running:**
   - Ensure backend is running on `https://localhost:7068`
   - Check for certificate errors

**Estimated Time for Testing:** 30 minutes
