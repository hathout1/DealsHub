# DealHub Complete API Integration Guide

## 📋 Overview

Complete API documentation for Angular integration covering:
- **Hubs** (User & Admin)
- **Messages** (Real-time & REST)
- **Notifications** (User)
- **SignalR Real-time Events**

**Base URL:** `https://localhost:7001/api`  
**SignalR Hub:** `https://localhost:7001/hubs/dealhub`

---

## 🔐 Authentication

All authenticated endpoints require:
```http
Authorization: Bearer <jwt-token>
Content-Type: application/json
```

**Admin endpoints require:** `Role: Admin` in JWT claims

---

# 📦 SECTION 1: USER ENDPOINTS

---

## 🏠 HUBS (User)

### 1.1 GET ALL HUBS (Public)

Browse available hubs with filters.

```http
GET /api/Hubs
GET /api/Hubs?governorateId=1&cityId=5&status=Open&pageNumber=1&pageSize=20
```

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `searchTerm` | string | null | Search by title |
| `governorateId` | int | null | Filter by governorate |
| `cityId` | int | null | Filter by city |
| `offerId` | int | null | Filter by offer |
| `status` | string | null | `Open`, `InProgress`, `Completed`, `Cancelled` |
| `isPrivate` | bool | null | Filter private/public |
| `pageNumber` | int | 1 | Page number |
| `pageSize` | int | 20 | Items per page (max 50) |
| `sortBy` | string | CreatedAt | Field to sort by |
| `sortDirection` | string | desc | `asc` or `desc` |

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 15,
      "offerId": 3,
      "offerTitle": "iPhone 15 Pro Max - Great Deal",
      "hubCode": "HUB8X7K2",
      "title": "Group Buy for iPhone 15",
      "governorateId": 1,
      "cityId": 5,
      "maxParticipants": 10,
      "currentParticipants": 4,
      "status": "Open",
      "isPrivate": false,
      "governorateName": "Cairo",
      "cityName": "Nasr City",
      "meetupDate": "2025-12-15T18:00:00Z",
      "createdAt": "2025-12-01T10:30:00Z",
      "createdByName": "Ahmed Mohamed"
    }
  ],
  "pageNumber": 1,
  "pageSize": 20,
  "totalCount": 45,
  "totalPages": 3
}
```

---

### 1.2 SEARCH HUBS (Public)

```http
GET /api/Hubs/search?q=iPhone&governorateId=1&page=1&pageSize=20
```

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `q` | string | ✅ | Search query (title or hub code) |
| `offerId` | int | ❌ | Filter by offer |
| `governorateId` | int | ❌ | Filter by governorate |
| `page` | int | ❌ | Page (default: 1) |
| `pageSize` | int | ❌ | Page size (max: 50) |

**Response:** Same as Get All Hubs

---

### 1.3 GET MY HUBS (Authenticated)

Get hubs user created or joined.

```http
GET /api/Hubs/my-hubs?page=1&pageSize=20
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 15,
      "name": "Group Buy for iPhone 15",
      "description": "Looking for 10 people to buy iPhones together",
      "offerId": 3,
      "offerTitle": "iPhone 15 Pro Max - Great Deal",
      "offerImageUrl": "https://cdn.dealhub.com/offers/3/main.jpg",
      "lastMessage": "When can we all meet?",
      "lastMessageSender": "Mohamed",
      "lastActivityTime": "2025-12-03T14:30:00Z",
      "unreadCount": 3,
      "members": 4,
      "maxMembers": 10,
      "status": "Open",
      "isOwner": true
    }
  ],
  "pageNumber": 1,
  "pageSize": 20,
  "totalCount": 2,
  "totalPages": 1
}
```

---

### 1.4 GET HUB DETAILS (Authenticated)

```http
GET /api/Hubs/{hubCode}
GET /api/Hubs/HUB8X7K2
```

**Response (200 OK):**
```json
{
  "id": 15,
  "offerId": 3,
  "offerTitle": "iPhone 15 Pro Max - Great Deal",
  "hubCode": "HUB8X7K2",
  "title": "Group Buy for iPhone 15",
  "governorateId": 1,
  "cityId": 5,
  "maxParticipants": 10,
  "currentParticipants": 4,
  "status": "Open",
  "isPrivate": false,
  "meetupLocation": "City Stars Mall, Nasr City",
  "meetupDate": "2025-12-15T18:00:00Z",
  "notes": "Bring cash. Meeting at 6 PM.",
  "governorateName": "Cairo",
  "cityName": "Nasr City",
  "createdAt": "2025-12-01T10:30:00Z",
  "completedAt": null,
  "cancelledAt": null,
  "createdByName": "Ahmed Mohamed",
  "isUserParticipant": true,
  "messageCount": 47,
  "participants": [
    {
      "userId": 1,
      "userName": "Ahmed Mohamed",
      "profileImageUrl": "https://cdn.dealhub.com/users/1/avatar.jpg",
      "joinedAt": "2025-12-01T10:30:00Z",
      "isOwner": true,
      "status": "Active"
    },
    {
      "userId": 5,
      "userName": "Sara Ali",
      "profileImageUrl": null,
      "joinedAt": "2025-12-02T09:15:00Z",
      "isOwner": false,
      "status": "Active"
    }
  ],
  "recentMessages": [
    {
      "id": 150,
      "userId": 1,
      "userName": "Ahmed Mohamed",
      "profileImageUrl": "https://cdn.dealhub.com/users/1/avatar.jpg",
      "content": "Everyone, the supplier confirmed the price!",
      "attachmentUrl": null,
      "sentAt": "2025-12-03T14:00:00Z",
      "editedAt": null,
      "isEdited": false,
      "type": "Text",
      "isOwnMessage": true
    }
  ]
}
```

---

### 1.5 CREATE HUB (Authenticated)

```http
POST /api/Hubs
```

**Request Body:**
```json
{
  "offerId": 3,
  "title": "Group Buy for iPhone 15",
  "maxParticipants": 10,
  "isPrivate": false,
  "meetupLocation": "City Stars Mall, Nasr City",
  "meetupDate": "2025-12-15T18:00:00Z",
  "notes": "Looking for people to bulk buy iPhones.",
  "governorateId": 1,
  "cityId": 5
}
```

**Required Fields:**
| Field | Type | Validation |
|-------|------|------------|
| `offerId` | int | Must exist in database |
| `title` | string | Required, max 200 chars |
| `maxParticipants` | int | 2-50 |
| `governorateId` | int | Required |

**Optional Fields:**
| Field | Type | Default |
|-------|------|---------|
| `isPrivate` | bool | false |
| `meetupLocation` | string | null |
| `meetupDate` | DateTime | null |
| `notes` | string | null |
| `cityId` | int | null |

**Response (201 Created):** Full `HubDetailsDto`

**Errors:**
```json
// 400 - Validation Error
{
  "type": "https://tools.ietf.org/html/rfc9110#section-15.5.1",
  "title": "One or more validation errors occurred.",
  "errors": {
    "Title": ["The Title field is required."],
    "MaxParticipants": ["The field MaxParticipants must be between 2 and 50."]
  }
}

// 400 - Rate Limit (Free users: 1 hub per 24 hours)
{
  "message": "Hub creation rate limit exceeded. Free users can create one hub per 24 hours. Next available: 2025-12-04T16:00:00Z"
}
```

---

### 1.6 UPDATE HUB (Owner Only)

```http
PUT /api/Hubs/{hubCode}
```

**Request Body (all fields optional):**
```json
{
  "title": "iPhone 15 Pro - Updated Group Buy",
  "maxParticipants": 15,
  "isPrivate": true,
  "meetupLocation": "Mall of Arabia",
  "meetupDate": "2025-12-20T17:00:00Z",
  "notes": "Updated: Meeting location changed",
  "governorateId": 1,
  "cityId": 10
}
```

**Response (200 OK):** Full `HubDetailsDto`

---

### 1.7 DELETE HUB (Owner Only)

```http
DELETE /api/Hubs/{hubCode}
```

**Response (204 No Content)**

---

### 1.8 JOIN HUB

```http
POST /api/Hubs/{hubCode}/join
```

**Request Body:** Empty `{}`

**Response (200 OK):** Full `HubDetailsDto`

**Errors:**
```json
// 400 - Hub Full
{ "message": "Hub is full" }

// 400 - Already Member
{ "message": "You are already a member of this hub" }

// 400 - Private Hub
{ "message": "This is a private hub. You need an invitation to join." }
```

---

### 1.9 LEAVE HUB

```http
POST /api/Hubs/{hubCode}/leave
```

**Response (204 No Content)**

**Errors:**
```json
// 400 - Owner Cannot Leave
{ "message": "Hub owner cannot leave. Transfer ownership or delete the hub." }
```

---

### 1.10 GET PARTICIPANTS

```http
GET /api/Hubs/{hubCode}/participants
```

**Response (200 OK):**
```json
[
  {
    "userId": 1,
    "userName": "Ahmed Mohamed",
    "profileImageUrl": "https://cdn.dealhub.com/users/1/avatar.jpg",
    "joinedAt": "2025-12-01T10:30:00Z",
    "isOwner": true,
    "status": "Active"
  },
  {
    "userId": 5,
    "userName": "Sara Ali",
    "profileImageUrl": null,
    "joinedAt": "2025-12-02T09:15:00Z",
    "isOwner": false,
    "status": "Active"
  }
]
```

---

### 1.11 INVITE USER

```http
POST /api/Hubs/{hubCode}/invite
```

**Request Body:**
```json
{
  "invitedUserId": 15,
  "invitationMessage": "Hey! Want to join our group buy?"
}
```

**Response (200 OK):**
```json
{ "message": "Invitation sent successfully" }
```

---

### 1.12 GET PENDING PARTICIPANTS (Owner Only)

```http
GET /api/Hubs/{hubCode}/participants/pending
```

**Response (200 OK):**
```json
[
  {
    "userId": 20,
    "userName": "Khaled Ibrahim",
    "profileImageUrl": null,
    "joinedAt": null,
    "isOwner": false,
    "status": "Pending"
  }
]
```

---

### 1.13 APPROVE PARTICIPANT (Owner Only)

```http
POST /api/Hubs/{hubCode}/participants/{userId}/approve
```

**Response (200 OK):**
```json
{
  "userId": 20,
  "userName": "Khaled Ibrahim",
  "profileImageUrl": null,
  "joinedAt": "2025-12-03T16:30:00Z",
  "isOwner": false,
  "status": "Active"
}
```

---

### 1.14 REJECT PARTICIPANT (Owner Only)

```http
POST /api/Hubs/{hubCode}/participants/{userId}/reject
```

**Request Body (optional):**
```json
{ "reason": "Hub is for Cairo residents only" }
```

**Response (200 OK):**
```json
{ "message": "Participant request rejected" }
```

---

### 1.15 REMOVE PARTICIPANT (Owner Only)

```http
POST /api/Hubs/{hubCode}/participants/{userId}/remove
```

**Request Body (optional):**
```json
{ "reason": "User was inactive" }
```

**Response (200 OK):**
```json
{ "message": "Participant removed from hub" }
```

---

## 💬 MESSAGES (User)

### 1.16 GET MESSAGES (Participant Only)

```http
GET /api/Hubs/{hubCode}/messages?page=1&pageSize=50
GET /api/Hubs/{hubCode}/messages?before=2025-12-03T14:00:00Z
```

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | int | 1 | Page number |
| `pageSize` | int | 50 | Messages per page |
| `before` | DateTime | null | Get messages before this time |

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 145,
      "userId": 1,
      "userName": "Ahmed Mohamed",
      "profileImageUrl": "https://cdn.dealhub.com/users/1/avatar.jpg",
      "content": "Welcome everyone!",
      "attachmentUrl": null,
      "sentAt": "2025-12-01T10:35:00Z",
      "editedAt": null,
      "isEdited": false,
      "type": "Text",
      "isOwnMessage": true
    },
    {
      "id": 148,
      "userId": 8,
      "userName": "Mohamed Hassan",
      "profileImageUrl": "https://cdn.dealhub.com/users/8/avatar.jpg",
      "content": "Here's the price list",
      "attachmentUrl": "https://cdn.dealhub.com/hubs/15/price-list.pdf",
      "sentAt": "2025-12-02T15:00:00Z",
      "editedAt": null,
      "isEdited": false,
      "type": "File",
      "isOwnMessage": false
    }
  ],
  "pageNumber": 1,
  "pageSize": 50,
  "totalCount": 47,
  "totalPages": 1
}
```

---

### 1.17 SEND MESSAGE (Participant Only)

```http
POST /api/Hubs/{hubCode}/messages
```

**Request Body:**
```json
{
  "messageText": "The supplier confirmed our meeting!",
  "messageType": "Text",
  "attachmentUrl": null
}
```

**Message Types:**
| Value | Name | Description |
|-------|------|-------------|
| 1 | `Text` | Regular text message |
| 2 | `Image` | Image attachment |
| 3 | `File` | File attachment |
| 4 | `System` | System message (auto-generated) |

**With Attachment:**
```json
{
  "messageText": "Here's the invoice",
  "messageType": "File",
  "attachmentUrl": "https://cdn.dealhub.com/uploads/invoice.pdf"
}
```

**Response (201 Created):**
```json
{
  "id": 152,
  "userId": 1,
  "userName": "Ahmed Mohamed",
  "profileImageUrl": "https://cdn.dealhub.com/users/1/avatar.jpg",
  "content": "The supplier confirmed our meeting!",
  "attachmentUrl": null,
  "sentAt": "2025-12-03T17:00:00Z",
  "editedAt": null,
  "isEdited": false,
  "type": "Text",
  "isOwnMessage": true
}
```

---

### 1.18 EDIT MESSAGE (Own Only)

```http
PUT /api/Hubs/{hubCode}/messages/{messageId}
```

**Request Body:**
```json
{ "messageText": "Updated message content" }
```

**Response (200 OK):**
```json
{
  "id": 152,
  "userId": 1,
  "userName": "Ahmed Mohamed",
  "profileImageUrl": "https://cdn.dealhub.com/users/1/avatar.jpg",
  "content": "Updated message content",
  "attachmentUrl": null,
  "sentAt": "2025-12-03T17:00:00Z",
  "editedAt": "2025-12-03T17:05:00Z",
  "isEdited": true,
  "type": "Text",
  "isOwnMessage": true
}
```

---

### 1.19 DELETE MESSAGE (Own or Owner)

```http
DELETE /api/Hubs/{hubCode}/messages/{messageId}
```

**Response (204 No Content)**

---

## 🔔 NOTIFICATIONS (User)

### 1.20 GET NOTIFICATIONS

```http
GET /api/Notifications?unreadOnly=true&page=1&pageSize=20
```

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `unreadOnly` | bool | null | Filter unread only |
| `page` | int | 1 | Page number |
| `pageSize` | int | 20 | Items per page (max 50) |

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 101,
      "type": "HubInvitation",
      "title": "Hub Invitation",
      "message": "Ahmed invited you to join 'iPhone Group Buy'",
      "isRead": false,
      "createdAt": "2025-12-03T15:00:00Z",
      "actionUrl": "/hubs/HUB8X7K2"
    },
    {
      "id": 102,
      "type": "NewMessage",
      "title": "New Message",
      "message": "Sara sent a message in 'iPhone Group Buy'",
      "isRead": false,
      "createdAt": "2025-12-03T14:30:00Z",
      "actionUrl": "/hubs/HUB8X7K2"
    },
    {
      "id": 103,
      "type": "HubCompleted",
      "title": "Hub Completed",
      "message": "The hub 'TV Buyers Group' has been completed!",
      "isRead": true,
      "createdAt": "2025-12-02T18:00:00Z",
      "actionUrl": "/hubs/TVGROUP01"
    }
  ],
  "pageNumber": 1,
  "pageSize": 20,
  "totalCount": 15,
  "totalPages": 1
}
```

**Notification Types:**
| Value | Type | Description |
|-------|------|-------------|
| 1 | `HubInvitation` | Invited to join a hub |
| 2 | `HubJoined` | Someone joined your hub |
| 3 | `HubCompleted` | Hub deal completed |
| 4 | `HubCancelled` | Hub was cancelled |
| 5 | `NewMessage` | New message in hub |
| 6 | `OfferExpiring` | Offer about to expire |
| 7 | `SubscriptionExpiring` | Subscription expiring |
| 8 | `ParticipantLeft` | Someone left your hub |
| 9 | `ParticipantRemoved` | You were removed from hub |
| 10 | `System` | System notification |

---

### 1.21 GET UNREAD COUNT

```http
GET /api/Notifications/unread-count
```

**Response (200 OK):**
```json
{ "unreadCount": 5 }
```

---

### 1.22 MARK NOTIFICATION AS READ

```http
POST /api/Notifications/{id}/read
```

**Response (200 OK):**
```json
{ "message": "Notification marked as read" }
```

---

### 1.23 MARK ALL AS READ

```http
POST /api/Notifications/read-all
```

**Response (200 OK):**
```json
{ "message": "12 notifications marked as read", "count": 12 }
```

---

### 1.24 DELETE NOTIFICATION

```http
DELETE /api/Notifications/{id}
```

**Response (200 OK):**
```json
{ "message": "Notification deleted" }
```

---

# 👑 SECTION 2: ADMIN ENDPOINTS

All admin endpoints require `Authorization: Bearer <token>` with `Role: Admin`

---

## 📊 DASHBOARD

### 2.1 GET DASHBOARD STATS

```http
GET /api/Admin/dashboard
```

**Response (200 OK):**
```json
{
  "totalUsers": 1250,
  "activeUsers": 1100,
  "suspendedUsers": 50,
  "newUsersToday": 15,
  "newUsersThisWeek": 85,
  "newUsersThisMonth": 320,
  "totalOffers": 450,
  "activeOffers": 320,
  "draftOffers": 45,
  "expiredOffers": 85,
  "totalHubs": 180,
  "activeHubs": 95,
  "completedHubs": 70,
  "cancelledHubs": 15,
  "totalCategories": 12,
  "activeCategories": 10
}
```

---

## 👥 USER MANAGEMENT (Admin)

### 2.2 GET ALL USERS

```http
GET /api/Admin/users?page=1&pageSize=20&search=ahmed&status=Active&role=User
```

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `page` | int | 1 | Page number |
| `pageSize` | int | 20 | Items per page |
| `search` | string | null | Search email, name, phone |
| `status` | string | null | `Active`, `Inactive`, `Suspended`, `Deleted` |
| `role` | string | null | `User`, `Admin` |
| `sortBy` | string | createdAt | Sort field |
| `sortDesc` | bool | true | Descending order |

**Response (200 OK):**
```json
{
  "items": [
    {
      "id": 5,
      "email": "ahmed@example.com",
      "firstName": "Ahmed",
      "lastName": "Mohamed",
      "fullName": "Ahmed Mohamed",
      "phoneNumber": "+201234567890",
      "profileImageUrl": "https://cdn.dealhub.com/users/5/avatar.jpg",
      "role": "User",
      "status": "Active",
      "emailConfirmed": true,
      "isGoogleAccount": false,
      "subscriptionTier": "Free",
      "createdAt": "2025-11-01T10:00:00Z",
      "lastLoginAt": "2025-12-03T14:00:00Z"
    }
  ],
  "total": 1250,
  "page": 1,
  "pageSize": 20,
  "totalPages": 63
}
```

---

### 2.3 GET USER DETAILS

```http
GET /api/Admin/users/{id}
```

**Response (200 OK):**
```json
{
  "id": 5,
  "email": "ahmed@example.com",
  "firstName": "Ahmed",
  "lastName": "Mohamed",
  "fullName": "Ahmed Mohamed",
  "phoneNumber": "+201234567890",
  "profileImageUrl": "https://cdn.dealhub.com/users/5/avatar.jpg",
  "role": "User",
  "status": "Active",
  "emailConfirmed": true,
  "governorateId": 1,
  "cityId": 5,
  "subscriptionTier": "Premium",
  "isGoogleAccount": false,
  "lastLoginAt": "2025-12-03T14:00:00Z"
}
```

---

### 2.4 CHANGE USER STATUS

```http
PUT /api/Admin/users/{id}/status
```

**Request Body:**
```json
{ "status": "Suspended" }
```

**Valid Statuses:** `Active`, `Inactive`, `Suspended`, `Deleted`

**Response (200 OK):**
```json
{ "message": "User status changed to Suspended", "userId": 5, "status": "Suspended" }
```

---

### 2.5 SUSPEND USER

```http
PUT /api/Admin/users/{id}/suspend
```

**Request Body (optional):**
```json
{ "reason": "Violation of terms of service" }
```

**Response (200 OK):**
```json
{
  "message": "User suspended successfully",
  "userId": 5,
  "status": "Suspended",
  "reason": "Violation of terms of service"
}
```

---

### 2.6 ACTIVATE USER

```http
PUT /api/Admin/users/{id}/activate
```

**Response (200 OK):**
```json
{ "message": "User activated successfully", "userId": 5, "status": "Active" }
```

---

### 2.7 GET USER ACTIVITY

```http
GET /api/Admin/users/{id}/activity
```

**Response (200 OK):**
```json
{
  "userId": 5,
  "offersCreated": 12,
  "hubsCreated": 5,
  "hubsJoined": 8,
  "offers": [
    { "id": 45, "title": "iPhone 15 Pro", "status": "Active", "createdAt": "2025-11-15T10:00:00Z" }
  ],
  "createdHubs": [
    { "hubCode": "HUB8X7K2", "title": "iPhone Group Buy", "status": "Open", "createdAt": "2025-12-01T10:30:00Z" }
  ],
  "joinedHubs": [
    { "hubCode": "TVGROUP01", "title": "TV Buyers Group", "status": "Completed", "createdAt": "2025-11-28T14:00:00Z" }
  ]
}
```

---

### 2.8 DELETE USER

```http
DELETE /api/Admin/users/{id}
```

**Response (200 OK):**
```json
{ "message": "User deleted successfully", "userId": 5 }
```

---

## 📦 OFFER MANAGEMENT (Admin)

### 2.9 GET ALL OFFERS

```http
GET /api/Admin/offers?page=1&pageSize=20&status=PendingApproval
```

**Response (200 OK):**
```json
{
  "items": [
    {
      "id": 45,
      "title": "iPhone 15 Pro Max",
      "description": "Brand new iPhone 15 Pro Max 256GB",
      "status": "PendingApproval",
      "originalPrice": 65000,
      "discountedPrice": 55000,
      "discountPercentage": 15,
      "merchantName": "Apple Store Egypt",
      "categoryId": 1,
      "validFrom": "2025-12-01T00:00:00Z",
      "validUntil": "2025-12-31T23:59:59Z",
      "createdAt": "2025-12-01T09:00:00Z",
      "createdByUserId": 5
    }
  ],
  "total": 45,
  "page": 1,
  "pageSize": 20,
  "totalPages": 3
}
```

---

### 2.10 GET PENDING OFFERS

```http
GET /api/Admin/offers/pending?page=1&pageSize=20
```

**Response:** Same format with additional fields:
```json
{
  "items": [
    {
      "id": 45,
      "title": "iPhone 15 Pro Max",
      "description": "Brand new iPhone 15 Pro Max 256GB",
      "status": "PendingApproval",
      "originalPrice": 65000,
      "discountedPrice": 55000,
      "discountPercentage": 15,
      "merchantName": "Apple Store Egypt",
      "merchantContactInfo": "+201234567890",
      "termsAndConditions": "Limited stock available",
      "categoryId": 1,
      "imageUrls": ["https://cdn.dealhub.com/offers/45/1.jpg"],
      "validFrom": "2025-12-01T00:00:00Z",
      "validUntil": "2025-12-31T23:59:59Z",
      "createdAt": "2025-12-01T09:00:00Z",
      "createdByUserId": 5
    }
  ]
}
```

---

### 2.11 APPROVE OFFER

```http
PUT /api/Admin/offers/{id}/approve
```

**Response (200 OK):**
```json
{ "message": "Offer approved successfully", "offerId": 45, "status": "Active" }
```

---

### 2.12 REJECT OFFER

```http
PUT /api/Admin/offers/{id}/reject
```

**Request Body (optional):**
```json
{ "reason": "Insufficient information provided" }
```

**Response (200 OK):**
```json
{
  "message": "Offer rejected",
  "offerId": 45,
  "status": "Rejected",
  "reason": "Insufficient information provided"
}
```

---

### 2.13 CHANGE OFFER STATUS

```http
PUT /api/Admin/offers/{id}/status
```

**Request Body:**
```json
{ "status": "Inactive", "reason": "Out of stock" }
```

**Valid Statuses:** `PendingApproval`, `Active`, `Inactive`, `Expired`, `Rejected`

**Response (200 OK):**
```json
{ "message": "Offer status changed to Inactive", "offerId": 45, "status": "Inactive" }
```

---

### 2.14 DELETE OFFER

```http
DELETE /api/Admin/offers/{id}
```

**Response (200 OK):**
```json
{ "message": "Offer deleted successfully", "offerId": 45 }
```

---

## 🏠 HUB MANAGEMENT (Admin)

### 2.15 GET ALL HUBS

```http
GET /api/Admin/hubs?page=1&pageSize=20&status=Open
```

**Response (200 OK):**
```json
{
  "items": [
    {
      "id": 15,
      "hubCode": "HUB8X7K2",
      "title": "Group Buy for iPhone 15",
      "status": "Open",
      "offerId": 3,
      "createdByUserId": 5,
      "governorateId": 1,
      "cityId": 5,
      "maxParticipants": 10,
      "currentParticipants": 4,
      "meetupLocation": "City Stars Mall",
      "meetupDate": "2025-12-15T18:00:00Z",
      "createdAt": "2025-12-01T10:30:00Z"
    }
  ],
  "total": 180,
  "page": 1,
  "pageSize": 20,
  "totalPages": 9
}
```

---

### 2.16 GET HUB DETAILS (Admin)

```http
GET /api/Admin/hubs/{hubCode}
```

**Response (200 OK):**
```json
{
  "hubCode": "HUB8X7K2",
  "title": "Group Buy for iPhone 15",
  "status": "Open",
  "offer": {
    "id": 3,
    "title": "iPhone 15 Pro Max - Great Deal",
    "status": "Active"
  },
  "creator": {
    "id": 5,
    "fullName": "Ahmed Mohamed",
    "email": "ahmed@example.com"
  },
  "maxParticipants": 10,
  "currentParticipants": 4,
  "meetupLocation": "City Stars Mall",
  "meetupDate": "2025-12-15T18:00:00Z",
  "notes": "Bring cash",
  "createdAt": "2025-12-01T10:30:00Z",
  "participants": [
    {
      "userId": 5,
      "fullName": "Ahmed Mohamed",
      "email": "ahmed@example.com",
      "profileImageUrl": "https://cdn.dealhub.com/users/5/avatar.jpg",
      "joinedAt": "2025-12-01T10:30:00Z",
      "status": "Active"
    }
  ],
  "recentMessages": [
    {
      "id": 150,
      "userId": 5,
      "senderName": "Ahmed Mohamed",
      "message": "Welcome everyone!",
      "sentAt": "2025-12-01T10:35:00Z"
    }
  ]
}
```

---

### 2.17 CHANGE HUB STATUS

```http
PUT /api/Admin/hubs/{hubCode}/status
```

**Request Body:**
```json
{ "status": "InProgress" }
```

**Valid Statuses:** `Open`, `InProgress`, `Completed`, `Cancelled`

**Response (200 OK):**
```json
{ "message": "Hub status changed to InProgress", "hubCode": "HUB8X7K2", "status": "InProgress" }
```

---

### 2.18 REMOVE PARTICIPANT (Admin)

```http
DELETE /api/Admin/hubs/{hubCode}/participants/{userId}
```

**Response (200 OK):**
```json
{
  "message": "Participant removed successfully",
  "hubCode": "HUB8X7K2",
  "userId": 8,
  "currentParticipants": 3
}
```

---

### 2.19 FORCE COMPLETE HUB

```http
PUT /api/Admin/hubs/{hubCode}/complete
```

**Response (200 OK):**
```json
{ "message": "Hub marked as completed", "hubCode": "HUB8X7K2", "status": "Completed" }
```

---

### 2.20 FORCE CANCEL HUB

```http
PUT /api/Admin/hubs/{hubCode}/cancel
```

**Request Body (optional):**
```json
{ "reason": "Fraudulent activity detected" }
```

**Response (200 OK):**
```json
{
  "message": "Hub cancelled",
  "hubCode": "HUB8X7K2",
  "status": "Cancelled",
  "reason": "Fraudulent activity detected"
}
```

---

### 2.21 DELETE HUB (Admin)

```http
DELETE /api/Admin/hubs/{hubCode}
```

**Response (200 OK):**
```json
{ "message": "Hub deleted successfully", "hubCode": "HUB8X7K2" }
```

---

## 📁 CATEGORY MANAGEMENT (Admin)

### 2.22 CREATE CATEGORY

```http
POST /api/Admin/categories
```

**Request Body:**
```json
{
  "nameAr": "إلكترونيات",
  "nameEn": "Electronics",
  "iconUrl": "https://cdn.dealhub.com/icons/electronics.svg",
  "isActive": true
}
```

**Response (201 Created):**
```json
{
  "id": 1,
  "nameAr": "إلكترونيات",
  "nameEn": "Electronics",
  "iconUrl": "https://cdn.dealhub.com/icons/electronics.svg",
  "isActive": true
}
```

---

### 2.23 GET CATEGORY

```http
GET /api/Admin/categories/{id}
```

**Response (200 OK):** Same as create response

---

### 2.24 UPDATE CATEGORY

```http
PUT /api/Admin/categories/{id}
```

**Request Body (all optional):**
```json
{
  "nameAr": "إلكترونيات وأجهزة",
  "nameEn": "Electronics & Devices",
  "iconUrl": "https://cdn.dealhub.com/icons/electronics-v2.svg",
  "isActive": true
}
```

**Response (200 OK):**
```json
{
  "message": "Category updated successfully",
  "id": 1,
  "nameAr": "إلكترونيات وأجهزة",
  "nameEn": "Electronics & Devices",
  "iconUrl": "https://cdn.dealhub.com/icons/electronics-v2.svg",
  "isActive": true
}
```

---

### 2.25 DELETE (DEACTIVATE) CATEGORY

```http
DELETE /api/Admin/categories/{id}
```

**Response (200 OK):**
```json
{ "message": "Category deactivated successfully", "id": 1 }
```

**Error:**
```json
{ "message": "Cannot delete category with active offers. Deactivate offers first." }
```

---

# 📡 SECTION 3: SIGNALR REAL-TIME

## Connection

```typescript
// Angular SignalR Setup
import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr';

const connection = new HubConnectionBuilder()
  .withUrl('https://localhost:7001/hubs/dealhub', {
    accessTokenFactory: () => this.authService.getToken()
  })
  .configureLogging(LogLevel.Information)
  .withAutomaticReconnect()
  .build();

await connection.start();
```

---

## Client → Server Methods

### 3.1 Join Hub Room

```typescript
await connection.invoke('JoinHub', 'HUB8X7K2');
```

### 3.2 Leave Hub Room

```typescript
await connection.invoke('LeaveHub', 'HUB8X7K2');
```

### 3.3 Start Typing

```typescript
await connection.invoke('StartTyping', 'HUB8X7K2');
```

### 3.4 Stop Typing

```typescript
await connection.invoke('StopTyping', 'HUB8X7K2');
```

### 3.5 Send Message (Direct)

```typescript
// Note: Use REST API POST /api/Hubs/{hubCode}/messages for persistence
await connection.invoke('SendMessage', 'HUB8X7K2', 'Hello everyone!');
```

---

## Server → Client Events

### 3.6 ReceiveMessage

Triggered when new message is sent.

```typescript
connection.on('ReceiveMessage', (message) => {
  console.log('New message:', message);
});
```

**Payload:**
```json
{
  "id": 152,
  "userId": 5,
  "userName": "Ahmed Mohamed",
  "profileImageUrl": "https://cdn.dealhub.com/users/5/avatar.jpg",
  "content": "Hello everyone!",
  "attachmentUrl": null,
  "sentAt": "2025-12-03T17:00:00Z",
  "type": "Text"
}
```

---

### 3.7 MessageEdited

```typescript
connection.on('MessageEdited', (message) => {
  console.log('Message edited:', message);
});
```

**Payload:**
```json
{
  "id": 152,
  "content": "Updated message",
  "editedAt": "2025-12-03T17:05:00Z"
}
```

---

### 3.8 MessageDeleted

```typescript
connection.on('MessageDeleted', (data) => {
  console.log('Message deleted:', data);
});
```

**Payload:**
```json
{ "messageId": 152 }
```

---

### 3.9 UserOnline

```typescript
connection.on('UserOnline', (data) => {
  console.log('User online:', data);
});
```

**Payload:**
```json
{
  "userId": 8,
  "userName": "Mohamed Hassan",
  "timestamp": "2025-12-03T17:00:00Z"
}
```

---

### 3.10 UserOffline

```typescript
connection.on('UserOffline', (data) => {
  console.log('User offline:', data);
});
```

**Payload:**
```json
{
  "userId": 8,
  "userName": "Mohamed Hassan",
  "timestamp": "2025-12-03T17:05:00Z"
}
```

---

### 3.11 UserTyping

```typescript
connection.on('UserTyping', (data) => {
  console.log('User typing:', data);
});
```

**Payload:**
```json
{
  "userId": 8,
  "userName": "Mohamed Hassan",
  "isTyping": true
}
```

---

### 3.12 ParticipantJoined

```typescript
connection.on('ParticipantJoined', (participant) => {
  console.log('New participant:', participant);
});
```

**Payload:**
```json
{
  "userId": 15,
  "userName": "Khaled Ibrahim",
  "profileImageUrl": null,
  "joinedAt": "2025-12-03T17:00:00Z"
}
```

---

### 3.13 ParticipantLeft

```typescript
connection.on('ParticipantLeft', (data) => {
  console.log('Participant left:', data);
});
```

**Payload:**
```json
{
  "userId": 15,
  "userName": "Khaled Ibrahim"
}
```

---

### 3.14 HubUpdated

```typescript
connection.on('HubUpdated', (hub) => {
  console.log('Hub updated:', hub);
});
```

**Payload:** Partial `HubDetailsDto`

---

### 3.15 ReceiveNotification (Personal)

Sent to user's personal group `user_{userId}`.

```typescript
connection.on('ReceiveNotification', (notification) => {
  console.log('Notification:', notification);
});
```

**Payload:**
```json
{
  "id": 101,
  "type": "HubInvitation",
  "title": "Hub Invitation",
  "message": "Ahmed invited you to join 'iPhone Group Buy'",
  "isRead": false,
  "createdAt": "2025-12-03T15:00:00Z",
  "actionUrl": "/hubs/HUB8X7K2"
}
```

---

# 📋 SECTION 4: ANGULAR MODELS

```typescript
// models/hub.models.ts

// Enums
export type HubStatus = 'Open' | 'InProgress' | 'Completed' | 'Cancelled';
export type ParticipantStatus = 'Pending' | 'Active' | 'Left' | 'Removed' | 'Rejected';
export type MessageType = 'Text' | 'Image' | 'File' | 'System';
export type NotificationType = 
  | 'HubInvitation' | 'HubJoined' | 'HubCompleted' | 'HubCancelled'
  | 'NewMessage' | 'OfferExpiring' | 'SubscriptionExpiring'
  | 'ParticipantLeft' | 'ParticipantRemoved' | 'System';

// Pagination
export interface PaginatedResult<T> {
  data: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

// Hub DTOs
export interface HubDto {
  id: number;
  offerId: number;
  offerTitle: string;
  hubCode: string;
  title: string;
  governorateId: number;
  cityId: number | null;
  maxParticipants: number;
  currentParticipants: number;
  status: HubStatus;
  isPrivate: boolean;
  governorateName: string;
  cityName: string | null;
  meetupDate: string | null;
  createdAt: string;
  createdByName: string;
}

export interface HubDetailsDto extends HubDto {
  meetupLocation: string | null;
  notes: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
  isUserParticipant: boolean;
  messageCount: number;
  participants: HubParticipantDto[];
  recentMessages: HubMessageDto[];
}

export interface MyHubDto {
  id: number;
  name: string;
  description: string | null;
  offerId: number;
  offerTitle: string;
  offerImageUrl: string | null;
  lastMessage: string | null;
  lastMessageSender: string | null;
  lastActivityTime: string;
  unreadCount: number;
  members: number;
  maxMembers: number;
  status: string;
  isOwner: boolean;
}

export interface HubParticipantDto {
  userId: number;
  userName: string;
  profileImageUrl: string | null;
  joinedAt: string | null;
  isOwner: boolean;
  status: ParticipantStatus;
}

export interface HubMessageDto {
  id: number;
  userId: number;
  userName: string;
  profileImageUrl: string | null;
  content: string;
  attachmentUrl: string | null;
  sentAt: string;
  editedAt: string | null;
  isEdited: boolean;
  type: MessageType;
  isOwnMessage: boolean;
}

// Request DTOs
export interface CreateHubDto {
  offerId: number;
  title: string;
  maxParticipants: number;
  isPrivate?: boolean;
  meetupLocation?: string;
  meetupDate?: string;
  notes?: string;
  governorateId: number;
  cityId?: number;
}

export interface UpdateHubDto {
  title?: string;
  maxParticipants?: number;
  isPrivate?: boolean;
  meetupLocation?: string;
  meetupDate?: string;
  notes?: string;
  governorateId?: number;
  cityId?: number;
}

export interface SendMessageDto {
  messageText: string;
  messageType: MessageType;
  attachmentUrl?: string;
}

export interface InviteUserDto {
  invitedUserId: number;
  invitationMessage?: string;
}

// Notification DTO
export interface NotificationDto {
  id: number;
  type: NotificationType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  actionUrl: string | null;
}

// Admin DTOs
export interface AdminDashboardDto {
  totalUsers: number;
  activeUsers: number;
  suspendedUsers: number;
  newUsersToday: number;
  newUsersThisWeek: number;
  newUsersThisMonth: number;
  totalOffers: number;
  activeOffers: number;
  draftOffers: number;
  expiredOffers: number;
  totalHubs: number;
  activeHubs: number;
  completedHubs: number;
  cancelledHubs: number;
  totalCategories: number;
  activeCategories: number;
}

export interface AdminUserDto {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  phoneNumber: string | null;
  profileImageUrl: string | null;
  role: string;
  status: string;
  emailConfirmed: boolean;
  isGoogleAccount: boolean;
  subscriptionTier: string;
  createdAt: string;
  lastLoginAt: string | null;
}
```

---

# ✅ ERROR HANDLING

| Status | Meaning | Handle |
|--------|---------|--------|
| 200 | Success | Process response |
| 201 | Created | Navigate to new resource |
| 204 | No Content | Success, no body |
| 400 | Bad Request | Show validation errors |
| 401 | Unauthorized | Redirect to login |
| 403 | Forbidden | Show "Access denied" |
| 404 | Not Found | Show "Not found" |
| 429 | Rate Limited | Show cooldown message |
| 500 | Server Error | Show generic error |

---

**Last Updated:** December 4, 2025
