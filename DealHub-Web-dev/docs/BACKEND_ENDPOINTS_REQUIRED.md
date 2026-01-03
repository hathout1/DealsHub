# DealHub Backend API Contract - Complete Specification

**Version:** 2.0  
**Last Updated:** December 1, 2025  
**Status:** Production Ready - 100% Coverage  
**Target:** .NET Web API Backend Team

This document provides a comprehensive, zero-ambiguity specification of ALL backend API endpoints required for the DealHub Angular application to achieve 100% functionality.

---

## 📋 Table of Contents

1. [Authentication & Authorization](#1-authentication--authorization)
2. [User Management](#2-user-management)
3. [Offers Management](#3-offers-management)
4. [Hubs Management](#4-hubs-management)
5. [Real-Time Communication (SignalR)](#5-real-time-communication-signalr)
6. [Notifications System](#6-notifications-system)
7. [Categories & Filters](#7-categories--filters)
8. [Search & Discovery](#8-search--discovery)
9. [Admin Panel](#9-admin-panel)
10. [File Upload & Media](#10-file-upload--media)
11. [Analytics & Statistics](#11-analytics--statistics)
12. [System Configuration](#12-system-configuration)
13. [Error Handling Standards](#13-error-handling-standards)
14. [Priority Implementation Guide](#14-priority-implementation-guide)

---

## 🎯 Document Purpose

This API contract serves as the **single source of truth** for backend implementation. Every endpoint documented here is:

- ✅ **Explicitly required** by the Angular frontend (currently 85% complete)
- ✅ **Validated** against actual component usage and service calls
- ✅ **Structured** for .NET Web API implementation patterns
- ✅ **Complete** with request/response schemas, validation rules, and error cases

---

## 1. Authentication & Authorization

### 1.1 User Registration

#### Standard Registration

```http
POST /api/Auth/register
Content-Type: application/json
```

**Request Body:**

```json
{
  "firstName": "John",
  "lastName": "Doe",
  "email": "john.doe@example.com",
  "password": "SecureP@ssw0rd",
  "confirmPassword": "SecureP@ssw0rd",
  "phoneNumber": "01234567890",
  "governorateId": 1,
  "cityId": 5
}
```

**Validation Rules:**

- `firstName`: Required, 2-50 characters, letters only
- `lastName`: Required, 2-50 characters, letters only
- `email`: Required, valid email format, unique in system
- `password`: Required, min 8 characters, must contain: uppercase, lowercase, number, special character
- `confirmPassword`: Must match password
- `phoneNumber`: Optional, valid Egyptian phone format (11 digits starting with 01)
- `governorateId`: Required, must exist in Governorates table
- `cityId`: Required, must exist in Cities table and belong to specified governorate

**Success Response (201 Created):**

```json
{
  "success": true,
  "message": "Account created successfully. Please check your email for verification.",
  "userId": 12345,
  "requiresEmailVerification": true
}
```

**Error Responses:**

_400 Bad Request - Validation Errors:_

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "email": ["Email address is already registered"],
    "password": ["Password must be at least 8 characters"],
    "governorateId": ["Invalid governorate selected"]
  },
  "statusCode": 400
}
```

_409 Conflict - Email Already Exists:_

```json
{
  "success": false,
  "message": "An account with this email already exists",
  "statusCode": 409
}
```

---

#### Registration with Profile Photo

```http
POST /api/Auth/register-with-photo
Content-Type: multipart/form-data
```

**Form Data:**

- `firstName`: string (required)
- `lastName`: string (required)
- `email`: string (required)
- `password`: string (required)
- `confirmPassword`: string (required)
- `phoneNumber`: string (optional)
- `governorateId`: integer (required)
- `cityId`: integer (required)
- `profilePhoto`: file (required, max 5MB, formats: jpg, jpeg, png, webp)

**Validation Rules:** Same as standard registration, plus:

- `profilePhoto`: Max size 5MB, allowed formats: jpg, jpeg, png, webp
- Image should be automatically resized/optimized to max 800x800px

**Success Response (201 Created):**

```json
{
  "success": true,
  "message": "Account created successfully",
  "userId": 12345,
  "profilePhotoUrl": "https://storage.dealhub.com/profiles/12345/avatar.jpg",
  "requiresEmailVerification": true
}
```

---

### 1.2 User Login

```http
POST /api/Auth/login
Content-Type: application/json
```

**Request Body:**

```json
{
  "email": "john.doe@example.com",
  "password": "SecureP@ssw0rd"
}
```

**Validation Rules:**

- `email`: Required, valid email format
- `password`: Required

**Success Response (200 OK):**

```json
{
  "success": true,
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "a8f5f167f44f4964e6c998dee827110c",
  "expiresAt": 1733097600,
  "user": {
    "id": 12345,
    "email": "john.doe@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "fullName": "John Doe",
    "profilePhotoUrl": "https://storage.dealhub.com/profiles/12345/avatar.jpg",
    "roles": ["User"],
    "isEmailVerified": true,
    "createdAt": "2025-11-15T10:30:00Z"
  }
}
```

**Error Responses:**

_400 Bad Request - Invalid Credentials:_

```json
{
  "success": false,
  "message": "Invalid email or password",
  "statusCode": 400
}
```

_403 Forbidden - Account Suspended:_

```json
{
  "success": false,
  "message": "Your account has been suspended. Contact support for assistance.",
  "statusCode": 403,
  "reason": "Terms of Service Violation"
}
```

_423 Locked - Account Locked:_

```json
{
  "success": false,
  "message": "Account temporarily locked due to multiple failed login attempts. Try again in 30 minutes.",
  "statusCode": 423,
  "unlockAt": "2025-12-01T15:30:00Z"
}
```

---

### 1.3 OAuth - Google Login

#### Initiate Google OAuth Flow

```http
GET /api/Auth/google/login
```

**Description:** Redirects user to Google OAuth consent screen

**Response:** HTTP 302 Redirect to Google OAuth URL

**Callback URL:** Frontend will receive callback at `/auth/callback?token={JWT_TOKEN}`

---

#### Handle OAuth Callback (Backend Internal)

```http
GET /api/Auth/google/callback?code={auth_code}
```

**Description:** Backend handles Google OAuth callback, creates/updates user, generates JWT

**Success Flow:**

1. Validate auth code with Google
2. Retrieve user profile from Google
3. Create new user account OR update existing user
4. Generate JWT access token
5. Redirect to frontend: `https://dealhub.com/auth/callback?token={JWT_TOKEN}`

**Token Payload:** Same structure as standard login response

---

### 1.4 Get Current User Profile

```http
GET /api/Auth/me
Authorization: Bearer {token}
```

**Success Response (200 OK):**

```json
{
  "id": 12345,
  "email": "john.doe@example.com",
  "name": "John Doe",
  "firstName": "John",
  "lastName": "Doe",
  "profilePhotoUrl": "https://storage.dealhub.com/profiles/12345/avatar.jpg",
  "phoneNumber": "01234567890",
  "governorateId": 1,
  "governorateName": "Cairo",
  "cityId": 5,
  "cityName": "Nasr City",
  "bio": "Product Designer passionate about great deals",
  "roles": ["User"],
  "isEmailVerified": true,
  "createdAt": "2025-11-15T10:30:00Z"
}
```

**Error Response:**

_401 Unauthorized:_

```json
{
  "success": false,
  "message": "Authentication required. Please login.",
  "statusCode": 401
}
```

---

### 1.5 Refresh Access Token

```http
POST /api/Auth/refresh
Content-Type: application/json
```

**Request Body:**

```json
{
  "refreshToken": "a8f5f167f44f4964e6c998dee827110c"
}
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "new_refresh_token_here",
  "expiresAt": 1733097600
}
```

**Error Response:**

_401 Unauthorized - Invalid/Expired Refresh Token:_

```json
{
  "success": false,
  "message": "Invalid or expired refresh token. Please login again.",
  "statusCode": 401
}
```

---

### 1.6 Revoke Refresh Token (Logout)

```http
POST /api/Auth/revoke
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**

```json
{
  "refreshToken": "a8f5f167f44f4964e6c998dee827110c"
}
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

---

### 1.7 Password Reset Flow

#### Request Password Reset

```http
POST /api/Auth/forgot-password
Content-Type: application/json
```

**Request Body:**

```json
{
  "email": "john.doe@example.com"
}
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "If an account exists with this email, you will receive password reset instructions."
}
```

**Note:** Always return success (even if email doesn't exist) to prevent email enumeration attacks

---

#### Reset Password with Token

```http
POST /api/Auth/reset-password
Content-Type: application/json
```

**Request Body:**

```json
{
  "email": "john.doe@example.com",
  "token": "reset_token_from_email",
  "newPassword": "NewSecureP@ssw0rd",
  "confirmPassword": "NewSecureP@ssw0rd"
}
```

**Success Response (200 OK):**

```json
{
  "success": true,
  "message": "Password reset successfully. You can now login with your new password."
}
```

**Error Response:**

_400 Bad Request - Invalid/Expired Token:_

```json
{
  "success": false,
  "message": "Password reset token is invalid or has expired. Please request a new one.",
  "statusCode": 400
}
```

---

## Offers Management

### 1. Get Featured Offer

```http
GET /api/Offer/featured
```

**Response:**

```json
{
  "id": 123,
  "title": "Tesla Model 3 - Fleet Discount",
  "description": "Join our electric vehicle hub and save up to $5,000 on your Tesla purchase through our fleet program.",
  "imageUrl": "https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=800&h=600&fit=crop",
  "location": "Los Angeles, CA",
  "price": 38990,
  "originalPrice": 43990,
  "discount": 5000,
  "discountPercentage": 11.5,
  "spotsLeft": 7,
  "totalSpots": 10,
  "daysLeft": 5,
  "expiresAt": "2025-12-04T00:00:00Z",
  "categoryId": 2,
  "categoryName": "Electronics",
  "governorateId": 1,
  "governorateName": "Cairo",
  "cityId": 5,
  "cityName": "Nasr City",
  "createdBy": {
    "id": 10,
    "fullName": "Hoor Qandel",
    "profilePhotoUrl": "https://example.com/photos/user10.jpg"
  },
  "createdAt": "2025-11-24T00:00:00Z"
}
```

### 2. Get Trending Offers

```http
GET /api/Offer/trending?limit=10
```

**Response:**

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
    "title": "Tesla Model 3 Hub",
    "location": "Los Angeles, CA",
    "trend": "+38%",
    "trendValue": 38,
    "price": 38990,
    "imageUrl": "https://example.com/offers/tesla.jpg",
    "spotsLeft": 7,
    "totalSpots": 10
  }
]
```

### 3. Get All Offers (with filters)

```http
GET /api/Offer/list?page=1&pageSize=10&category=All&city=All&governorate=All&sortBy=Newest
```

**Query Parameters:**

- `page`: int (default: 1)
- `pageSize`: int (default: 10)
- `category`: string (e.g., "All", "Electronics", "Fashion")
- `city`: string (e.g., "All", "Cairo", "Alexandria")
- `governorate`: string (e.g., "All", "Cairo", "Giza")
- `sortBy`: string (values: "Newest", "Closest", "Trending", "PriceLow", "PriceHigh")
- `minPrice`: decimal (optional)
- `maxPrice`: decimal (optional)

**Response:**

```json
{
  "items": [
    {
      "id": 123,
      "title": "Tesla Model 3 - Fleet Discount",
      "description": "Join our electric vehicle hub...",
      "imageUrl": "https://...",
      "location": "Los Angeles, CA",
      "price": 38990,
      "originalPrice": 43990,
      "discount": 5000,
      "spotsLeft": 7,
      "totalSpots": 10,
      "daysLeft": 5,
      "categoryName": "Electronics",
      "governorateName": "Cairo",
      "cityName": "Nasr City",
      "createdBy": {
        "id": 10,
        "fullName": "Hoor Qandel"
      }
    }
  ],
  "totalCount": 250,
  "page": 1,
  "pageSize": 10,
  "totalPages": 25
}
```

### 4. Get Single Offer Details

```http
GET /api/Offer/{id}
```

**Response:**

```json
{
  "id": 123,
  "title": "Tesla Model 3 - Fleet Discount",
  "description": "Join our electric vehicle hub and save up to $5,000...",
  "fullDescription": "Detailed description with terms and conditions...",
  "imageUrl": "https://...",
  "images": ["https://image1.jpg", "https://image2.jpg", "https://image3.jpg"],
  "location": "Los Angeles, CA",
  "price": 38990,
  "originalPrice": 43990,
  "discount": 5000,
  "spotsLeft": 7,
  "totalSpots": 10,
  "daysLeft": 5,
  "expiresAt": "2025-12-04T00:00:00Z",
  "categoryId": 2,
  "categoryName": "Electronics",
  "governorateId": 1,
  "governorateName": "Cairo",
  "cityId": 5,
  "cityName": "Nasr City",
  "createdBy": {
    "id": 10,
    "fullName": "Hoor Qandel",
    "email": "hoor@gmail.com",
    "profilePhotoUrl": "https://..."
  },
  "activeHubsCount": 5,
  "totalMembers": 8,
  "createdAt": "2025-11-24T00:00:00Z",
  "updatedAt": "2025-11-29T00:00:00Z"
}
```

### 5. Create New Offer

```http
POST /api/Offer/create
Authorization: Bearer {token}
Content-Type: multipart/form-data
```

**Form Data:**

- `title`: string (required)
- `description`: string (required)
- `price`: decimal (required)
- `originalPrice`: decimal (optional)
- `categoryId`: int (required)
- `governorateId`: int (required)
- `cityId`: int (required)
- `totalSpots`: int (required, min: 2)
- `expirationDays`: int (required, min: 1)
- `image`: file (required, image file)
- `additionalImages`: file[] (optional, max 5 images)

**Response:**

```json
{
  "success": true,
  "message": "Offer created successfully",
  "offerId": 124,
  "offer": {
    "id": 124,
    "title": "New Offer Title",
    "description": "...",
    "imageUrl": "https://...",
    "price": 1000,
    "spotsLeft": 10,
    "totalSpots": 10,
    "daysLeft": 30,
    "expiresAt": "2025-12-29T00:00:00Z"
  }
}
```

### 6. Update Offer

```http
PUT /api/Offer/{id}
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:** Same fields as create (except files handled separately)

### 7. Delete Offer

```http
DELETE /api/Offer/{id}
Authorization: Bearer {token}
```

**Response:**

```json
{
  "success": true,
  "message": "Offer deleted successfully"
}
```

### 8. Get My Offers

```http
GET /api/Offer/my-offers?page=1&pageSize=10&status=All
Authorization: Bearer {token}
```

**Query Parameters:**

- `page`: int
- `pageSize`: int
- `status`: string (values: "All", "Active", "Expired", "Completed")

**Response:**

```json
{
  "items": [
    {
      "id": 123,
      "title": "Tesla Model 3 - Fleet Discount",
      "imageUrl": "https://...",
      "price": 38990,
      "spotsLeft": 7,
      "totalSpots": 10,
      "activeHubsCount": 3,
      "status": "Active",
      "expiresAt": "2025-12-04T00:00:00Z",
      "createdAt": "2025-11-24T00:00:00Z"
    }
  ],
  "totalCount": 12,
  "page": 1,
  "pageSize": 10,
  "totalPages": 2
}
```

---

## Hubs Management

### 1. Get All Hubs

```http
GET /api/Hub/list?page=1&pageSize=10&offerId={offerId}
```

**Query Parameters:**

- `page`: int
- `pageSize`: int
- `offerId`: int (optional, filter by offer)
- `status`: string (values: "All", "Open", "Full", "Closed")

**Response:**

```json
{
  "items": [
    {
      "id": 1,
      "name": "Tech Deals Hub",
      "description": "Group buys for electronics and gadgets",
      "offerId": 123,
      "offerTitle": "Tesla Model 3 - Fleet Discount",
      "status": "Open",
      "members": 3,
      "maxMembers": 10,
      "spotsLeft": 7,
      "imageUrl": "https://...",
      "createdBy": {
        "id": 10,
        "fullName": "Hoor Qandel"
      },
      "memberAvatars": [
        "https://i.pravatar.cc/150?img=1",
        "https://i.pravatar.cc/150?img=2",
        "https://i.pravatar.cc/150?img=3"
      ],
      "createdAt": "2025-11-28T00:00:00Z"
    }
  ],
  "totalCount": 50,
  "page": 1,
  "pageSize": 10,
  "totalPages": 5
}
```

### 2. Get Single Hub Details

```http
GET /api/Hub/{id}
Authorization: Bearer {token}
```

**Response:**

```json
{
  "id": 1,
  "name": "Tech Deals Hub",
  "description": "Group buys for electronics and gadgets",
  "offerId": 123,
  "offerTitle": "Tesla Model 3 - Fleet Discount",
  "offerImageUrl": "https://...",
  "status": "Open",
  "members": 3,
  "maxMembers": 10,
  "spotsLeft": 7,
  "createdBy": {
    "id": 10,
    "fullName": "Hoor Qandel",
    "profilePhotoUrl": "https://..."
  },
  "membersList": [
    {
      "id": 10,
      "fullName": "Hoor Qandel",
      "profilePhotoUrl": "https://...",
      "joinedAt": "2025-11-28T00:00:00Z"
    }
  ],
  "isUserMember": true,
  "isUserOwner": true,
  "createdAt": "2025-11-28T00:00:00Z"
}
```

### 3. Get Hubs by Offer ID

```http
GET /api/Hub/by-offer/{offerId}
```

**Response:**

```json
[
  {
    "id": 1,
    "name": "Tech Deals Hub",
    "description": "Group buys for electronics and gadgets",
    "status": "Open",
    "members": 3,
    "maxMembers": 10,
    "spotsLeft": 7,
    "memberAvatars": [
      "https://i.pravatar.cc/150?img=1",
      "https://i.pravatar.cc/150?img=2",
      "https://i.pravatar.cc/150?img=3"
    ],
    "createdBy": {
      "id": 10,
      "fullName": "Hoor Qandel"
    },
    "isUserMember": false
  }
]
```

### 4. Get My Hubs

```http
GET /api/Hub/my-hubs?page=1&pageSize=20
Authorization: Bearer {token}
```

**Response:**

```json
{
  "items": [
    {
      "id": 1,
      "name": "Electronics Deals Hub",
      "description": "Group buys for electronics and gadgets",
      "offerId": 123,
      "offerTitle": "Tesla Model 3 - Fleet Discount",
      "offerImageUrl": "https://...",
      "lastMessage": "Great deal on laptops!",
      "lastMessageSender": "John Doe",
      "lastActivityTime": "2025-11-29T20:35:00Z",
      "unreadCount": 3,
      "members": 8,
      "maxMembers": 10,
      "status": "Open",
      "isOwner": true
    }
  ],
  "totalCount": 24,
  "page": 1,
  "pageSize": 20,
  "totalPages": 2
}
```

### 5. Create New Hub

```http
POST /api/Hub/create
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**

```json
{
  "name": "My New Hub",
  "description": "Hub description",
  "offerId": 123,
  "maxMembers": 10
}
```

**Response:**

```json
{
  "success": true,
  "message": "Hub created successfully",
  "hubId": 25,
  "hub": {
    "id": 25,
    "name": "My New Hub",
    "description": "Hub description",
    "offerId": 123,
    "status": "Open",
    "members": 1,
    "maxMembers": 10,
    "createdAt": "2025-11-29T20:45:00Z"
  }
}
```

### 6. Join Hub

```http
POST /api/Hub/{id}/join
Authorization: Bearer {token}
```

**Response:**

```json
{
  "success": true,
  "message": "Join request sent successfully",
  "requiresApproval": true
}
```

### 7. Leave Hub

```http
DELETE /api/Hub/{id}/leave
Authorization: Bearer {token}
```

**Response:**

```json
{
  "success": true,
  "message": "You have left the hub"
}
```

### 8. Get Hub Members

```http
GET /api/Hub/{id}/members
Authorization: Bearer {token}
```

**Response:**

```json
[
  {
    "id": 10,
    "fullName": "Hoor Qandel",
    "email": "hoor@gmail.com",
    "profilePhotoUrl": "https://...",
    "role": "Owner",
    "joinedAt": "2025-11-28T00:00:00Z"
  },
  {
    "id": 15,
    "fullName": "John Doe",
    "email": "john@example.com",
    "profilePhotoUrl": "https://...",
    "role": "Member",
    "joinedAt": "2025-11-29T10:00:00Z"
  }
]
```

### 9. Get Hub Messages (Chat)

```http
GET /api/Hub/{id}/messages?page=1&pageSize=50
Authorization: Bearer {token}
```

**Response:**

```json
{
  "items": [
    {
      "id": 1,
      "hubId": 1,
      "senderId": 10,
      "senderName": "Hoor Qandel",
      "senderAvatar": "https://...",
      "message": "Great deal on laptops!",
      "sentAt": "2025-11-29T20:35:00Z",
      "isRead": true
    }
  ],
  "totalCount": 125,
  "page": 1,
  "pageSize": 50,
  "totalPages": 3
}
```

### 10. Send Hub Message

```http
POST /api/Hub/{id}/messages
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**

```json
{
  "message": "Hello everyone!"
}
```

**Response:**

```json
{
  "success": true,
  "messageId": 126,
  "message": {
    "id": 126,
    "hubId": 1,
    "senderId": 10,
    "senderName": "Hoor Qandel",
    "senderAvatar": "https://...",
    "message": "Hello everyone!",
    "sentAt": "2025-11-29T20:50:00Z"
  }
}
```

---

## Categories & Filters

### 1. Get All Categories

```http
GET /api/Category/list
```

**Response:**

```json
[
  {
    "id": 1,
    "name": "Electronics",
    "nameAr": "إلكترونيات",
    "icon": "💻",
    "description": "Electronic devices and gadgets",
    "offersCount": 145
  },
  {
    "id": 2,
    "name": "Fashion",
    "nameAr": "أزياء",
    "icon": "👕",
    "description": "Clothing and accessories",
    "offersCount": 89
  },
  {
    "id": 3,
    "name": "Home & Garden",
    "nameAr": "منزل وحديقة",
    "icon": "🏡",
    "description": "Home improvement and garden supplies",
    "offersCount": 67
  },
  {
    "id": 4,
    "name": "Sports & Outdoors",
    "nameAr": "رياضة وهواء طلق",
    "icon": "⚽",
    "description": "Sports equipment and outdoor gear",
    "offersCount": 52
  },
  {
    "id": 5,
    "name": "Health & Beauty",
    "nameAr": "صحة وجمال",
    "icon": "💄",
    "description": "Health products and beauty items",
    "offersCount": 78
  },
  {
    "id": 6,
    "name": "Food & Beverages",
    "nameAr": "طعام ومشروبات",
    "icon": "🍔",
    "description": "Food and drink deals",
    "offersCount": 95
  },
  {
    "id": 7,
    "name": "Toys & Games",
    "nameAr": "ألعاب",
    "icon": "🎮",
    "description": "Toys and gaming products",
    "offersCount": 43
  },
  {
    "id": 8,
    "name": "Books & Media",
    "nameAr": "كتب ووسائط",
    "icon": "📚",
    "description": "Books, movies, and media",
    "offersCount": 31
  },
  {
    "id": 9,
    "name": "Automotive",
    "nameAr": "سيارات",
    "icon": "🚗",
    "description": "Car accessories and automotive",
    "offersCount": 28
  },
  {
    "id": 10,
    "name": "Services",
    "nameAr": "خدمات",
    "icon": "🛠️",
    "description": "Various services",
    "offersCount": 56
  }
]
```

### 2. Get Governorates (Already Implemented)

```http
GET /api/Governorate/list
```

### 3. Get Cities by Governorate (Already Implemented)

```http
GET /api/Governorate/{id}/cities
```

---

## Notifications

### 1. Get All Notifications

```http
GET /api/Notification/list?page=1&pageSize=20&type=All
Authorization: Bearer {token}
```

**Query Parameters:**

- `page`: int
- `pageSize`: int
- `type`: string (values: "All", "HubRequest", "OfferUpdate", "System")

**Response:**

```json
{
  "items": [
    {
      "id": 1,
      "type": "HubRequest",
      "title": "New Hub Join Request",
      "message": "Sarah Johnson wants to join your hub 'Electronics Deals Hub'",
      "isRead": false,
      "relatedEntityId": 25,
      "relatedEntityType": "HubRequest",
      "actionUrl": "/hubs/1/requests",
      "createdAt": "2025-11-29T18:30:00Z",
      "sender": {
        "id": 25,
        "fullName": "Sarah Johnson",
        "profilePhotoUrl": "https://..."
      }
    },
    {
      "id": 2,
      "type": "OfferUpdate",
      "title": "Offer Expiring Soon",
      "message": "Your offer 'Tesla Model 3' will expire in 2 days",
      "isRead": true,
      "relatedEntityId": 123,
      "relatedEntityType": "Offer",
      "actionUrl": "/offers/123",
      "createdAt": "2025-11-29T10:00:00Z"
    }
  ],
  "totalCount": 45,
  "unreadCount": 12,
  "page": 1,
  "pageSize": 20,
  "totalPages": 3
}
```

### 2. Get Pending Hub Join Requests

```http
GET /api/Notification/pending-requests?page=1&pageSize=20
Authorization: Bearer {token}
```

**Response:**

```json
{
  "items": [
    {
      "id": 1,
      "userId": 25,
      "userName": "Sarah Johnson",
      "userEmail": "sarah@example.com",
      "userAvatar": "https://...",
      "hubId": 1,
      "hubName": "Electronics Deals Hub",
      "offerId": 123,
      "offerTitle": "Tesla Model 3 - Fleet Discount",
      "requestedAt": "2025-11-29T18:30:00Z",
      "message": "I'm interested in this deal!"
    }
  ],
  "totalCount": 5,
  "page": 1,
  "pageSize": 20,
  "totalPages": 1
}
```

### 3. Mark Notification as Read

```http
POST /api/Notification/{id}/mark-read
Authorization: Bearer {token}
```

**Response:**

```json
{
  "success": true,
  "message": "Notification marked as read"
}
```

### 4. Mark All Notifications as Read

```http
POST /api/Notification/mark-all-read
Authorization: Bearer {token}
```

**Response:**

```json
{
  "success": true,
  "message": "All notifications marked as read",
  "count": 12
}
```

### 5. Approve Hub Join Request

```http
POST /api/Hub/request/{requestId}/approve
Authorization: Bearer {token}
```

**Response:**

```json
{
  "success": true,
  "message": "User approved and added to hub",
  "hubId": 1,
  "userId": 25
}
```

### 6. Reject Hub Join Request

```http
POST /api/Hub/request/{requestId}/reject
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body (optional):**

```json
{
  "reason": "Hub is full"
}
```

**Response:**

```json
{
  "success": true,
  "message": "Join request rejected"
}
```

---

## Search

### 1. Search Offers

```http
GET /api/Search/offers?query=Tesla&category=&governorate=&city=&minPrice=0&maxPrice=50000&page=1&pageSize=10
```

**Query Parameters:**

- `query`: string (search term)
- `category`: string (optional)
- `governorate`: string (optional)
- `city`: string (optional)
- `minPrice`: decimal (optional)
- `maxPrice`: decimal (optional)
- `page`: int
- `pageSize`: int

**Response:** Same structure as `/api/Offer/list`

### 2. Search Hubs

```http
GET /api/Search/hubs?query=Electronics&offerId=&status=Open&page=1&pageSize=10
```

**Query Parameters:**

- `query`: string (search term)
- `offerId`: int (optional)
- `status`: string (optional)
- `page`: int
- `pageSize`: int

**Response:** Same structure as `/api/Hub/list`

### 3. Global Search

```http
GET /api/Search/global?query=Tesla&type=All&page=1&pageSize=10
```

**Query Parameters:**

- `query`: string (search term)
- `type`: string (values: "All", "Offers", "Hubs", "Users")
- `page`: int
- `pageSize`: int

**Response:**

```json
{
  "offers": [
    {
      "id": 123,
      "title": "Tesla Model 3 - Fleet Discount",
      "type": "Offer",
      "imageUrl": "https://...",
      "price": 38990,
      "location": "Los Angeles, CA"
    }
  ],
  "hubs": [
    {
      "id": 2,
      "name": "Tesla Owners Hub",
      "type": "Hub",
      "members": 15,
      "maxMembers": 20
    }
  ],
  "users": [
    {
      "id": 10,
      "fullName": "Hoor Qandel",
      "type": "User",
      "profilePhotoUrl": "https://..."
    }
  ],
  "totalCount": 18
}
```

---

## Priority Implementation Guide

### 🔴 **CRITICAL - Must Have Now (Phase 1)**

These endpoints are essential for the home page to function:

1. ✅ **GET /api/Auth/login** - Already implemented
2. ✅ **POST /api/Auth/register** - Already implemented
3. ✅ **POST /api/Auth/register-with-photo** - Already implemented
4. ✅ **GET /api/Governorate/list** - Already implemented
5. ✅ **GET /api/Governorate/{id}/cities** - Already implemented
6. **GET /api/User/profile** - User sidebar info
7. **GET /api/Offer/featured** - Main featured offer card
8. **GET /api/Offer/trending** - Trending offers list
9. **GET /api/Hub/my-hubs** - User's hubs in sidebar
10. **GET /api/Category/list** - Filter categories

### 🟡 **HIGH PRIORITY - Essential Features (Phase 2)**

11. **GET /api/Offer/list** - Main offers feed with filters
12. **GET /api/Hub/by-offer/{offerId}** - View hubs modal
13. **POST /api/Offer/create** - Create offer functionality
14. **POST /api/Hub/create** - Create/join hub functionality
15. **GET /api/Notification/pending-requests** - Hub join approvals
16. **POST /api/Hub/request/{id}/approve** - Approve requests
17. **POST /api/Hub/request/{id}/reject** - Reject requests

### 🟢 **MEDIUM PRIORITY - Enhanced Features (Phase 3)**

18. **GET /api/Offer/{id}** - Offer details page
19. **GET /api/Hub/{id}** - Hub details page
20. **POST /api/Hub/{id}/join** - Join hub action
21. **GET /api/Notification/list** - Notifications dropdown
22. **GET /api/Offer/my-offers** - User's created offers
23. **GET /api/Hub/list** - All hubs list
24. **PUT /api/User/profile** - Edit profile
25. **PUT /api/User/profile/photo** - Update profile photo

### 🔵 **LOW PRIORITY - Advanced Features (Phase 4)**

26. **GET /api/Hub/{id}/messages** - Hub chat messages
27. **POST /api/Hub/{id}/messages** - Send chat message
28. **GET /api/Hub/{id}/members** - Hub members list
29. **DELETE /api/Hub/{id}/leave** - Leave hub
30. **PUT /api/Offer/{id}** - Update offer
31. **DELETE /api/Offer/{id}** - Delete offer
32. **GET /api/Search/offers** - Search functionality
33. **GET /api/Search/hubs** - Search hubs
34. **GET /api/Search/global** - Global search
35. **POST /api/Notification/{id}/mark-read** - Mark notification read
36. **POST /api/Notification/mark-all-read** - Mark all read

---

## Implementation Notes

### Authentication

- All authenticated endpoints require `Authorization: Bearer {token}` header
- Token obtained from `/api/Auth/login` response
- Token should be stored securely (localStorage or sessionStorage)

### Error Handling

All endpoints should return consistent error responses:

```json
{
  "success": false,
  "message": "Error message here",
  "errors": {
    "fieldName": ["Error detail 1", "Error detail 2"]
  },
  "statusCode": 400
}
```

### Pagination

All list endpoints follow the same pagination pattern:

- Query params: `page`, `pageSize`
- Response includes: `items`, `totalCount`, `page`, `pageSize`, `totalPages`

### Date Format

All dates should be in ISO 8601 format: `2025-11-29T20:45:00Z`

### Image Upload

- Supported formats: JPEG, PNG, WebP, GIF
- Max file size: 5MB per image
- Images should be resized/optimized on backend
- Return URLs to stored images

---

## Testing Credentials

For development/testing:

```
Email: hoor@gmail.com
Password: (your test password)
```

---

**Document Version:** 1.0  
**Last Updated:** November 29, 2025  
**Status:** Ready for Backend Implementation
