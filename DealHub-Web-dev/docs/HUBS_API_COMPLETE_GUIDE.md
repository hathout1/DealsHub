# Hubs API - Complete Angular Integration Guide

## 📋 Overview

This document provides complete endpoint documentation with real JSON examples for Angular frontend integration.

**Base URL:** `https://localhost:7001/api/Hubs`  
**Authentication:** JWT Bearer Token (required for most endpoints)

---

## 🔐 Authentication Header

All authenticated endpoints require:
```http
Authorization: Bearer <your-jwt-token>
Content-Type: application/json
```

---

## 📡 Endpoints Reference

### 1. GET ALL HUBS (Public)

Browse available hubs with filters.

```
GET /api/Hubs
GET /api/Hubs?governorateId=1&cityId=5&pageNumber=1&pageSize=20
```

**Query Parameters:**
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| `searchTerm` | string | null | Search by title |
| `governorateId` | int | null | Filter by governorate |
| `cityId` | int | null | Filter by city |
| `offerId` | int | null | Filter by offer |
| `status` | string | null | Open, Full, Completed, Cancelled |
| `isPrivate` | bool | null | Filter private/public |
| `pageNumber` | int | 1 | Page number |
| `pageSize` | int | 20 | Items per page (max 50) |
| `sortBy` | string | CreatedAt | Field to sort by |
| `sortDirection` | string | desc | asc or desc |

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
    },
    {
      "id": 16,
      "offerId": 5,
      "offerTitle": "Samsung TV 55\" Bundle",
      "hubCode": "TVGROUP01",
      "title": "TV Buyers Group",
      "governorateId": 2,
      "cityId": null,
      "maxParticipants": 5,
      "currentParticipants": 5,
      "status": "Full",
      "isPrivate": false,
      "governorateName": "Alexandria",
      "cityName": null,
      "meetupDate": null,
      "createdAt": "2025-11-28T14:00:00Z",
      "createdByName": "Sara Ali"
    }
  ],
  "pageNumber": 1,
  "pageSize": 20,
  "totalCount": 45,
  "totalPages": 3
}
```

**Angular Service:**
```typescript
// hub.service.ts
getHubs(params: HubQueryParams): Observable<PaginatedResult<HubDto>> {
  let httpParams = new HttpParams();
  
  if (params.searchTerm) httpParams = httpParams.set('searchTerm', params.searchTerm);
  if (params.governorateId) httpParams = httpParams.set('governorateId', params.governorateId.toString());
  if (params.cityId) httpParams = httpParams.set('cityId', params.cityId.toString());
  if (params.offerId) httpParams = httpParams.set('offerId', params.offerId.toString());
  if (params.status) httpParams = httpParams.set('status', params.status);
  if (params.isPrivate !== undefined) httpParams = httpParams.set('isPrivate', params.isPrivate.toString());
  httpParams = httpParams.set('pageNumber', (params.pageNumber || 1).toString());
  httpParams = httpParams.set('pageSize', (params.pageSize || 20).toString());
  
  return this.http.get<PaginatedResult<HubDto>>(`${this.baseUrl}`, { params: httpParams });
}
```

---

### 2. SEARCH HUBS (Public)

Quick search by title or hub code.

```
GET /api/Hubs/search?q=iPhone&governorateId=1&page=1&pageSize=20
```

**Query Parameters:**
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `q` | string | ✅ | Search query |
| `offerId` | int | ❌ | Filter by offer |
| `governorateId` | int | ❌ | Filter by governorate |
| `page` | int | ❌ | Page (default: 1) |
| `pageSize` | int | ❌ | Page size (default: 20, max: 50) |

**Response (200 OK):** Same as Get All Hubs

**Error (400 Bad Request):**
```json
{
  "message": "Search query 'q' is required"
}
```

---

### 3. GET MY HUBS (Authenticated)

Get hubs the current user created or joined - for sidebar display.

```
GET /api/Hubs/my-hubs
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
    },
    {
      "id": 18,
      "name": "Laptop Bulk Purchase",
      "description": null,
      "offerId": 7,
      "offerTitle": "MacBook Air M3",
      "offerImageUrl": "https://cdn.dealhub.com/offers/7/main.jpg",
      "lastMessage": "Price confirmed at 45,000 EGP each",
      "lastMessageSender": "Admin",
      "lastActivityTime": "2025-12-03T10:00:00Z",
      "unreadCount": 0,
      "members": 5,
      "maxMembers": 5,
      "status": "Full",
      "isOwner": false
    }
  ],
  "pageNumber": 1,
  "pageSize": 20,
  "totalCount": 2,
  "totalPages": 1
}
```

**Angular Service:**
```typescript
getMyHubs(page = 1, pageSize = 20): Observable<PaginatedResult<MyHubDto>> {
  const params = new HttpParams()
    .set('page', page.toString())
    .set('pageSize', pageSize.toString());
    
  return this.http.get<PaginatedResult<MyHubDto>>(`${this.baseUrl}/my-hubs`, { params });
}
```

---

### 4. GET HUB DETAILS (Authenticated)

Get full hub details including participants and recent messages.

```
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
  "meetupLocation": "City Stars Mall, Nasr City - Food Court",
  "meetupDate": "2025-12-15T18:00:00Z",
  "notes": "Bring cash. We'll meet the supplier at 6 PM. Everyone needs to pay 55,000 EGP.",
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
    },
    {
      "userId": 8,
      "userName": "Mohamed Hassan",
      "profileImageUrl": "https://cdn.dealhub.com/users/8/avatar.jpg",
      "joinedAt": "2025-12-02T14:00:00Z",
      "isOwner": false,
      "status": "Active"
    },
    {
      "userId": 12,
      "userName": "Layla Ahmed",
      "profileImageUrl": null,
      "joinedAt": "2025-12-03T11:30:00Z",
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
    },
    {
      "id": 151,
      "userId": 5,
      "userName": "Sara Ali",
      "profileImageUrl": null,
      "content": "Great! When can we all meet?",
      "attachmentUrl": null,
      "sentAt": "2025-12-03T14:30:00Z",
      "editedAt": null,
      "isEdited": false,
      "type": "Text",
      "isOwnMessage": false
    }
  ]
}
```

**Error (404 Not Found):**
```json
{
  "message": "Hub not found"
}
```

**Angular Service:**
```typescript
getHubByCode(hubCode: string): Observable<HubDetailsDto> {
  return this.http.get<HubDetailsDto>(`${this.baseUrl}/${hubCode}`);
}
```

---

### 5. CREATE HUB (Authenticated)

Create a new hub for an offer.

```
POST /api/Hubs
```

**Request Body:**
```json
{
  "offerId": 3,
  "title": "Group Buy for iPhone 15",
  "maxParticipants": 10,
  "isPrivate": false,
  "meetupLocation": "City Stars Mall, Nasr City - Food Court",
  "meetupDate": "2025-12-15T18:00:00Z",
  "notes": "Looking for people to bulk buy iPhones. Price drops significantly at 10+ units.",
  "governorateId": 1,
  "cityId": 5
}
```

**⚠️ Important Notes:**
- `hubCode` is AUTO-GENERATED by the server (8 characters)
- `offerId` must be a valid existing offer
- `governorateId` is required
- `cityId` is optional
- `maxParticipants` must be between 2-50

**Response (201 Created):**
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
  "currentParticipants": 1,
  "status": "Open",
  "isPrivate": false,
  "meetupLocation": "City Stars Mall, Nasr City - Food Court",
  "meetupDate": "2025-12-15T18:00:00Z",
  "notes": "Looking for people to bulk buy iPhones. Price drops significantly at 10+ units.",
  "governorateName": "Cairo",
  "cityName": "Nasr City",
  "createdAt": "2025-12-03T16:00:00Z",
  "completedAt": null,
  "cancelledAt": null,
  "createdByName": "Ahmed Mohamed",
  "isUserParticipant": true,
  "messageCount": 0,
  "participants": [
    {
      "userId": 1,
      "userName": "Ahmed Mohamed",
      "profileImageUrl": "https://cdn.dealhub.com/users/1/avatar.jpg",
      "joinedAt": "2025-12-03T16:00:00Z",
      "isOwner": true,
      "status": "Active"
    }
  ],
  "recentMessages": []
}
```

**Error (400 Bad Request) - Validation:**
```json
{
  "type": "https://tools.ietf.org/html/rfc9110#section-15.5.1",
  "title": "One or more validation errors occurred.",
  "status": 400,
  "errors": {
    "Title": ["The Title field is required."],
    "MaxParticipants": ["The field MaxParticipants must be between 2 and 50."]
  }
}
```

**Error (400 Bad Request) - Rate Limit:**
```json
{
  "message": "Hub creation rate limit exceeded. Free users can create one hub per 24 hours. Next available: 2025-12-04T16:00:00Z"
}
```

**Angular Service:**
```typescript
createHub(dto: CreateHubDto): Observable<HubDetailsDto> {
  return this.http.post<HubDetailsDto>(this.baseUrl, dto);
}

// Component usage
createHub(): void {
  const dto: CreateHubDto = {
    offerId: this.selectedOffer.id,
    title: this.form.value.title,
    maxParticipants: this.form.value.maxParticipants,
    isPrivate: this.form.value.isPrivate,
    meetupLocation: this.form.value.meetupLocation,
    meetupDate: this.form.value.meetupDate,
    notes: this.form.value.notes,
    governorateId: this.user.governorateId,
    cityId: this.user.cityId
  };
  
  this.hubService.createHub(dto).subscribe({
    next: (hub) => {
      this.toast.success(`Hub created! Code: ${hub.hubCode}`);
      this.router.navigate(['/hubs', hub.hubCode]);
    },
    error: (err) => {
      if (err.error?.message?.includes('rate limit')) {
        this.toast.error('You can only create one hub per day');
      } else {
        this.toast.error('Failed to create hub');
      }
    }
  });
}
```

---

### 6. UPDATE HUB (Owner Only)

Update hub details. Only the hub creator can update.

```
PUT /api/Hubs/{hubCode}
PUT /api/Hubs/HUB8X7K2
```

**Request Body (all fields optional):**
```json
{
  "title": "iPhone 15 Pro - Updated Group Buy",
  "maxParticipants": 15,
  "isPrivate": true,
  "meetupLocation": "Mall of Arabia - Main Entrance",
  "meetupDate": "2025-12-20T17:00:00Z",
  "notes": "Updated: Meeting location changed to Mall of Arabia",
  "governorateId": 1,
  "cityId": 10
}
```

**Response (200 OK):** Full `HubDetailsDto` with updated values

**Error (403 Forbidden):**
```json
{
  "message": "Only the hub creator can update this hub"
}
```

---

### 7. DELETE HUB (Owner Only)

Delete a hub. Only the hub creator can delete.

```
DELETE /api/Hubs/{hubCode}
DELETE /api/Hubs/HUB8X7K2
```

**Response (204 No Content):** Empty body

**Error (403 Forbidden):**
```json
{
  "message": "Only the hub creator can delete this hub"
}
```

---

### 8. JOIN HUB (Authenticated)

Join an existing hub.

```
POST /api/Hubs/{hubCode}/join
POST /api/Hubs/HUB8X7K2/join
```

**Request Body:** None (empty)

**Response (200 OK):** Full `HubDetailsDto`

**Error (400 Bad Request) - Hub Full:**
```json
{
  "message": "Hub is full"
}
```

**Error (400 Bad Request) - Already Member:**
```json
{
  "message": "You are already a member of this hub"
}
```

**Error (400 Bad Request) - Private Hub:**
```json
{
  "message": "This is a private hub. You need an invitation to join."
}
```

**Angular Service:**
```typescript
joinHub(hubCode: string): Observable<HubDetailsDto> {
  return this.http.post<HubDetailsDto>(`${this.baseUrl}/${hubCode}/join`, {});
}
```

---

### 9. LEAVE HUB (Authenticated)

Leave a hub you've joined.

```
POST /api/Hubs/{hubCode}/leave
POST /api/Hubs/HUB8X7K2/leave
```

**Request Body:** None

**Response (204 No Content):** Empty body

**Error (400 Bad Request) - Owner Cannot Leave:**
```json
{
  "message": "Hub owner cannot leave. Transfer ownership or delete the hub."
}
```

**Error (400 Bad Request) - Not a Member:**
```json
{
  "message": "You are not a member of this hub"
}
```

---

### 10. GET PARTICIPANTS (Authenticated)

Get all participants in a hub.

```
GET /api/Hubs/{hubCode}/participants
GET /api/Hubs/HUB8X7K2/participants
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
  },
  {
    "userId": 8,
    "userName": "Mohamed Hassan",
    "profileImageUrl": "https://cdn.dealhub.com/users/8/avatar.jpg",
    "joinedAt": "2025-12-02T14:00:00Z",
    "isOwner": false,
    "status": "Active"
  }
]
```

---

### 11. INVITE USER (Authenticated)

Invite a user to join your hub.

```
POST /api/Hubs/{hubCode}/invite
POST /api/Hubs/HUB8X7K2/invite
```

**Request Body:**
```json
{
  "invitedUserId": 15,
  "invitationMessage": "Hey! I'm organizing a group buy for iPhones. Want to join us?"
}
```

**Response (200 OK):**
```json
{
  "message": "Invitation sent successfully"
}
```

**Error (400 Bad Request):**
```json
{
  "message": "User is already a member of this hub"
}
```

---

### 12. GET PENDING PARTICIPANTS (Owner Only)

Get pending join requests for private hubs.

```
GET /api/Hubs/{hubCode}/participants/pending
GET /api/Hubs/HUB8X7K2/participants/pending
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
  },
  {
    "userId": 25,
    "userName": "Nour Ahmed",
    "profileImageUrl": "https://cdn.dealhub.com/users/25/avatar.jpg",
    "joinedAt": null,
    "isOwner": false,
    "status": "Pending"
  }
]
```

---

### 13. APPROVE PARTICIPANT (Owner Only)

Approve a pending join request.

```
POST /api/Hubs/{hubCode}/participants/{participantUserId}/approve
POST /api/Hubs/HUB8X7K2/participants/20/approve
```

**Request Body:** None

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

### 14. REJECT PARTICIPANT (Owner Only)

Reject a pending join request.

```
POST /api/Hubs/{hubCode}/participants/{participantUserId}/reject
POST /api/Hubs/HUB8X7K2/participants/25/reject
```

**Request Body (optional):**
```json
{
  "reason": "Hub is intended for Cairo residents only"
}
```

**Response (200 OK):**
```json
{
  "message": "Participant request rejected"
}
```

---

### 15. REMOVE PARTICIPANT (Owner Only)

Kick an active participant from the hub.

```
POST /api/Hubs/{hubCode}/participants/{participantUserId}/remove
POST /api/Hubs/HUB8X7K2/participants/8/remove
```

**Request Body (optional):**
```json
{
  "reason": "User was inactive and unresponsive"
}
```

**Response (200 OK):**
```json
{
  "message": "Participant removed from hub"
}
```

---

### 16. GET MESSAGES (Participant Only)

Get hub messages. Only active participants can view.

```
GET /api/Hubs/{hubCode}/messages
GET /api/Hubs/HUB8X7K2/messages?page=1&pageSize=50
GET /api/Hubs/HUB8X7K2/messages?before=2025-12-03T14:00:00Z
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
      "content": "Welcome everyone! Let's coordinate our group purchase.",
      "attachmentUrl": null,
      "sentAt": "2025-12-01T10:35:00Z",
      "editedAt": null,
      "isEdited": false,
      "type": "Text",
      "isOwnMessage": true
    },
    {
      "id": 146,
      "userId": 5,
      "userName": "Sara Ali",
      "profileImageUrl": null,
      "content": "Thanks for organizing this! How many people do we need?",
      "attachmentUrl": null,
      "sentAt": "2025-12-02T09:20:00Z",
      "editedAt": null,
      "isEdited": false,
      "type": "Text",
      "isOwnMessage": false
    },
    {
      "id": 147,
      "userId": 1,
      "userName": "Ahmed Mohamed",
      "profileImageUrl": "https://cdn.dealhub.com/users/1/avatar.jpg",
      "content": "We need at least 10 people for the discount",
      "attachmentUrl": null,
      "sentAt": "2025-12-02T09:25:00Z",
      "editedAt": "2025-12-02T09:26:00Z",
      "isEdited": true,
      "type": "Text",
      "isOwnMessage": true
    },
    {
      "id": 148,
      "userId": 8,
      "userName": "Mohamed Hassan",
      "profileImageUrl": "https://cdn.dealhub.com/users/8/avatar.jpg",
      "content": "Here's the price list from the supplier",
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

**Error (403 Forbidden):**
```json
{
  "message": "You must be an active participant to view messages"
}
```

**Angular Service:**
```typescript
getMessages(hubCode: string, page = 1, pageSize = 50, before?: Date): Observable<PaginatedResult<HubMessageDto>> {
  let params = new HttpParams()
    .set('page', page.toString())
    .set('pageSize', pageSize.toString());
    
  if (before) {
    params = params.set('before', before.toISOString());
  }
  
  return this.http.get<PaginatedResult<HubMessageDto>>(`${this.baseUrl}/${hubCode}/messages`, { params });
}
```

---

### 17. SEND MESSAGE (Participant Only)

Send a message in the hub.

```
POST /api/Hubs/{hubCode}/messages
POST /api/Hubs/HUB8X7K2/messages
```

**Request Body:**
```json
{
  "messageText": "The supplier confirmed our meeting for Saturday!",
  "messageType": "Text",
  "attachmentUrl": null
}
```

**Message Types:**
- `0` or `"Text"` - Regular text message
- `1` or `"Image"` - Image attachment
- `2` or `"File"` - File attachment
- `3` or `"System"` - System message (auto-generated)

**Example with Attachment:**
```json
{
  "messageText": "Here's the invoice for the group purchase",
  "messageType": "File",
  "attachmentUrl": "https://cdn.dealhub.com/uploads/invoice-dec2025.pdf"
}
```

**Response (201 Created):**
```json
{
  "id": 152,
  "userId": 1,
  "userName": "Ahmed Mohamed",
  "profileImageUrl": "https://cdn.dealhub.com/users/1/avatar.jpg",
  "content": "The supplier confirmed our meeting for Saturday!",
  "attachmentUrl": null,
  "sentAt": "2025-12-03T17:00:00Z",
  "editedAt": null,
  "isEdited": false,
  "type": "Text",
  "isOwnMessage": true
}
```

**Angular Service:**
```typescript
sendMessage(hubCode: string, message: SendMessageDto): Observable<HubMessageDto> {
  return this.http.post<HubMessageDto>(`${this.baseUrl}/${hubCode}/messages`, message);
}

// Component usage
sendMessage(): void {
  const dto: SendMessageDto = {
    messageText: this.messageInput,
    messageType: 'Text',
    attachmentUrl: null
  };
  
  this.hubService.sendMessage(this.hubCode, dto).subscribe({
    next: (message) => {
      this.messages.push(message);
      this.messageInput = '';
    },
    error: (err) => this.toast.error('Failed to send message')
  });
}
```

---

### 18. EDIT MESSAGE (Own Messages Only)

Edit your own message.

```
PUT /api/Hubs/{hubCode}/messages/{messageId}
PUT /api/Hubs/HUB8X7K2/messages/152
```

**Request Body:**
```json
{
  "messageText": "The supplier confirmed our meeting for Saturday at 5 PM! (Updated)"
}
```

**Response (200 OK):**
```json
{
  "id": 152,
  "userId": 1,
  "userName": "Ahmed Mohamed",
  "profileImageUrl": "https://cdn.dealhub.com/users/1/avatar.jpg",
  "content": "The supplier confirmed our meeting for Saturday at 5 PM! (Updated)",
  "attachmentUrl": null,
  "sentAt": "2025-12-03T17:00:00Z",
  "editedAt": "2025-12-03T17:05:00Z",
  "isEdited": true,
  "type": "Text",
  "isOwnMessage": true
}
```

**Error (403 Forbidden):**
```json
{
  "message": "You can only edit your own messages"
}
```

---

### 19. DELETE MESSAGE (Own or Owner)

Delete a message. Users can delete their own messages, hub owner can delete any message.

```
DELETE /api/Hubs/{hubCode}/messages/{messageId}
DELETE /api/Hubs/HUB8X7K2/messages/152
```

**Response (204 No Content):** Empty body

**Error (403 Forbidden):**
```json
{
  "message": "You can only delete your own messages unless you are the hub owner"
}
```

---

## 📱 Complete Angular Integration Example

### Models

```typescript
// models/hub.models.ts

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

export interface CreateHubDto {
  offerId: number;
  title: string;
  maxParticipants: number;
  isPrivate: boolean;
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

export interface PaginatedResult<T> {
  data: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export type HubStatus = 'Open' | 'Full' | 'Completed' | 'Cancelled';
export type ParticipantStatus = 'Pending' | 'Active' | 'Left' | 'Kicked';
export type MessageType = 'Text' | 'Image' | 'File' | 'System';
```

### Service

```typescript
// services/hub.service.ts

import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import * as Models from '../models/hub.models';

@Injectable({ providedIn: 'root' })
export class HubService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/Hubs`;

  // ==================== BROWSE ====================
  
  getHubs(params?: {
    searchTerm?: string;
    governorateId?: number;
    cityId?: number;
    offerId?: number;
    status?: string;
    isPrivate?: boolean;
    pageNumber?: number;
    pageSize?: number;
    sortBy?: string;
    sortDirection?: string;
  }): Observable<Models.PaginatedResult<Models.HubDto>> {
    let httpParams = new HttpParams();
    
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }
    
    return this.http.get<Models.PaginatedResult<Models.HubDto>>(this.baseUrl, { params: httpParams });
  }

  searchHubs(q: string, filters?: {
    offerId?: number;
    governorateId?: number;
    page?: number;
    pageSize?: number;
  }): Observable<Models.PaginatedResult<Models.HubDto>> {
    let params = new HttpParams().set('q', q);
    
    if (filters) {
      if (filters.offerId) params = params.set('offerId', filters.offerId.toString());
      if (filters.governorateId) params = params.set('governorateId', filters.governorateId.toString());
      if (filters.page) params = params.set('page', filters.page.toString());
      if (filters.pageSize) params = params.set('pageSize', filters.pageSize.toString());
    }
    
    return this.http.get<Models.PaginatedResult<Models.HubDto>>(`${this.baseUrl}/search`, { params });
  }

  getMyHubs(page = 1, pageSize = 20): Observable<Models.PaginatedResult<Models.MyHubDto>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());
    return this.http.get<Models.PaginatedResult<Models.MyHubDto>>(`${this.baseUrl}/my-hubs`, { params });
  }

  getHubByCode(hubCode: string): Observable<Models.HubDetailsDto> {
    return this.http.get<Models.HubDetailsDto>(`${this.baseUrl}/${hubCode}`);
  }

  // ==================== CRUD ====================

  createHub(dto: Models.CreateHubDto): Observable<Models.HubDetailsDto> {
    return this.http.post<Models.HubDetailsDto>(this.baseUrl, dto);
  }

  updateHub(hubCode: string, dto: Models.UpdateHubDto): Observable<Models.HubDetailsDto> {
    return this.http.put<Models.HubDetailsDto>(`${this.baseUrl}/${hubCode}`, dto);
  }

  deleteHub(hubCode: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${hubCode}`);
  }

  // ==================== MEMBERSHIP ====================

  joinHub(hubCode: string): Observable<Models.HubDetailsDto> {
    return this.http.post<Models.HubDetailsDto>(`${this.baseUrl}/${hubCode}/join`, {});
  }

  leaveHub(hubCode: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${hubCode}/leave`, {});
  }

  // ==================== PARTICIPANTS ====================

  getParticipants(hubCode: string): Observable<Models.HubParticipantDto[]> {
    return this.http.get<Models.HubParticipantDto[]>(`${this.baseUrl}/${hubCode}/participants`);
  }

  getPendingParticipants(hubCode: string): Observable<Models.HubParticipantDto[]> {
    return this.http.get<Models.HubParticipantDto[]>(`${this.baseUrl}/${hubCode}/participants/pending`);
  }

  inviteUser(hubCode: string, dto: Models.InviteUserDto): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/${hubCode}/invite`, dto);
  }

  approveParticipant(hubCode: string, userId: number): Observable<Models.HubParticipantDto> {
    return this.http.post<Models.HubParticipantDto>(
      `${this.baseUrl}/${hubCode}/participants/${userId}/approve`, {}
    );
  }

  rejectParticipant(hubCode: string, userId: number, reason?: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.baseUrl}/${hubCode}/participants/${userId}/reject`,
      reason ? { reason } : {}
    );
  }

  removeParticipant(hubCode: string, userId: number, reason?: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.baseUrl}/${hubCode}/participants/${userId}/remove`,
      reason ? { reason } : {}
    );
  }

  // ==================== MESSAGES ====================

  getMessages(hubCode: string, options?: {
    page?: number;
    pageSize?: number;
    before?: Date;
  }): Observable<Models.PaginatedResult<Models.HubMessageDto>> {
    let params = new HttpParams();
    
    if (options) {
      if (options.page) params = params.set('page', options.page.toString());
      if (options.pageSize) params = params.set('pageSize', options.pageSize.toString());
      if (options.before) params = params.set('before', options.before.toISOString());
    }
    
    return this.http.get<Models.PaginatedResult<Models.HubMessageDto>>(
      `${this.baseUrl}/${hubCode}/messages`, { params }
    );
  }

  sendMessage(hubCode: string, dto: Models.SendMessageDto): Observable<Models.HubMessageDto> {
    return this.http.post<Models.HubMessageDto>(`${this.baseUrl}/${hubCode}/messages`, dto);
  }

  editMessage(hubCode: string, messageId: number, messageText: string): Observable<Models.HubMessageDto> {
    return this.http.put<Models.HubMessageDto>(
      `${this.baseUrl}/${hubCode}/messages/${messageId}`,
      { messageText }
    );
  }

  deleteMessage(hubCode: string, messageId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${hubCode}/messages/${messageId}`);
  }
}
```

---

## 🔄 Real User Flow Example

### Flow 1: User Creates a Hub

```typescript
// Step 1: User browses offers and finds one they like
// Step 2: User clicks "Create Hub" on the offer page

// offer-detail.component.ts
onCreateHub(): void {
  // Open create hub modal/page with pre-selected offer
  this.router.navigate(['/hubs/create'], {
    queryParams: { offerId: this.offer.id }
  });
}

// hub-create.component.ts
ngOnInit(): void {
  const offerId = this.route.snapshot.queryParams['offerId'];
  if (offerId) {
    this.selectedOfferId = +offerId;
    this.loadOfferDetails(this.selectedOfferId);
  }
  this.loadGovernorates();
}

onSubmit(): void {
  if (this.form.invalid) return;
  
  this.loading = true;
  
  const dto: CreateHubDto = {
    offerId: this.selectedOfferId,
    title: this.form.value.title,
    maxParticipants: this.form.value.maxParticipants,
    isPrivate: this.form.value.isPrivate,
    meetupLocation: this.form.value.meetupLocation || undefined,
    meetupDate: this.form.value.meetupDate || undefined,
    notes: this.form.value.notes || undefined,
    governorateId: this.form.value.governorateId,
    cityId: this.form.value.cityId || undefined
  };
  
  this.hubService.createHub(dto).subscribe({
    next: (hub) => {
      this.toast.success(`Hub created successfully! Code: ${hub.hubCode}`);
      this.router.navigate(['/hubs', hub.hubCode]);
    },
    error: (err) => {
      this.loading = false;
      
      if (err.status === 400 && err.error?.message?.includes('rate limit')) {
        // Extract next available time from error
        const match = err.error.message.match(/Next available: (.+)/);
        const nextTime = match ? new Date(match[1]).toLocaleString() : 'tomorrow';
        this.toast.error(`Hub creation limit reached. Try again ${nextTime}`);
      } else if (err.status === 400) {
        this.toast.error(err.error?.message || 'Invalid hub data');
      } else {
        this.toast.error('Failed to create hub. Please try again.');
      }
    }
  });
}
```

### Flow 2: User Joins a Hub

```typescript
// hub-list.component.ts - User browses available hubs
loadHubs(): void {
  this.loading = true;
  
  this.hubService.getHubs({
    governorateId: this.selectedGovernorate,
    cityId: this.selectedCity,
    status: 'Open',
    pageNumber: this.currentPage,
    pageSize: 12
  }).subscribe({
    next: (result) => {
      this.hubs = result.data;
      this.totalPages = result.totalPages;
      this.loading = false;
    },
    error: () => {
      this.toast.error('Failed to load hubs');
      this.loading = false;
    }
  });
}

// hub-card.component.ts - User clicks "Join Hub"
onJoinHub(event: Event): void {
  event.stopPropagation();
  
  if (this.hub.isPrivate) {
    this.toast.info('This is a private hub. A join request will be sent.');
  }
  
  this.joining = true;
  
  this.hubService.joinHub(this.hub.hubCode).subscribe({
    next: (hubDetails) => {
      this.toast.success('Successfully joined the hub!');
      this.router.navigate(['/hubs', this.hub.hubCode]);
    },
    error: (err) => {
      this.joining = false;
      
      if (err.status === 400) {
        if (err.error?.message?.includes('full')) {
          this.toast.warning('This hub is already full');
        } else if (err.error?.message?.includes('already a member')) {
          this.toast.info('You are already in this hub');
          this.router.navigate(['/hubs', this.hub.hubCode]);
        } else if (err.error?.message?.includes('private')) {
          this.toast.info('Join request sent to hub owner');
        } else {
          this.toast.error(err.error?.message || 'Cannot join this hub');
        }
      } else {
        this.toast.error('Failed to join hub');
      }
    }
  });
}
```

### Flow 3: User Chats in Hub

```typescript
// hub-chat.component.ts
ngOnInit(): void {
  this.hubCode = this.route.snapshot.params['hubCode'];
  this.loadHubDetails();
  this.loadMessages();
  this.setupSignalR();
}

loadMessages(): void {
  this.loadingMessages = true;
  
  this.hubService.getMessages(this.hubCode, {
    page: 1,
    pageSize: 50
  }).subscribe({
    next: (result) => {
      this.messages = result.data.reverse(); // Oldest first
      this.loadingMessages = false;
      this.scrollToBottom();
    },
    error: (err) => {
      this.loadingMessages = false;
      if (err.status === 403) {
        this.toast.error('You are not a member of this hub');
        this.router.navigate(['/hubs']);
      }
    }
  });
}

sendMessage(): void {
  const text = this.messageInput.trim();
  if (!text) return;
  
  this.sending = true;
  
  const dto: SendMessageDto = {
    messageText: text,
    messageType: 'Text',
    attachmentUrl: undefined
  };
  
  this.hubService.sendMessage(this.hubCode, dto).subscribe({
    next: (message) => {
      this.messages.push(message);
      this.messageInput = '';
      this.sending = false;
      this.scrollToBottom();
    },
    error: () => {
      this.sending = false;
      this.toast.error('Failed to send message');
    }
  });
}

// Load older messages when scrolling up
loadOlderMessages(): void {
  if (this.loadingMore || !this.hasMoreMessages) return;
  
  this.loadingMore = true;
  const oldestMessage = this.messages[0];
  
  this.hubService.getMessages(this.hubCode, {
    before: new Date(oldestMessage.sentAt),
    pageSize: 50
  }).subscribe({
    next: (result) => {
      if (result.data.length === 0) {
        this.hasMoreMessages = false;
      } else {
        this.messages = [...result.data.reverse(), ...this.messages];
      }
      this.loadingMore = false;
    },
    error: () => {
      this.loadingMore = false;
    }
  });
}
```

---

## ⚠️ Error Handling Reference

| Status | Meaning | Common Causes |
|--------|---------|---------------|
| 400 | Bad Request | Validation error, rate limit, invalid state |
| 401 | Unauthorized | Token expired, not logged in |
| 403 | Forbidden | Not owner, not participant |
| 404 | Not Found | Hub/message doesn't exist |
| 500 | Server Error | Backend bug, database error |

---

**Last Updated:** December 3, 2025
