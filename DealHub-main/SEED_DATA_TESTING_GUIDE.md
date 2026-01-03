# 🧪 DealHub Seed Data & Complete Flow Testing Guide

> **Testing URL:** `https://localhost:7068/swagger`  
> **Date:** December 2025  
> **Purpose:** Test all endpoints with seed data for complete flow validation

---

## 📋 Table of Contents

1. [Pre-seeded Data Reference](#pre-seeded-data-reference)
2. [Step 1: Register Test Users](#step-1-register-test-users)
3. [Step 2: Login & Get Tokens](#step-2-login--get-tokens)
4. [Step 3: Create Offers (User Flow)](#step-3-create-offers-user-flow)
5. [Step 4: Admin Approval Flow](#step-4-admin-approval-flow)
6. [Step 5: Create Hubs](#step-5-create-hubs)
7. [Step 6: Hub Participation Flow](#step-6-hub-participation-flow)
8. [Step 7: Complete Test Scenarios](#step-7-complete-test-scenarios)

---

## 📦 Pre-seeded Data Reference

### Governorates (Already in Database)

| ID  | Name (EN)  | Name (AR)    | Code |
| --- | ---------- | ------------ | ---- |
| 1   | Cairo      | القاهرة      | CAI  |
| 2   | Alexandria | الإسكندرية   | ALX  |
| 3   | Giza       | الجيزة       | GIZ  |
| 4   | Dakahlia   | الدقهلية     | DKH  |
| 5   | Red Sea    | البحر الأحمر | RDS  |

### Cities (Already in Database)

| ID  | Name (EN)       | Name (AR)        | Governorate ID |
| --- | --------------- | ---------------- | -------------- |
| 1   | Cairo City      | مدينة القاهرة    | 1 (Cairo)      |
| 2   | Helwan          | حلوان            | 1 (Cairo)      |
| 4   | New Cairo       | القاهرة الجديدة  | 1 (Cairo)      |
| 5   | Maadi           | المعادي          | 1 (Cairo)      |
| 6   | Alexandria City | مدينة الإسكندرية | 2 (Alexandria) |
| 9   | Giza City       | مدينة الجيزة     | 3 (Giza)       |
| 11  | Sheikh Zayed    | الشيخ زايد       | 3 (Giza)       |
| 13  | Mansoura        | المنصورة         | 4 (Dakahlia)   |

### Categories (Already in Database)

| ID  | Name (EN)          | Name (AR)    |
| --- | ------------------ | ------------ |
| 1   | Food & Restaurants | مطاعم وأكل   |
| 2   | Fashion & Clothing | أزياء وملابس |
| 3   | Electronics        | إلكترونيات   |
| 4   | Travel & Tourism   | سفر وسياحة   |
| 5   | Health & Beauty    | صحة وجمال    |
| 6   | Sports & Fitness   | رياضة ولياقة |
| 7   | Home & Furniture   | منزل وأثاث   |
| 8   | Services           | خدمات        |

### Roles (Identity Roles)

| Role Name | Description         |
| --------- | ------------------- |
| Admin     | Full system access  |
| User      | Regular user access |

---

## 🔐 Step 1: Register Test Users

### Admin User (Pre-existing)

```
Email: admin@dealhub.com
Password: Admin@123456
Role: Admin
```

### 1.1 Register User 1 (Cairo)

**Endpoint:** `POST /api/auth/register`

```json
{
  "firstName": "Ahmed",
  "lastName": "Hassan",
  "email": "ahmed.hassan@test.com",
  "password": "Test@123456",
  "governorateId": 1,
  "cityId": 1,
  "phoneNumber": "01012345678"
}
```

**Expected Response (201):**

```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "id": 2,
    "email": "ahmed.hassan@test.com",
    "firstName": "Ahmed",
    "lastName": "Hassan",
    "role": "User",
    "token": "eyJhbG..."
  }
}
```

### 1.2 Register User 2 (Alexandria)

**Endpoint:** `POST /api/auth/register`

```json
{
  "firstName": "Sara",
  "lastName": "Mohamed",
  "email": "sara.mohamed@test.com",
  "password": "Test@123456",
  "governorateId": 2,
  "cityId": 6,
  "phoneNumber": "01123456789"
}
```

### 1.3 Register User 3 (Giza)

**Endpoint:** `POST /api/auth/register`

```json
{
  "firstName": "Mohamed",
  "lastName": "Ali",
  "email": "mohamed.ali@test.com",
  "password": "Test@123456",
  "governorateId": 3,
  "cityId": 9,
  "phoneNumber": "01234567890"
}
```

### 1.4 Register User 4 (Cairo - Another)

**Endpoint:** `POST /api/auth/register`

```json
{
  "firstName": "Fatma",
  "lastName": "Ibrahim",
  "email": "fatma.ibrahim@test.com",
  "password": "Test@123456",
  "governorateId": 1,
  "cityId": 4,
  "phoneNumber": "01098765432"
}
```

### 1.5 Register User 5 (Dakahlia)

**Endpoint:** `POST /api/auth/register`

```json
{
  "firstName": "Khaled",
  "lastName": "Mahmoud",
  "email": "khaled.mahmoud@test.com",
  "password": "Test@123456",
  "governorateId": 4,
  "cityId": 13,
  "phoneNumber": "01187654321"
}
```

---

## 🔑 Step 2: Login & Get Tokens

### 2.1 Login as Admin

**Endpoint:** `POST /api/auth/login`

```json
{
  "email": "admin@dealhub.com",
  "password": "Admin@123456"
}
```

**Expected Response:**

```json
{
  "success": true,
  "data": {
    "id": 1,
    "email": "admin@dealhub.com",
    "firstName": "System",
    "lastName": "Admin",
    "role": "Admin",
    "token": "eyJhbGciOiJIUzI1NiIs..."
  }
}
```

> ⚠️ **Save this token!** Copy the `token` value and use it in Swagger:
>
> 1. Click "Authorize" button (🔓 icon at top)
> 2. Enter: `Bearer <your-token>`
> 3. Click "Authorize"

### 2.2 Login as User (Ahmed)

**Endpoint:** `POST /api/auth/login`

```json
{
  "email": "ahmed.hassan@test.com",
  "password": "Test@123456"
}
```

### 2.3 Login as User (Sara)

```json
{
  "email": "sara.mohamed@test.com",
  "password": "Test@123456"
}
```

---

## 📝 Step 3: Create Offers (User Flow)

> ⚠️ **Important:** Login as a USER (not admin) before creating offers.  
> Use Ahmed's token: `Bearer <ahmed's-token>`

### 3.1 Create Electronics Offer (Cairo)

**Endpoint:** `POST /api/offers`

```json
{
  "title": "iPhone 15 Pro Max - 50% Off",
  "description": "Brand new iPhone 15 Pro Max 256GB. Original sealed box with warranty. Group buying discount available!",
  "originalPrice": 65000,
  "discountedPrice": 32500,
  "imageUrls": [
    "https://example.com/images/iphone15-1.jpg",
    "https://example.com/images/iphone15-2.jpg"
  ],
  "categoryId": 3,
  "merchantName": "Apple Store Egypt",
  "merchantContactInfo": "Cairo City Center - 01000000001",
  "termsAndConditions": "Valid for groups of 3+ members. Cannot be combined with other offers.",
  "validFrom": "2025-12-01T00:00:00Z",
  "validUntil": "2025-12-31T23:59:59Z",
  "governorateIds": [1, 3]
}
```

**Expected Response (Offer Status = PendingApproval):**

```json
{
  "id": 1,
  "title": "iPhone 15 Pro Max - 50% Off",
  "status": "PendingApproval",
  "discountPercentage": 50,
  "createdAt": "2025-12-02T..."
}
```

### 3.2 Create Fashion Offer (Multi-Governorate)

**Login as Sara** and create:

```json
{
  "title": "Zara Winter Collection - Buy 2 Get 1 Free",
  "description": "Latest winter collection from Zara. Amazing group deal for fashion lovers!",
  "originalPrice": 3000,
  "discountedPrice": 2000,
  "imageUrls": ["https://example.com/images/zara-1.jpg"],
  "categoryId": 2,
  "merchantName": "Zara Egypt",
  "merchantContactInfo": "City Stars Mall - 01000000002",
  "termsAndConditions": "Minimum 3 items per person. Valid in-store only.",
  "validFrom": "2025-12-01T00:00:00Z",
  "validUntil": "2025-01-31T23:59:59Z",
  "governorateIds": [1, 2, 3]
}
```

### 3.3 Create Food Offer (Cairo Only)

**Login as Mohamed** and create:

```json
{
  "title": "Pizza Hut Group Deal - 40% Off",
  "description": "Order 5+ large pizzas and get 40% off total! Perfect for office parties.",
  "originalPrice": 500,
  "discountedPrice": 300,
  "imageUrls": [
    "https://example.com/images/pizza-1.jpg",
    "https://example.com/images/pizza-2.jpg"
  ],
  "categoryId": 1,
  "merchantName": "Pizza Hut",
  "merchantContactInfo": "Call: 19000 | WhatsApp: 01000000003",
  "termsAndConditions": "Delivery within Cairo only. Group of 5+ required.",
  "validFrom": "2025-12-01T00:00:00Z",
  "validUntil": "2025-12-15T23:59:59Z",
  "governorateIds": [1]
}
```

### 3.4 Create Travel Offer

**Login as Fatma** and create:

```json
{
  "title": "Hurghada Resort Package - Group Discount",
  "description": "3 nights all-inclusive at 5-star resort. 35% off for groups of 4+!",
  "originalPrice": 8000,
  "discountedPrice": 5200,
  "imageUrls": ["https://example.com/images/resort-1.jpg"],
  "categoryId": 4,
  "merchantName": "TravelMaster Egypt",
  "merchantContactInfo": "info@travelmaster.eg | 01000000004",
  "termsAndConditions": "Based on availability. Blackout dates apply during holidays.",
  "validFrom": "2025-12-15T00:00:00Z",
  "validUntil": "2025-03-31T23:59:59Z",
  "governorateIds": [1, 2, 3, 4, 5]
}
```

### 3.5 Create Health & Beauty Offer

**Login as Khaled** and create:

```json
{
  "title": "Gym Membership - 6 Months Group Deal",
  "description": "Premium gym membership at Gold's Gym. 45% off when 5+ friends join together!",
  "originalPrice": 12000,
  "discountedPrice": 6600,
  "imageUrls": ["https://example.com/images/gym-1.jpg"],
  "categoryId": 5,
  "merchantName": "Gold's Gym Egypt",
  "merchantContactInfo": "www.goldsgym.eg | 01000000005",
  "termsAndConditions": "6-month commitment required. Group must sign up on same day.",
  "validFrom": "2025-12-01T00:00:00Z",
  "validUntil": "2025-02-28T23:59:59Z",
  "governorateIds": [1, 2, 3]
}
```

---

## ✅ Step 4: Admin Approval Flow

> 🔒 **Login as Admin first!** Use admin token.

### 4.1 View Admin Dashboard

**Endpoint:** `GET /api/admin/dashboard`

**Expected Response:**

```json
{
  "totalUsers": 6,
  "totalOffers": 5,
  "pendingOffers": 5,
  "activeOffers": 0,
  "totalHubs": 0,
  "activeHubs": 0
}
```

### 4.2 Get Pending Offers

**Endpoint:** `GET /api/admin/offers/pending`

**Expected Response:**

```json
[
  {
    "id": 1,
    "title": "iPhone 15 Pro Max - 50% Off",
    "status": "PendingApproval",
    "createdByUser": {
      "id": 2,
      "email": "ahmed.hassan@test.com",
      "fullName": "Ahmed Hassan"
    }
  }
  // ... more offers
]
```

### 4.3 Approve Offer #1 (iPhone)

**Endpoint:** `POST /api/admin/offers/1/approve`

**Expected Response (200):**

```json
{
  "id": 1,
  "title": "iPhone 15 Pro Max - 50% Off",
  "status": "Active"
}
```

### 4.4 Approve Offer #2 (Zara)

**Endpoint:** `POST /api/admin/offers/2/approve`

### 4.5 Approve Offer #3 (Pizza)

**Endpoint:** `POST /api/admin/offers/3/approve`

### 4.6 Reject Offer #4 (Hurghada - Example Rejection)

**Endpoint:** `POST /api/admin/offers/4/reject`

**Request Body:**

```json
{
  "reason": "Offer dates are too far in the future. Please resubmit closer to the travel dates."
}
```

**Expected Response:**

```json
{
  "id": 4,
  "title": "Hurghada Resort Package - Group Discount",
  "status": "Rejected"
}
```

### 4.7 Approve Offer #5 (Gym)

**Endpoint:** `POST /api/admin/offers/5/approve`

### 4.8 Verify Dashboard After Approvals

**Endpoint:** `GET /api/admin/dashboard`

**Expected Response:**

```json
{
  "totalUsers": 6,
  "totalOffers": 5,
  "pendingOffers": 0,
  "activeOffers": 4,
  "rejectedOffers": 1,
  "totalHubs": 0,
  "activeHubs": 0
}
```

---

## 🏠 Step 5: Create Hubs

> ⚠️ **Important:** Only ACTIVE offers can have hubs!  
> Login as a regular user to create hubs.

### 5.1 Create Hub for iPhone Offer (Ahmed)

**Login as Ahmed** (offer creator)  
**Endpoint:** `POST /api/hubs`

```json
{
  "offerId": 1,
  "title": "Cairo iPhone Group Buy - December",
  "maxParticipants": 5,
  "isPrivate": false,
  "meetupLocation": "City Stars Mall, Cairo - Near Apple Store",
  "meetupDate": "2025-12-20T14:00:00Z",
  "notes": "Let's meet to buy together and get the group discount!",
  "governorateId": 1,
  "cityId": 1
}
```

**Expected Response:**

```json
{
  "id": 1,
  "hubCode": "ABCD1234",
  "title": "Cairo iPhone Group Buy - December",
  "status": "Open",
  "currentParticipants": 1,
  "maxParticipants": 5,
  "offer": {
    "id": 1,
    "title": "iPhone 15 Pro Max - 50% Off"
  }
}
```

> 📝 **Save the `hubCode`!** You'll need it to join or manage the hub.

### 5.2 Create Hub for Fashion Offer (Sara)

**Login as Sara**  
**Endpoint:** `POST /api/hubs`

```json
{
  "offerId": 2,
  "title": "Alexandria Fashion Shopping Group",
  "maxParticipants": 8,
  "isPrivate": false,
  "meetupLocation": "San Stefano Mall, Alexandria",
  "meetupDate": "2025-12-15T11:00:00Z",
  "notes": "Fashion lovers unite! Let's shop together 👗",
  "governorateId": 2,
  "cityId": 6
}
```

### 5.3 Create Private Hub for Pizza (Mohamed)

**Login as Mohamed**  
**Endpoint:** `POST /api/hubs`

```json
{
  "offerId": 3,
  "title": "Office Pizza Party - IT Department",
  "maxParticipants": 10,
  "isPrivate": true,
  "meetupLocation": "Smart Village, Building B4, Giza",
  "meetupDate": "2025-12-10T12:30:00Z",
  "notes": "IT team only! Share the hub code with colleagues.",
  "governorateId": 3,
  "cityId": 9
}
```

### 5.4 Create Another Hub for iPhone (Different User - Fatma)

**Login as Fatma**  
**Endpoint:** `POST /api/hubs`

```json
{
  "offerId": 1,
  "title": "New Cairo iPhone Buyers",
  "maxParticipants": 4,
  "isPrivate": false,
  "meetupLocation": "Cairo Festival City",
  "meetupDate": "2025-12-22T16:00:00Z",
  "notes": "Meeting at Cairo Festival City for iPhone group purchase",
  "governorateId": 1,
  "cityId": 4
}
```

---

## 👥 Step 6: Hub Participation Flow

### 6.1 Get Available Hubs

**Endpoint:** `GET /api/hubs`

**Query Parameters:**

- `page`: 1
- `pageSize`: 10
- `governorateId`: (optional) filter by location

### 6.2 Join Hub (Sara joins Ahmed's iPhone Hub)

**Login as Sara**  
**Endpoint:** `POST /api/hubs/{hubCode}/join`

Replace `{hubCode}` with Ahmed's hub code (e.g., `ABCD1234`)

**Expected Response:**

```json
{
  "id": 1,
  "hubCode": "ABCD1234",
  "currentParticipants": 2,
  "maxParticipants": 5,
  "participants": [
    { "userId": 2, "userName": "Ahmed Hassan", "role": "Creator" },
    { "userId": 3, "userName": "Sara Mohamed", "role": "Member" }
  ]
}
```

### 6.3 Join Hub (Mohamed joins Ahmed's iPhone Hub)

**Login as Mohamed**  
**Endpoint:** `POST /api/hubs/{hubCode}/join`

### 6.4 Join Hub (Khaled joins Ahmed's iPhone Hub)

**Login as Khaled**  
**Endpoint:** `POST /api/hubs/{hubCode}/join`

### 6.5 Get My Hubs (Sidebar View)

**Endpoint:** `GET /api/hubs/my-hubs`

**Expected Response (as Ahmed):**

```json
{
  "items": [
    {
      "hubCode": "ABCD1234",
      "title": "Cairo iPhone Group Buy - December",
      "currentParticipants": 4,
      "maxParticipants": 5,
      "status": "Open",
      "isCreator": true
    }
  ],
  "totalCount": 1,
  "page": 1,
  "pageSize": 20
}
```

### 6.6 Get Hub Details by Code

**Endpoint:** `GET /api/hubs/{hubCode}`

### 6.7 Leave Hub (Khaled leaves)

**Login as Khaled**  
**Endpoint:** `POST /api/hubs/{hubCode}/leave`

---

## 🧪 Step 7: Complete Test Scenarios

### Scenario A: Full Offer-to-Hub Flow

```
1. User registers → POST /api/auth/register
2. User logs in → POST /api/auth/login
3. User creates offer → POST /api/offers
   ↓ (Status: PendingApproval)
4. Admin logs in → POST /api/auth/login
5. Admin approves offer → POST /api/admin/offers/{id}/approve
   ↓ (Status: Active)
6. User creates hub for offer → POST /api/hubs
7. Other users join hub → POST /api/hubs/{code}/join
8. Hub reaches max participants → Status changes
```

### Scenario B: Admin Management Flow

```
1. Admin logs in
2. View dashboard → GET /api/admin/dashboard
3. View pending offers → GET /api/admin/offers/pending
4. Approve/Reject offers → POST /api/admin/offers/{id}/approve|reject
5. View all users → GET /api/admin/users
6. Suspend problematic user → PUT /api/admin/users/{id}/status
7. Manage categories → GET/POST/PUT/DELETE /api/admin/categories
```

### Scenario C: User Journey

```
1. Register new account
2. Login and save token
3. Browse offers → GET /api/offers
4. Filter by category → GET /api/offers?categoryId=3
5. View offer details → GET /api/offers/{id}
6. Create hub for offer → POST /api/hubs
7. Share hub code with friends
8. Friends join hub → POST /api/hubs/{code}/join
9. View my hubs → GET /api/hubs/my-hubs
10. Chat in hub (SignalR - future)
```

---

## 📊 Test Users Summary

| Email                   | Password     | Role  | Location   |
| ----------------------- | ------------ | ----- | ---------- |
| admin@dealhub.com       | Admin@123456 | Admin | -          |
| ahmed.hassan@test.com   | Test@123456  | User  | Cairo      |
| sara.mohamed@test.com   | Test@123456  | User  | Alexandria |
| mohamed.ali@test.com    | Test@123456  | User  | Giza       |
| fatma.ibrahim@test.com  | Test@123456  | User  | New Cairo  |
| khaled.mahmoud@test.com | Test@123456  | User  | Mansoura   |

---

## 🔧 Troubleshooting

### Error: "Unauthorized" (401)

- Make sure you clicked "Authorize" in Swagger
- Token format: `Bearer eyJhbGciOi...`
- Check if token expired (default: 7 days)

### Error: "Offer not found" when creating hub

- The offer must be ACTIVE (approved by admin)
- Check offer status with `GET /api/offers/{id}`

### Error: "Hub is full"

- Hub has reached maxParticipants
- Create a new hub or find another one

### Error: "Invalid GovernorateId/CityId"

- Use IDs from the reference tables above
- Check: `GET /api/governorates` and `GET /api/governorates/{id}/cities`

### Error: "Category not found"

- Category IDs are 1-8 (see reference table)
- Check: `GET /api/categories`

---

## 🚀 Quick Start Checklist

- [ ] Start API: `dotnet run` from `src/DealHub.API`
- [ ] Open Swagger: https://localhost:7068/swagger
- [ ] Register 5 test users
- [ ] Login as each user and save tokens
- [ ] Create 5 offers (different users/categories)
- [ ] Login as admin and approve 4 offers
- [ ] Create 4 hubs for approved offers
- [ ] Test joining/leaving hubs
- [ ] Verify all flows work correctly

---

**Happy Testing! 🎉**
