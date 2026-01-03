# DealHub Frontend - Issues Report

**Date:** December 4, 2025  
**Branch:** dev  
**Status:** Multiple API endpoint mismatches identified

---

## 🔴 CONFIRMED API ERRORS (from Console Logs)

### 1. `GET /api/Offer/trending?limit=4` → **404 Not Found**

**Frontend expects:** `/api/Offer/trending`  
**Backend docs say:** `/api/Offer/trending`  
**Fix:** Backend endpoint not implemented OR route is different

### 2. `GET /api/Offer/my-offers?status=Active` → **404 Not Found**

**Frontend expects:** `/api/Offer/my-offers`  
**Backend docs say:** `/api/Offer/my-offers`  
**Fix:** Backend endpoint not implemented

### 3. `GET /api/Offer/2` → **404 Not Found**

**Frontend expects:** `/api/Offer/{id}`  
**Backend docs say:** `/api/Offer/{id}`  
**Fix:** Backend endpoint not implemented

### 4. `POST /api/Offer/form-data` → **404 Not Found**

**Frontend uses:** `/api/Offer/form-data`  
**Backend docs say:** `/api/Offer/create`  
**Fix:** Change frontend to use `/api/Offer/create` OR implement `/form-data`

### 5. `GET /api/Hubs/5` → **500 Internal Server Error**

**Frontend uses:** `/api/Hubs/{id}` (numeric)  
**Backend expects:** `/api/Hubs/{hubCode}` (string code)  
**Fix:** Backend needs to support numeric ID OR return hubCode in my-hubs response

### 6. `GET /api/Notification/pending-requests` → **404 Not Found**

**Frontend expects:** `/api/Notification/pending-requests`  
**Fix:** Backend endpoint not implemented

---

## ✅ WORKING ENDPOINTS

| Endpoint                  | Status                    |
| ------------------------- | ------------------------- |
| `GET /api/feed`           | ✅ Works (loaded 1 offer) |
| `GET /api/Hubs/my-hubs`   | ✅ Works                  |
| `GET /api/Hubs?offerId=2` | ✅ Works (hubs loaded)    |
| `WebSocket /hubs/dealhub` | ✅ Connected              |
| `User Profile`            | ✅ Works                  |

---

## 🛠️ FRONTEND FIXES APPLIED

| Fix                                | Status   | Details                                      |
| ---------------------------------- | -------- | -------------------------------------------- |
| Create Offer endpoint              | ✅ Fixed | Changed `/form-data` → `/create`             |
| Offer details loading              | ✅ Fixed | Now uses `/api/feed/offers/{id}` which works |
| PaginatedResult `.data` → `.items` | ✅ Fixed | All components                               |
| Hub navigation fallback            | ✅ Fixed | Uses `hubCode \|\| id`                       |

---

## 🔴 BACKEND FIXES REQUIRED

### Priority 1: Missing Endpoints (404 Errors)

| Endpoint                                 | What Frontend Expects                                    |
| ---------------------------------------- | -------------------------------------------------------- |
| `GET /api/Offer/trending`                | Returns `TrendingOfferDto[]`                             |
| `GET /api/Offer/my-offers`               | Returns paginated user's offers                          |
| `GET /api/Offer/{id}`                    | Returns offer details (or support via /feed/offers/{id}) |
| `POST /api/Offer/create`                 | Create offer with FormData (with `Files` field)          |
| `GET /api/Notification/pending-requests` | Returns paginated pending requests                       |

### Priority 2: Hub Route Issue (500 Error)

| Problem                       | Solution                                                                     |
| ----------------------------- | ---------------------------------------------------------------------------- |
| `GET /api/Hubs/5` returns 500 | Backend should support numeric ID OR return `hubCode` in `/my-hubs` response |

---

## 🚀 Quick Action Items

### For Backend Team:

1. **Implement missing Offer endpoints** or confirm correct route names
2. **Fix `/api/Hubs/{id}` to accept numeric IDs** (causes 500 error)
3. **Add `hubCode` field to `MyHubDto`** response from `/my-hubs`
4. **Share Swagger/API documentation** with actual route names

### For Frontend:

1. ✅ Already using `/api/feed/offers/{id}` for offer details (works)
2. ✅ Changed create offer to `/api/Offer/create`
3. ⏳ Waiting for backend confirmation on exact routes

---

_Updated: December 4, 2025 01:08 UTC_
