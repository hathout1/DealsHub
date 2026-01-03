# DealHub Angular Integration Guide

## Claude Opus 4.5 Prompt for Full Integration

Copy and paste this prompt to Claude Opus 4.5 to integrate all DealHub API features into your Angular application:

---

### 🎯 INTEGRATION PROMPT

```
You are an expert Angular developer. I need you to integrate my Angular frontend with the DealHub .NET API backend. Below are all the API endpoints, DTOs, and features that need to be implemented.

## Project Setup Requirements
- Angular 17+ with standalone components
- Use Angular HttpClient with interceptors for JWT auth
- Use Angular Signals or RxJS for state management
- Implement proper error handling with toast notifications
- Use Angular Reactive Forms with validation

## API Base URL
- Development: https://localhost:7068/api
- The API uses JWT Bearer authentication

---

## 1. AUTHENTICATION MODULE

### Endpoints:
```
POST /api/auth/register
POST /api/auth/register-with-photo (multipart/form-data)
POST /api/auth/login
POST /api/auth/refresh-token
POST /api/auth/logout
POST /api/auth/change-password
POST /api/auth/assign-role (Admin only)
```

### Register DTO:
```typescript
interface RegisterDto {
  email: string;           // Required, valid email
  password: string;        // Required, min 6 chars, uppercase, lowercase, digit
  firstName: string;       // Required
  lastName: string;        // Required
  phoneNumber: string;     // Required
  governorateId: number;   // Required
  cityId: number;          // Required
}
```

### Register with Photo (FormData):
```typescript
// Form fields:
// - Email, Password, FirstName, LastName, PhoneNumber, GovernorateId, CityId
// - Photo: File (jpg, jpeg, png, gif, webp, max 5MB)
```

### Login DTO:
```typescript
interface LoginDto {
  email: string;
  password: string;
}
```

### Login Response:
```typescript
interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;       // ISO date
  user: UserDto;
}

interface UserDto {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  profileImageUrl: string;
  governorateId: number;
  governorateName: string;
  cityId: number;
  cityName: string;
}
```

### Refresh Token DTO:
```typescript
interface RefreshTokenDto {
  refreshToken: string;
}
```

### Change Password DTO:
```typescript
interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}
```

### Implementation Requirements:
1. Create AuthService with login, register, logout, refreshToken methods
2. Create JwtInterceptor to attach Bearer token to all API requests
3. Create AuthGuard for protected routes
4. Store tokens in localStorage/sessionStorage
5. Auto-refresh token before expiry
6. Handle 401 errors and redirect to login

---

## 2. USER PROFILE MODULE

### Endpoints:
```
GET    /api/users/profile                    - Get current user profile
PATCH  /api/users/profile                    - Update profile (partial update)
POST   /api/users/profile/photo              - Upload profile photo (multipart)
DELETE /api/users/profile/photo              - Delete profile photo
GET    /api/users/profile/preferences        - Get notification preferences
PUT    /api/users/profile/preferences        - Update preferences
GET    /api/users/profile/subscription       - Get subscription status
GET    /api/users/profile/subscription/history - Get subscription history
```

### User Profile Response:
```typescript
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
  createdAt: string;
  isPremium: boolean;
  premiumExpiresAt?: string;
}
```

### Update Profile DTO (PATCH - partial update):
```typescript
interface UpdateProfileDto {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  governorateId?: number;
  cityId?: number;
  // Note: Only send fields that need to be updated
}
```

### User Preferences DTO:
```typescript
interface UserPreferencesDto {
  emailNotificationsEnabled: boolean;
  pushNotificationsEnabled: boolean;
  smsNotificationsEnabled: boolean;
  marketingEmailsEnabled: boolean;
  newOfferAlerts: boolean;
  hubActivityAlerts: boolean;
  priceDropAlerts: boolean;
  weeklyDigest: boolean;
  preferredCategories: number[];  // Category IDs
}
```

### Subscription DTOs:
```typescript
interface UserSubscriptionDto {
  id: number;
  userId: number;
  planType: string;          // "Free", "Premium", "Enterprise"
  status: string;            // "Active", "Expired", "Cancelled"
  startDate: string;
  endDate: string;
  autoRenew: boolean;
  price: number;
  currency: string;
  paymentMethod: string;
}

interface SubscriptionHistoryDto {
  id: number;
  planType: string;
  startDate: string;
  endDate: string;
  status: string;
  amount: number;
}
```

### Implementation Requirements:
1. Create UserService for profile operations
2. Create profile edit form with reactive forms
3. Implement photo upload with preview
4. Create preferences toggle switches
5. Show subscription status card

---

## 3. OFFERS MODULE

### Endpoints:
```
GET    /api/offers                           - List offers (with filters)
GET    /api/offers/{id}                      - Get offer details
POST   /api/offers                           - Create offer (JSON)
POST   /api/offers/form-data                 - Create offer (multipart with images)
PUT    /api/offers/{id}                      - Update offer
DELETE /api/offers/{id}                      - Delete offer
GET    /api/offers/my                        - Get user's offers
GET    /api/offers/featured                  - Get featured offer
GET    /api/offers/trending                  - Get trending offers
```

### Offer Filter Query Params:
```typescript
interface OfferFilter {
  categoryId?: number;
  governorateId?: number;
  cityId?: number;
  minPrice?: number;
  maxPrice?: number;
  search?: string;
  sortBy?: 'newest' | 'price_asc' | 'price_desc' | 'discount';
  page?: number;
  pageSize?: number;
}
```

### Create Offer DTO:
```typescript
interface CreateOfferDto {
  title: string;              // Required
  description: string;        // Required
  originalPrice: number;      // Required
  discountedPrice: number;    // Required
  imageUrls: string[];        // Array of image URLs (for JSON endpoint)
  categoryId: number;         // Required
  merchantName: string;       // Required
  merchantContactInfo: string;// Required
  termsAndConditions: string; // Required
  validFrom: string;          // ISO date
  validUntil: string;         // ISO date
  governorateIds: number[];   // Array of governorate IDs
  cityIds: number[];          // Array of city IDs
}
```

### Create Offer FormData (for /form-data endpoint):
```typescript
// Form fields (same as above, but with Files instead of imageUrls):
// - Title, Description, OriginalPrice, DiscountedPrice
// - CategoryId, MerchantName, MerchantContactInfo, TermsAndConditions
// - ValidFrom, ValidUntil
// - GovernorateIds[0], GovernorateIds[1], ... (multiple values)
// - CityIds[0], CityIds[1], ... (multiple values)
// - Files: File[] (images, max 5MB each, jpg/jpeg/png/gif/webp)
```

### Offer Response DTO:
```typescript
interface OfferDetailsDto {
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
  merchantContactInfo: string;
  termsAndConditions: string;
  validFrom: string;
  validUntil: string;
  createdAt: string;
  createdByUserId: number;
  createdByName: string;
  governorateIds: number[];
  governorateNames: string[];
  cityIds: number[];
  cityNames: string[];
  status: string;
  viewCount: number;
  hubCount: number;
}
```

### Implementation Requirements:
1. Create OfferService for all offer operations
2. Create offer list with infinite scroll or pagination
3. Create offer filters sidebar/modal
4. Create offer detail page
5. Create offer form for create/edit
6. Implement multi-image upload with drag-drop
7. Implement multi-select for governorates and cities

---

## 4. LOCATION MODULE (Governorates & Cities)

### Endpoints:
```
GET /api/governorates                        - List all governorates
GET /api/governorates/{id}                   - Get governorate details
GET /api/governorates/{id}/cities            - Get cities in governorate
GET /api/cities                              - List all cities
GET /api/cities/{id}                         - Get city details
```

### Governorate DTO:
```typescript
interface GovernorateDto {
  id: number;
  nameAr: string;
  nameEn: string;
  code: string;
}
```

### City DTO:
```typescript
interface CityDto {
  id: number;
  nameAr: string;
  nameEn: string;
  governorateId: number;
  governorateName: string;
}
```

### Implementation Requirements:
1. Create LocationService
2. Create cascading dropdowns (governorate → city)
3. Cache governorates/cities for performance
4. Support Arabic/English names based on app language

---

## 5. CATEGORIES MODULE

### Endpoints:
```
GET    /api/categories                       - List all categories
GET    /api/categories/{id}                  - Get category details
POST   /api/admin/categories                 - Create category (Admin)
PUT    /api/admin/categories/{id}            - Update category (Admin)
DELETE /api/admin/categories/{id}            - Delete category (Admin)
```

### Category DTO:
```typescript
interface CategoryDto {
  id: number;
  name: string;
  nameAr: string;
  icon: string;              // Icon URL or icon class
  description: string;
  offerCount: number;
  isActive: boolean;
}
```

### Create/Update Category DTO:
```typescript
interface CreateCategoryDto {
  nameAr: string;
  nameEn: string;
  iconUrl: string;
  description?: string;
}
```

### Implementation Requirements:
1. Create CategoryService
2. Create category grid/list for offer filtering
3. Admin: Create category management CRUD

---

## 6. HUBS MODULE (Deal Groups)

### Endpoints:
```
GET    /api/hubs                             - List public hubs
GET    /api/hubs/{hubCode}                   - Get hub details
POST   /api/hubs                             - Create hub
PUT    /api/hubs/{hubCode}                   - Update hub
DELETE /api/hubs/{hubCode}                   - Delete hub
POST   /api/hubs/{hubCode}/join              - Join hub
POST   /api/hubs/{hubCode}/leave             - Leave hub
GET    /api/hubs/{hubCode}/participants      - Get participants
POST   /api/hubs/{hubCode}/invite            - Invite user
GET    /api/hubs/my                          - Get user's hubs
GET    /api/hubs/invitations                 - Get received invitations
POST   /api/hubs/invitations/{code}/accept   - Accept invitation
POST   /api/hubs/invitations/{code}/reject   - Reject invitation
```

### Create Hub DTO:
```typescript
interface CreateHubDto {
  hubCode: string;           // Unique code
  title: string;
  offerId: number;           // Associated offer
  maxParticipants: number;
  governorateId: number;
  cityId: number;
  meetupLocation: string;
  meetupDate: string;        // ISO date
  notes: string;
}
```

### Hub Details DTO:
```typescript
interface HubDetailsDto {
  id: number;
  offerId: number;
  offerTitle: string;
  hubCode: string;
  title: string;
  maxParticipants: number;
  currentParticipants: number;
  governorateId: number;
  governorateName: string;
  cityId: number;
  cityName: string;
  meetupLocation: string;
  meetupDate: string;
  notes: string;
  createdByUserId: number;
  createdByName: string;
  createdAt: string;
  status: string;
  participants: ParticipantDto[];
  recentMessages: MessageDto[];
}
```

### Implementation Requirements:
1. Create HubService
2. Create hub list with filters
3. Create hub detail page with participant list
4. Create hub creation form
5. Implement join/leave functionality
6. Create invitation management UI

---

## 7. NOTIFICATIONS MODULE

### Endpoints:
```
GET    /api/notifications                    - Get user notifications
GET    /api/notifications/unread-count       - Get unread count
POST   /api/notifications/{id}/read          - Mark as read
POST   /api/notifications/read-all           - Mark all as read
DELETE /api/notifications/{id}               - Delete notification
```

### Notification DTO:
```typescript
interface NotificationDto {
  id: number;
  userId: number;
  title: string;
  message: string;
  type: string;              // "OfferAlert", "HubInvite", "PriceAlert", etc.
  isRead: boolean;
  relatedEntityType: string;
  relatedEntityId: number;
  actionUrl: string;
  createdAt: string;
}
```

### Implementation Requirements:
1. Create NotificationService
2. Create notification dropdown/panel
3. Show unread badge on notification icon
4. Implement mark as read on view
5. Add notification click navigation

---

## 8. ADMIN MODULE

### Endpoints (Admin role required):
```
GET    /api/admin/users                      - List all users
GET    /api/admin/users/{id}                 - Get user details
PUT    /api/admin/users/{id}/status          - Update user status
GET    /api/admin/offers                     - List all offers (with moderation)
PUT    /api/admin/offers/{id}/status         - Update offer status
GET    /api/admin/statistics                 - Get dashboard stats
POST   /api/admin/categories                 - Create category
PUT    /api/admin/categories/{id}            - Update category
DELETE /api/admin/categories/{id}            - Delete category
```

### Admin Statistics DTO:
```typescript
interface AdminStatisticsDto {
  totalUsers: number;
  activeUsers: number;
  totalOffers: number;
  activeOffers: number;
  totalHubs: number;
  activeHubs: number;
  premiumUsers: number;
  newUsersThisMonth: number;
  newOffersThisMonth: number;
}
```

---

## ANGULAR ARCHITECTURE

### Folder Structure:
```
src/
├── app/
│   ├── core/
│   │   ├── guards/
│   │   │   ├── auth.guard.ts
│   │   │   └── admin.guard.ts
│   │   ├── interceptors/
│   │   │   ├── jwt.interceptor.ts
│   │   │   └── error.interceptor.ts
│   │   ├── services/
│   │   │   ├── auth.service.ts
│   │   │   ├── user.service.ts
│   │   │   ├── offer.service.ts
│   │   │   ├── location.service.ts
│   │   │   ├── category.service.ts
│   │   │   ├── hub.service.ts
│   │   │   └── notification.service.ts
│   │   └── models/
│   │       └── *.model.ts
│   ├── features/
│   │   ├── auth/
│   │   ├── profile/
│   │   ├── offers/
│   │   ├── hubs/
│   │   ├── notifications/
│   │   └── admin/
│   ├── shared/
│   │   ├── components/
│   │   └── pipes/
│   └── app.routes.ts
```

### Key Implementation Notes:

1. **JWT Interceptor**: Attach token to all requests, handle 401 for token refresh
2. **Error Interceptor**: Global error handling with toast notifications
3. **Cascading Selects**: Governorate selection filters cities
4. **Multi-Select**: For GovernorateIds and CityIds arrays
5. **File Upload**: Use FormData for image uploads, show previews
6. **Infinite Scroll**: For offer and hub lists
7. **Real-time Updates**: Consider SignalR for notifications/hub messages

### API Error Response Format:
```typescript
interface ApiError {
  message: string;
  errors?: { [key: string]: string[] };
  statusCode: number;
}
```

---

## DELIVERABLES EXPECTED

Please create:
1. All TypeScript interfaces/models
2. All Angular services with proper typing
3. JWT and Error interceptors
4. Auth and Admin guards
5. Key components for each module
6. Reactive forms with validation
7. Proper error handling

Focus on clean, maintainable code following Angular best practices.
```

---

## Quick Reference Tables

### Authentication Endpoints
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | ❌ | Register new user |
| POST | /api/auth/register-with-photo | ❌ | Register with photo |
| POST | /api/auth/login | ❌ | Login |
| POST | /api/auth/refresh-token | ❌ | Refresh JWT token |
| POST | /api/auth/logout | ✅ | Logout |
| POST | /api/auth/change-password | ✅ | Change password |

### User Profile Endpoints
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/users/profile | ✅ | Get profile |
| PATCH | /api/users/profile | ✅ | Update profile |
| POST | /api/users/profile/photo | ✅ | Upload photo |
| DELETE | /api/users/profile/photo | ✅ | Delete photo |
| GET | /api/users/profile/preferences | ✅ | Get preferences |
| PUT | /api/users/profile/preferences | ✅ | Update preferences |

### Offers Endpoints
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/offers | ❌ | List offers |
| GET | /api/offers/{id} | ❌ | Get offer |
| POST | /api/offers | ✅ | Create offer (JSON) |
| POST | /api/offers/form-data | ✅ | Create offer (FormData) |
| PUT | /api/offers/{id} | ✅ | Update offer |
| DELETE | /api/offers/{id} | ✅ | Delete offer |

### Location Endpoints
| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | /api/governorates | ❌ | List governorates |
| GET | /api/governorates/{id}/cities | ❌ | Get cities |
| GET | /api/cities | ❌ | List all cities |

---

## Test Credentials

```
Admin:
- Email: admin@dealhub.com
- Password: Admin@123456

Test Users:
- Create via /api/auth/register
```

---

## Notes

- All dates are in ISO 8601 format (UTC)
- Image uploads: max 5MB, formats: jpg, jpeg, png, gif, webp
- Rate limit: Regular users can create 1 offer per 72 hours (Admin bypassed)
- Pagination: Use `page` and `pageSize` query params
- Multi-select arrays sent as: `GovernorateIds[0]=1&GovernorateIds[1]=2`
