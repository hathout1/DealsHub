# Backend Notification System - Complete Implementation Guide

> **✅ BACKEND IMPLEMENTED:** All notification endpoints and SignalR events are now implemented!
> **All endpoints are lowercase** (e.g., `/api/notifications` not `/api/Notifications`)

---

## 🎯 Implementation Status

### REST API Endpoints - ✅ ALL IMPLEMENTED

| Endpoint                                  | Status  | Notes                             |
| ----------------------------------------- | ------- | --------------------------------- |
| `GET /api/notifications`                  | ✅ Done | Returns list of notifications     |
| `GET /api/notifications/unread-count`     | ✅ Done | Returns `{ count: N }`            |
| `POST /api/notifications/{id}/read`       | ✅ Done | Marks as read                     |
| `POST /api/notifications/read-all`        | ✅ Done | Marks all as read                 |
| `DELETE /api/notifications/{id}`          | ✅ Done | Deletes notification              |
| `GET /api/notifications/pending-requests` | ✅ Done | Returns pending hub join requests |

### SignalR Events - ✅ ALL IMPLEMENTED

| Event               | Status  | Notes                                                      |
| ------------------- | ------- | ---------------------------------------------------------- |
| `NewNotification`   | ✅ Done | Use `IHubNotificationService.SendNewNotificationAsync()`   |
| `UnreadCountUpdate` | ✅ Done | Use `IHubNotificationService.SendUnreadCountUpdateAsync()` |
| `JoinRequest`       | ✅ Done | Auto-sent when user requests to join private hub           |
| `JoinApproved`      | ✅ Done | Auto-sent when owner approves                              |
| `JoinRejected`      | ✅ Done | Auto-sent when owner rejects                               |
| `RemovedFromHub`    | ✅ Done | Auto-sent when owner removes user                          |

---

## 📋 Table of Contents

1. [Database Models](#1-database-models)
2. [REST API Endpoints](#2-rest-api-endpoints)
3. [SignalR Real-Time Events](#3-signalr-real-time-events)
4. [DTOs Required](#4-dtos-required)
5. [Business Logic](#5-business-logic)
6. [Implementation Priority](#6-implementation-priority)

---

## 1. Database Models

### Notification Entity

```csharp
public class Notification
{
    public int Id { get; set; }
    public int UserId { get; set; }  // Recipient
    public User User { get; set; }

    public NotificationType Type { get; set; }
    public string Title { get; set; }
    public string Message { get; set; }
    public bool IsRead { get; set; } = false;

    // Related entity for navigation
    public int? RelatedEntityId { get; set; }
    public RelatedEntityType? RelatedEntityType { get; set; }
    public string? ActionUrl { get; set; }  // e.g., "/hub/ABC123"

    // Sender info (optional - for social notifications)
    public int? SenderId { get; set; }
    public User? Sender { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public enum NotificationType
{
    HubRequest = 0,    // Someone wants to join your hub
    OfferUpdate = 1,   // Offer status changed
    System = 2         // System notification
}

public enum RelatedEntityType
{
    HubRequest = 0,
    Offer = 1,
    Hub = 2
}
```

---

## 2. REST API Endpoints

### 2.1 Get Unread Count

```
GET /api/notifications/unread-count
Authorization: Bearer {token}
```

**Response:**

```json
{
  "count": 5
}
```

---

### 2.2 Get All Notifications (Paginated)

```
GET /api/notifications?page=1&pageSize=20&unreadOnly=false
Authorization: Bearer {token}
```

**Query Parameters:**
| Parameter | Type | Default | Description |
|--------------|---------|---------|--------------------------------|
| page | int | 1 | Page number |
| pageSize | int | 20 | Items per page (max 50) |
| unreadOnly | bool | false | Filter to unread only |

**Response:**

```json
{
  "items": [
    {
      "id": 1,
      "type": "HubRequest",
      "title": "New Join Request",
      "message": "John Doe wants to join your hub 'Investors Group'",
      "isRead": false,
      "relatedEntityId": 5,
      "relatedEntityType": "Hub",
      "actionUrl": "/hub/ABC123",
      "createdAt": "2024-12-04T10:30:00Z",
      "sender": {
        "id": 42,
        "fullName": "John Doe",
        "profilePhotoUrl": "https://example.com/photos/42.jpg"
      }
    }
  ],
  "totalCount": 15,
  "unreadCount": 5,
  "page": 1,
  "pageSize": 20,
  "totalPages": 1
}
```

---

### 2.3 Mark Single Notification as Read

```
POST /api/notifications/{id}/read
Authorization: Bearer {token}
```

**Response:**

```json
{
  "success": true,
  "message": "Notification marked as read"
}
```

---

### 2.4 Mark All Notifications as Read

```
POST /api/notifications/read-all
Authorization: Bearer {token}
```

**Response:**

```json
{
  "success": true,
  "message": "All notifications marked as read",
  "count": 5
}
```

---

### 2.5 Delete Notification

```
DELETE /api/notifications/{id}
Authorization: Bearer {token}
```

**Response:** `204 No Content`

---

### 2.6 Get Pending Hub Requests (Hub Owner Only)

> **Note:** This should return ALL pending requests across ALL hubs owned by the current user.

```
GET /api/notifications/pending-requests?page=1&pageSize=20
Authorization: Bearer {token}
```

**Response:**

```json
{
  "items": [
    {
      "id": 101,
      "userId": 42,
      "userName": "John Doe",
      "userEmail": "john@example.com",
      "userAvatar": "JD",
      "hubId": 5,
      "hubName": "Investors Group",
      "offerId": 10,
      "offerTitle": "Premium Property Deal",
      "requestedAt": "2024-12-04T09:00:00Z",
      "message": "I'm interested in joining your investment group"
    }
  ],
  "totalCount": 3,
  "pageNumber": 1,
  "pageSize": 20,
  "totalPages": 1,
  "hasNextPage": false,
  "hasPreviousPage": false
}
```

---

## 3. SignalR Real-Time Events

### Hub Connection Setup

The frontend connects to SignalR at:

```
wss://localhost:7068/hubs/dealhub
```

With JWT authentication in header.

---

### 3.1 New Notification (Server → Client)

When a new notification is created, broadcast to the recipient:

```csharp
// In NotificationService after creating notification
await _hubContext.Clients.User(userId.ToString())
    .SendAsync("NewNotification", new {
        id = notification.Id,
        type = notification.Type.ToString(),  // "HubRequest", "OfferUpdate", "System"
        title = notification.Title,
        message = notification.Message,
        isRead = false,
        relatedEntityId = notification.RelatedEntityId,
        relatedEntityType = notification.RelatedEntityType?.ToString(),
        actionUrl = notification.ActionUrl,
        createdAt = notification.CreatedAt,
        sender = notification.Sender != null ? new {
            id = notification.Sender.Id,
            fullName = notification.Sender.FullName,
            profilePhotoUrl = notification.Sender.ProfilePhotoUrl
        } : null
    });
```

**Frontend listens for:**

```typescript
connection.on('NewNotification', (notification) => { ... });
```

---

### 3.2 Join Request (Server → Hub Owner)

When someone requests to join a hub, notify the owner:

```csharp
// When POST /api/hubs/{hubCode}/join is called
await _hubContext.Clients.User(hubOwnerId.ToString())
    .SendAsync("JoinRequest", new {
        hubCode = hub.HubCode,
        requesterId = currentUser.Id,
        requesterName = currentUser.FullName,
        timestamp = DateTime.UtcNow.ToString("o")
    });
```

**Frontend expects:**

```typescript
interface SignalRJoinRequest {
  hubCode: string;
  requesterId: number;
  requesterName: string;
  timestamp: string;
}
```

---

### 3.3 Join Approved (Server → Requester)

When hub owner approves a join request:

```csharp
// When POST /api/hubs/{hubCode}/participants/{userId}/approve is called
await _hubContext.Clients.User(requesterId.ToString())
    .SendAsync("JoinApproved", new {
        hubCode = hub.HubCode,
        hubTitle = hub.Title,
        message = $"Your request to join '{hub.Title}' has been approved!",
        timestamp = DateTime.UtcNow.ToString("o")
    });
```

**Frontend expects:**

```typescript
interface SignalRJoinApproved {
  hubCode: string;
  hubTitle: string;
  message: string;
  timestamp: string;
}
```

---

### 3.4 Join Rejected (Server → Requester)

When hub owner rejects a join request:

```csharp
// When POST /api/hubs/{hubCode}/participants/{userId}/reject is called
await _hubContext.Clients.User(requesterId.ToString())
    .SendAsync("JoinRejected", new {
        hubCode = hub.HubCode,
        hubTitle = hub.Title,
        reason = dto.Reason,  // Optional reason
        message = $"Your request to join '{hub.Title}' was declined",
        timestamp = DateTime.UtcNow.ToString("o")
    });
```

**Frontend expects:**

```typescript
interface SignalRJoinRejected {
  hubCode: string;
  hubTitle: string;
  reason?: string;
  message: string;
  timestamp: string;
}
```

---

### 3.5 Removed From Hub (Server → Removed User)

When hub owner removes a participant:

```csharp
// When POST /api/hubs/{hubCode}/participants/{userId}/remove is called
await _hubContext.Clients.User(removedUserId.ToString())
    .SendAsync("RemovedFromHub", new {
        hubCode = hub.HubCode,
        hubTitle = hub.Title,
        reason = dto.Reason,  // Optional reason
        message = $"You have been removed from '{hub.Title}'",
        timestamp = DateTime.UtcNow.ToString("o")
    });
```

**Frontend expects:**

```typescript
interface SignalRRemovedFromHub {
  hubCode: string;
  hubTitle: string;
  reason?: string;
  message: string;
  timestamp: string;
}
```

---

### 3.6 Unread Count Update (Server → Client)

Whenever notification count changes:

```csharp
await _hubContext.Clients.User(userId.ToString())
    .SendAsync("UnreadCountUpdate", new {
        count = await GetUnreadCountAsync(userId)
    });
```

---

## 4. DTOs Required

### NotificationDto

```csharp
public class NotificationDto
{
    public int Id { get; set; }
    public string Type { get; set; }  // "HubRequest", "OfferUpdate", "System"
    public string Title { get; set; }
    public string Message { get; set; }
    public bool IsRead { get; set; }
    public int? RelatedEntityId { get; set; }
    public string? RelatedEntityType { get; set; }  // "HubRequest", "Offer", "Hub"
    public string? ActionUrl { get; set; }
    public DateTime CreatedAt { get; set; }
    public SenderDto? Sender { get; set; }
}

public class SenderDto
{
    public int Id { get; set; }
    public string FullName { get; set; }
    public string? ProfilePhotoUrl { get; set; }
}
```

### NotificationListResponse

```csharp
public class NotificationListResponse
{
    public List<NotificationDto> Items { get; set; }
    public int TotalCount { get; set; }
    public int UnreadCount { get; set; }
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalPages { get; set; }
}
```

### PendingHubRequestDto

```csharp
public class PendingHubRequestDto
{
    public int Id { get; set; }           // HubParticipant.Id
    public int UserId { get; set; }
    public string UserName { get; set; }
    public string UserEmail { get; set; }
    public string UserAvatar { get; set; } // Initials like "JD"
    public int HubId { get; set; }
    public string HubName { get; set; }
    public int OfferId { get; set; }
    public string OfferTitle { get; set; }
    public DateTime RequestedAt { get; set; }
    public string? Message { get; set; }  // Optional join message
}
```

---

## 5. Business Logic

### When to Create Notifications

| Event               | Notification Type | Recipient                        | Message                                                |
| ------------------- | ----------------- | -------------------------------- | ------------------------------------------------------ |
| User joins hub      | `HubRequest`      | Hub Owner                        | "{userName} wants to join '{hubTitle}'"                |
| Join approved       | `HubRequest`      | Requester                        | "Your request to join '{hubTitle}' was approved"       |
| Join rejected       | `HubRequest`      | Requester                        | "Your request to join '{hubTitle}' was declined"       |
| Removed from hub    | `System`          | Removed User                     | "You have been removed from '{hubTitle}'"              |
| New message in hub  | `System`          | All participants (except sender) | "New message in '{hubTitle}'"                          |
| Offer status change | `OfferUpdate`     | Offer owner                      | "Your offer '{offerTitle}' status changed to {status}" |

### Creating Notifications + SignalR Broadcast

```csharp
public async Task CreateAndBroadcastNotification(
    int userId,
    NotificationType type,
    string title,
    string message,
    int? relatedEntityId = null,
    RelatedEntityType? relatedEntityType = null,
    string? actionUrl = null,
    int? senderId = null)
{
    // 1. Save to database
    var notification = new Notification
    {
        UserId = userId,
        Type = type,
        Title = title,
        Message = message,
        RelatedEntityId = relatedEntityId,
        RelatedEntityType = relatedEntityType,
        ActionUrl = actionUrl,
        SenderId = senderId,
        CreatedAt = DateTime.UtcNow
    };

    await _context.Notifications.AddAsync(notification);
    await _context.SaveChangesAsync();

    // 2. Load sender info if exists
    User? sender = null;
    if (senderId.HasValue)
    {
        sender = await _userManager.FindByIdAsync(senderId.Value.ToString());
    }

    // 3. Broadcast via SignalR
    await _hubContext.Clients.User(userId.ToString())
        .SendAsync("NewNotification", new {
            id = notification.Id,
            type = type.ToString(),
            title = title,
            message = message,
            isRead = false,
            relatedEntityId = relatedEntityId,
            relatedEntityType = relatedEntityType?.ToString(),
            actionUrl = actionUrl,
            createdAt = notification.CreatedAt,
            sender = sender != null ? new {
                id = sender.Id,
                fullName = $"{sender.FirstName} {sender.LastName}",
                profilePhotoUrl = sender.ProfilePhotoUrl
            } : null
        });

    // 4. Update unread count
    var unreadCount = await _context.Notifications
        .CountAsync(n => n.UserId == userId && !n.IsRead);

    await _hubContext.Clients.User(userId.ToString())
        .SendAsync("UnreadCountUpdate", new { count = unreadCount });
}
```

---

## 6. Implementation Priority

### Phase 1: Core Notifications (Required) - ✅ COMPLETE

- [x] `GET /api/notifications` - List all notifications
- [x] `GET /api/notifications/unread-count` - Get badge count (returns `{ count: N }`)
- [x] `POST /api/notifications/{id}/read` - Mark as read
- [x] `POST /api/notifications/read-all` - Mark all as read
- [x] SignalR: `NewNotification` event broadcast

### Phase 2: Hub Join Flow (Required) - ✅ COMPLETE

- [x] `GET /api/notifications/pending-requests` - List pending across all owned hubs
- [x] SignalR: `JoinRequest` → Hub owner when someone requests to join
- [x] SignalR: `JoinApproved` → Requester when approved
- [x] SignalR: `JoinRejected` → Requester when rejected
- [x] SignalR: `RemovedFromHub` → User when kicked

### Phase 3: Enhanced Features (Optional) - ✅ COMPLETE

- [x] `DELETE /api/notifications/{id}` - Delete notification
- [x] SignalR: `UnreadCountUpdate` - Real-time badge updates
- [ ] Email notifications (via background job) - Optional future feature
- [ ] Push notifications (via Firebase/OneSignal) - Optional future feature

---

## 7. Controller Example

```csharp
[ApiController]
[Route("api/notifications")]
[Authorize]
public class NotificationsController : ControllerBase
{
    private readonly INotificationService _notificationService;
    private readonly IHubContext<DealHub> _hubContext;

    [HttpGet("unread-count")]
    public async Task<IActionResult> GetUnreadCount()
    {
        var userId = User.GetUserId();
        var count = await _notificationService.GetUnreadCountAsync(userId);
        return Ok(new { count });
    }

    [HttpGet]
    public async Task<IActionResult> GetNotifications(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20,
        [FromQuery] bool unreadOnly = false)
    {
        var userId = User.GetUserId();
        var result = await _notificationService.GetNotificationsAsync(
            userId, page, pageSize, unreadOnly);
        return Ok(result);
    }

    [HttpPost("{id}/read")]
    public async Task<IActionResult> MarkAsRead(int id)
    {
        var userId = User.GetUserId();
        await _notificationService.MarkAsReadAsync(userId, id);
        return Ok(new { success = true, message = "Notification marked as read" });
    }

    [HttpPost("read-all")]
    public async Task<IActionResult> MarkAllAsRead()
    {
        var userId = User.GetUserId();
        var count = await _notificationService.MarkAllAsReadAsync(userId);
        return Ok(new {
            success = true,
            message = "All notifications marked as read",
            count
        });
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var userId = User.GetUserId();
        await _notificationService.DeleteAsync(userId, id);
        return NoContent();
    }

    [HttpGet("pending-requests")]
    public async Task<IActionResult> GetPendingRequests(
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var userId = User.GetUserId();
        var result = await _notificationService.GetPendingRequestsAsync(
            userId, page, pageSize);
        return Ok(result);
    }
}
```

---

## 8. Testing Checklist

### REST API Tests

- [x] Get notifications returns proper pagination
- [x] Unread count reflects actual unread notifications (returns `{ count: N }`)
- [x] Mark as read updates isRead to true
- [x] Mark all as read updates all notifications
- [x] Delete removes notification
- [x] Pending requests only shows requests for hubs I own

### SignalR Tests

- [x] NewNotification received when notification created
- [x] JoinRequest received by hub owner when user requests to join
- [x] JoinApproved received by user when approved
- [x] JoinRejected received by user when rejected
- [x] RemovedFromHub received by user when kicked
- [x] Events only sent to correct user (not broadcast to all)

---

## 9. Common Issues & Solutions

### Issue: Notifications not appearing in real-time

**Solution:** Ensure SignalR broadcasts use `Clients.User(userId.ToString())` not `Clients.All`

### Issue: User ID type mismatch

**Solution:** Frontend stores userId as string, backend as int. Always convert: `userId.ToString()`

### Issue: Type enum showing as number

**Solution:** Use `.ToString()` on enums before sending to frontend:

```csharp
type = notification.Type.ToString()  // Returns "HubRequest" not 0
```

### Issue: 404 on /api/notifications/pending-requests

**Solution:** This endpoint must exist and return paginated results. If no pending requests, return empty array with totalCount: 0

---

## Summary

| Endpoint                              | Method | Purpose                        |
| ------------------------------------- | ------ | ------------------------------ |
| `/api/notifications`                  | GET    | List notifications (paginated) |
| `/api/notifications/unread-count`     | GET    | Get badge count                |
| `/api/notifications/{id}/read`        | POST   | Mark one as read               |
| `/api/notifications/read-all`         | POST   | Mark all as read               |
| `/api/notifications/{id}`             | DELETE | Delete notification            |
| `/api/notifications/pending-requests` | GET    | Get pending hub requests       |

| SignalR Event       | Direction          | Purpose                   |
| ------------------- | ------------------ | ------------------------- |
| `NewNotification`   | Server → Client    | New notification created  |
| `JoinRequest`       | Server → Owner     | Someone wants to join hub |
| `JoinApproved`      | Server → Requester | Join approved             |
| `JoinRejected`      | Server → Requester | Join rejected             |
| `RemovedFromHub`    | Server → User      | Kicked from hub           |
| `UnreadCountUpdate` | Server → Client    | Badge count changed       |

---

## 10. Frontend Integration Guide

### SignalR Connection Setup

The frontend must connect to SignalR with JWT token to receive real-time notifications:

```typescript
import * as signalR from '@microsoft/signalr';

const connection = new signalR.HubConnectionBuilder()
  .withUrl('https://localhost:7068/hubs/dealhub', {
    accessTokenFactory: () => localStorage.getItem('token') || '',
  })
  .withAutomaticReconnect()
  .build();

await connection.start();
```

### Subscribe to Notification Events

```typescript
// New notification arrives
connection.on('NewNotification', (notification) => {
  console.log('New notification:', notification);
  // notification = { id, type, title, message, isRead, relatedEntityId, relatedEntityType, actionUrl, createdAt, sender? }
});

// Badge count update
connection.on('UnreadCountUpdate', (data) => {
  console.log('Unread count:', data.count);
  // Update badge in navbar
});

// Hub join request (for hub owners)
connection.on('JoinRequest', (data) => {
  console.log('Join request:', data);
  // data = { hubCode, requesterId, requesterName, timestamp }
});

// Join approved (for requesters)
connection.on('JoinApproved', (data) => {
  console.log('Join approved:', data);
  // data = { hubCode, hubTitle, message, timestamp }
});

// Join rejected (for requesters)
connection.on('JoinRejected', (data) => {
  console.log('Join rejected:', data);
  // data = { hubCode, hubTitle, reason?, message, timestamp }
});

// Removed from hub
connection.on('RemovedFromHub', (data) => {
  console.log('Removed from hub:', data);
  // data = { hubCode, hubTitle, reason?, message, timestamp }
});
```

### REST API Usage

```typescript
// Get unread count for badge
const unreadResponse = await fetch('/api/notifications/unread-count', {
  headers: { Authorization: `Bearer ${token}` },
});
const { count } = await unreadResponse.json();

// Get notifications list
const notificationsResponse = await fetch('/api/notifications?page=1&pageSize=20', {
  headers: { Authorization: `Bearer ${token}` },
});
const notifications = await notificationsResponse.json();

// Mark notification as read
await fetch(`/api/notifications/${notificationId}/read`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}` },
});

// Mark all as read
await fetch('/api/notifications/read-all', {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}` },
});

// Get pending hub requests (for hub owners)
const pendingResponse = await fetch('/api/notifications/pending-requests?page=1&pageSize=20', {
  headers: { Authorization: `Bearer ${token}` },
});
const pendingRequests = await pendingResponse.json();
// pendingRequests = { items: [...], totalCount, page, pageSize, totalPages }
```

### Pending Hub Request Response Format

```typescript
interface PendingHubRequest {
  id: number; // HubParticipant.Id - use this for approve/reject
  userId: number;
  userName: string;
  userEmail: string;
  userAvatar: string; // Initials like "JD"
  userProfileImageUrl?: string;
  hubId: number;
  hubCode: string;
  hubName: string;
  offerId: number;
  offerTitle: string;
  requestedAt: string; // ISO date string
  message?: string; // Optional join message
}
```

### Approve/Reject Flow

When user clicks approve or reject on a pending request:

```typescript
// Approve
await fetch(`/api/hubs/${hubCode}/participants/${userId}/approve`, {
  method: 'POST',
  headers: { Authorization: `Bearer ${token}` },
});

// Reject
await fetch(`/api/hubs/${hubCode}/participants/${userId}/reject`, {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ reason: 'Optional rejection reason' }),
});
```

The backend will automatically send SignalR events (`JoinApproved`/`JoinRejected`) to the requester.
