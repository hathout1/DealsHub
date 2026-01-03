# DealHub Angular User Module Integration

## Claude Opus 4.5 Prompt for User Module

```
You are an expert Angular developer. Integrate the complete User Module for DealHub API into an Angular 17+ application with standalone components.

## API Configuration
- Base URL: https://localhost:7068/api
- Authentication: JWT Bearer token in Authorization header
- All user endpoints require authentication

---

## ENDPOINTS & JSON PAYLOADS

### 1. GET CURRENT USER PROFILE
```
GET /api/users/profile
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "id": 10,
  "email": "user@example.com",
  "firstName": "Ahmed",
  "lastName": "Mohamed",
  "fullName": "Ahmed Mohamed",
  "phoneNumber": "01012345678",
  "governorateId": 1,
  "governorateName": "القاهرة",
  "cityId": 5,
  "cityName": "مدينة نصر",
  "profilePhotoUrl": "https://localhost:7068/uploads/2025/12/abc123.jpg",
  "createdAt": "2025-12-01T10:30:00Z",
  "isPremium": false,
  "premiumExpiresAt": null
}
```

---

### 2. UPDATE USER PROFILE (PATCH - Partial Update)
```
PATCH /api/users/profile
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body (send only fields to update):**
```json
{
  "firstName": "Ahmed",
  "lastName": "Hassan",
  "phoneNumber": "01098765432",
  "governorateId": 2,
  "cityId": 15
}
```

**Example - Update only name:**
```json
{
  "firstName": "Mahmoud",
  "lastName": "Ali"
}
```

**Example - Update only location:**
```json
{
  "governorateId": 3,
  "cityId": 25
}
```

**Example - Update only phone:**
```json
{
  "phoneNumber": "01155544433"
}
```

**Response (200 OK):**
```json
{
  "id": 10,
  "email": "user@example.com",
  "firstName": "Ahmed",
  "lastName": "Hassan",
  "fullName": "Ahmed Hassan",
  "phoneNumber": "01098765432",
  "governorateId": 2,
  "governorateName": "الجيزة",
  "cityId": 15,
  "cityName": "الدقي",
  "profilePhotoUrl": "https://localhost:7068/uploads/2025/12/abc123.jpg",
  "createdAt": "2025-12-01T10:30:00Z",
  "isPremium": false,
  "premiumExpiresAt": null
}
```

---

### 3. UPLOAD PROFILE PHOTO
```
POST /api/users/profile/photo
Authorization: Bearer {token}
Content-Type: multipart/form-data
```

**Request Body (FormData):**
```
Photo: [File] (jpg, jpeg, png, gif, webp - max 5MB)
```

**JavaScript/TypeScript FormData:**
```typescript
const formData = new FormData();
formData.append('Photo', file); // File object from input
```

**Response (200 OK):**
```json
{
  "profilePhotoUrl": "https://localhost:7068/uploads/2025/12/guid-filename.jpg"
}
```

---

### 4. DELETE PROFILE PHOTO
```
DELETE /api/users/profile/photo
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "message": "Profile photo deleted successfully"
}
```

---

### 5. GET USER PREFERENCES
```
GET /api/users/profile/preferences
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "emailNotificationsEnabled": true,
  "pushNotificationsEnabled": true,
  "smsNotificationsEnabled": false,
  "marketingEmailsEnabled": false,
  "newOfferAlerts": true,
  "hubActivityAlerts": true,
  "priceDropAlerts": true,
  "weeklyDigest": false,
  "preferredCategories": [1, 3, 5]
}
```

---

### 6. UPDATE USER PREFERENCES
```
PUT /api/users/profile/preferences
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "emailNotificationsEnabled": true,
  "pushNotificationsEnabled": false,
  "smsNotificationsEnabled": false,
  "marketingEmailsEnabled": true,
  "newOfferAlerts": true,
  "hubActivityAlerts": false,
  "priceDropAlerts": true,
  "weeklyDigest": true,
  "preferredCategories": [1, 2, 4, 7]
}
```

**Response (200 OK):**
```json
{
  "emailNotificationsEnabled": true,
  "pushNotificationsEnabled": false,
  "smsNotificationsEnabled": false,
  "marketingEmailsEnabled": true,
  "newOfferAlerts": true,
  "hubActivityAlerts": false,
  "priceDropAlerts": true,
  "weeklyDigest": true,
  "preferredCategories": [1, 2, 4, 7]
}
```

---

### 7. GET USER SUBSCRIPTION
```
GET /api/users/profile/subscription
Authorization: Bearer {token}
```

**Response (200 OK) - Has Subscription:**
```json
{
  "id": 5,
  "userId": 10,
  "planType": "Premium",
  "status": "Active",
  "startDate": "2025-11-01T00:00:00Z",
  "endDate": "2025-12-01T00:00:00Z",
  "autoRenew": true,
  "price": 99.99,
  "currency": "EGP",
  "paymentMethod": "Credit Card"
}
```

**Response (200 OK) - No Subscription:**
```json
{
  "id": 0,
  "userId": 10,
  "planType": "Free",
  "status": "None",
  "startDate": null,
  "endDate": null,
  "autoRenew": false,
  "price": 0,
  "currency": "EGP",
  "paymentMethod": null
}
```

---

### 8. GET SUBSCRIPTION HISTORY
```
GET /api/users/profile/subscription/history
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
[
  {
    "id": 5,
    "planType": "Premium",
    "startDate": "2025-11-01T00:00:00Z",
    "endDate": "2025-12-01T00:00:00Z",
    "status": "Active",
    "amount": 99.99
  },
  {
    "id": 3,
    "planType": "Premium",
    "startDate": "2025-10-01T00:00:00Z",
    "endDate": "2025-11-01T00:00:00Z",
    "status": "Expired",
    "amount": 99.99
  }
]
```

---

## AUTHENTICATION ENDPOINTS (Related)

### LOGIN (to get token)
```
POST /api/auth/login
Content-Type: application/json
```

**Request:**
```json
{
  "email": "user@example.com",
  "password": "User@123456"
}
```

**Response (200 OK):**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "abc123...",
  "expiresAt": "2025-12-03T14:30:00Z",
  "user": {
    "id": 10,
    "email": "user@example.com",
    "firstName": "Ahmed",
    "lastName": "Mohamed",
    "fullName": "Ahmed Mohamed",
    "profileImageUrl": "/uploads/profiles/default.png",
    "governorateId": 1,
    "governorateName": "القاهرة",
    "cityId": 5,
    "cityName": "مدينة نصر"
  }
}
```

### CHANGE PASSWORD
```
POST /api/auth/change-password
Authorization: Bearer {token}
Content-Type: application/json
```

**Request:**
```json
{
  "currentPassword": "OldPass@123",
  "newPassword": "NewPass@456"
}
```

**Response (200 OK):**
```json
{
  "message": "Password changed successfully"
}
```

---

## LOCATION ENDPOINTS (For Dropdowns)

### GET ALL GOVERNORATES
```
GET /api/governorates
```

**Response (200 OK):**
```json
[
  { "id": 1, "nameAr": "القاهرة", "nameEn": "Cairo", "code": "CAI" },
  { "id": 2, "nameAr": "الجيزة", "nameEn": "Giza", "code": "GIZ" },
  { "id": 3, "nameAr": "الإسكندرية", "nameEn": "Alexandria", "code": "ALX" }
]
```

### GET CITIES BY GOVERNORATE
```
GET /api/governorates/{governorateId}/cities
```

**Example:** `GET /api/governorates/1/cities`

**Response (200 OK):**
```json
[
  { "id": 1, "nameAr": "مدينة نصر", "nameEn": "Nasr City", "governorateId": 1, "governorateName": "القاهرة" },
  { "id": 2, "nameAr": "المعادي", "nameEn": "Maadi", "governorateId": 1, "governorateName": "القاهرة" },
  { "id": 3, "nameAr": "التجمع الخامس", "nameEn": "Fifth Settlement", "governorateId": 1, "governorateName": "القاهرة" }
]
```

---

## TYPESCRIPT INTERFACES

```typescript
// User Profile
export interface UserProfile {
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

// Update Profile (all optional for PATCH)
export interface UpdateProfileDto {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  governorateId?: number;
  cityId?: number;
}

// Photo Upload Response
export interface PhotoUploadResponse {
  profilePhotoUrl: string;
}

// User Preferences
export interface UserPreferences {
  emailNotificationsEnabled: boolean;
  pushNotificationsEnabled: boolean;
  smsNotificationsEnabled: boolean;
  marketingEmailsEnabled: boolean;
  newOfferAlerts: boolean;
  hubActivityAlerts: boolean;
  priceDropAlerts: boolean;
  weeklyDigest: boolean;
  preferredCategories: number[];
}

// Subscription
export interface UserSubscription {
  id: number;
  userId: number;
  planType: 'Free' | 'Premium' | 'Enterprise';
  status: 'None' | 'Active' | 'Expired' | 'Cancelled';
  startDate?: string;
  endDate?: string;
  autoRenew: boolean;
  price: number;
  currency: string;
  paymentMethod?: string;
}

// Subscription History Item
export interface SubscriptionHistoryItem {
  id: number;
  planType: string;
  startDate: string;
  endDate: string;
  status: string;
  amount: number;
}

// Location
export interface Governorate {
  id: number;
  nameAr: string;
  nameEn: string;
  code: string;
}

export interface City {
  id: number;
  nameAr: string;
  nameEn: string;
  governorateId: number;
  governorateName: string;
}

// Change Password
export interface ChangePasswordDto {
  currentPassword: string;
  newPassword: string;
}
```

---

## ANGULAR SERVICE IMPLEMENTATION

```typescript
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class UserService {
  private http = inject(HttpClient);
  private apiUrl = 'https://localhost:7068/api';

  // Profile
  getProfile(): Observable<UserProfile> {
    return this.http.get<UserProfile>(`${this.apiUrl}/users/profile`);
  }

  updateProfile(data: UpdateProfileDto): Observable<UserProfile> {
    return this.http.patch<UserProfile>(`${this.apiUrl}/users/profile`, data);
  }

  // Photo
  uploadPhoto(file: File): Observable<PhotoUploadResponse> {
    const formData = new FormData();
    formData.append('Photo', file);
    return this.http.post<PhotoUploadResponse>(`${this.apiUrl}/users/profile/photo`, formData);
  }

  deletePhoto(): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.apiUrl}/users/profile/photo`);
  }

  // Preferences
  getPreferences(): Observable<UserPreferences> {
    return this.http.get<UserPreferences>(`${this.apiUrl}/users/profile/preferences`);
  }

  updatePreferences(prefs: UserPreferences): Observable<UserPreferences> {
    return this.http.put<UserPreferences>(`${this.apiUrl}/users/profile/preferences`, prefs);
  }

  // Subscription
  getSubscription(): Observable<UserSubscription> {
    return this.http.get<UserSubscription>(`${this.apiUrl}/users/profile/subscription`);
  }

  getSubscriptionHistory(): Observable<SubscriptionHistoryItem[]> {
    return this.http.get<SubscriptionHistoryItem[]>(`${this.apiUrl}/users/profile/subscription/history`);
  }
}

@Injectable({ providedIn: 'root' })
export class LocationService {
  private http = inject(HttpClient);
  private apiUrl = 'https://localhost:7068/api';

  getGovernorates(): Observable<Governorate[]> {
    return this.http.get<Governorate[]>(`${this.apiUrl}/governorates`);
  }

  getCities(governorateId: number): Observable<City[]> {
    return this.http.get<City[]>(`${this.apiUrl}/governorates/${governorateId}/cities`);
  }
}
```

---

## JWT INTERCEPTOR

```typescript
import { HttpInterceptorFn } from '@angular/common/http';

export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('accessToken');
  
  if (token) {
    req = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }
  
  return next(req);
};
```

**Register in app.config.ts:**
```typescript
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { jwtInterceptor } from './core/interceptors/jwt.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideHttpClient(withInterceptors([jwtInterceptor]))
  ]
};
```

---

## ERROR RESPONSES

**401 Unauthorized:**
```json
{
  "message": "Unauthorized"
}
```

**400 Bad Request (Validation):**
```json
{
  "message": "Validation failed",
  "errors": {
    "PhoneNumber": ["Phone number must be 11 digits"],
    "GovernorateId": ["Invalid governorate"]
  }
}
```

**404 Not Found:**
```json
{
  "message": "User not found"
}
```

---

## DELIVERABLES

Create the following for the User Module:
1. UserService with all profile/preferences/subscription methods
2. LocationService for governorate/city dropdowns  
3. Profile edit component with reactive form
4. Photo upload component with preview
5. Preferences toggle component
6. Subscription status card
7. Cascading governorate → city selects
8. Proper error handling with toast notifications

Use Angular 17+ standalone components and signals where appropriate.
```
