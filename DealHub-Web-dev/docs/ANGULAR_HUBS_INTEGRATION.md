# Angular Hubs & Messaging Integration Guide

Complete reference for integrating DealHub Hubs & Real-Time Messaging in Angular.

## Table of Contents

1. [Overview](#overview)
2. [Installation](#installation)
3. [REST API Endpoints](#rest-api-endpoints)
4. [TypeScript Interfaces](#typescript-interfaces)
5. [Hub Service](#hub-service)
6. [SignalR Service](#signalr-service)
7. [Developer Flows](#developer-flows)
8. [Component Examples](#component-examples)

---

## Overview

The Hubs system is the core feature of DealHub where users:
- Create hubs around offers to coordinate group purchases
- Join public/private hubs
- Send real-time messages
- Track online users and typing indicators

**Architecture:**
- **REST API**: CRUD operations, messaging persistence
- **SignalR**: Real-time message broadcasting, presence tracking, typing indicators

---

## Installation

### 1. Install SignalR Client

```bash
npm install @microsoft/signalr
```

### 2. Environment Configuration

```typescript
// environments/environment.ts
export const environment = {
  production: false,
  apiUrl: 'https://localhost:7068',
  hubUrl: 'https://localhost:7068/hubs/dealhub'
};
```

---

## REST API Endpoints

### Hub Management

#### 1. Get All Hubs (Public)

```http
GET /api/hubs?pageNumber=1&pageSize=20&sortBy=CreatedAt&sortDirection=desc
```

**Query Parameters:**
| Parameter | Type | Description |
|-----------|------|-------------|
| pageNumber | number | Page number (default: 1) |
| pageSize | number | Items per page (default: 20, max: 50) |
| sortBy | string | Sort field (CreatedAt, Title) |
| sortDirection | string | asc or desc |
| governorateId | number | Filter by governorate |
| offerId | number | Filter by offer |
| status | number | Filter by hub status |

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 5,
      "offerId": 1,
      "offerTitle": "Buy 3 Suits for Price of 1",
      "hubCode": "SUIT3BUY",
      "title": "Buy 3 Suits - Cairo Meetup",
      "governorateId": 1,
      "cityId": 1,
      "maxParticipants": 50,
      "currentParticipants": 15,
      "status": 1,
      "isPrivate": false,
      "governorateName": "Cairo",
      "cityName": "Nasr City",
      "meetupDate": "2025-12-15T15:00:00Z",
      "createdAt": "2025-12-01T10:00:00Z",
      "createdByName": "Ahmed Hassan"
    }
  ],
  "totalCount": 42,
  "pageNumber": 1,
  "pageSize": 20,
  "totalPages": 3
}
```

---

#### 2. Search Hubs

```http
GET /api/hubs/search?q=suits&governorateId=1&page=1&pageSize=20
```

**Response:** Same as Get All Hubs

---

#### 3. Get My Hubs (Sidebar)

```http
GET /api/hubs/my-hubs?page=1&pageSize=20
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 5,
      "name": "Buy 3 Suits - Cairo Meetup",
      "description": "Group purchase for suits deal",
      "offerId": 1,
      "offerTitle": "Buy 3 Suits for Price of 1",
      "offerImageUrl": "/uploads/offers/suit1.jpg",
      "lastMessage": "See you tomorrow at 3 PM!",
      "lastMessageSender": "Fatima Ali",
      "lastActivityTime": "2025-12-03T08:30:00Z",
      "unreadCount": 3,
      "members": 15,
      "maxMembers": 50,
      "status": "Open",
      "isOwner": true
    }
  ],
  "totalCount": 5,
  "pageNumber": 1,
  "pageSize": 20,
  "totalPages": 1
}
```

---

#### 4. Get Hub Details

```http
GET /api/hubs/{hubCode}
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "id": 5,
  "offerId": 1,
  "offerTitle": "Buy 3 Suits for Price of 1",
  "hubCode": "SUIT3BUY",
  "title": "Buy 3 Suits - Cairo Meetup",
  "governorateId": 1,
  "cityId": 1,
  "maxParticipants": 50,
  "currentParticipants": 15,
  "status": 1,
  "isPrivate": false,
  "meetupLocation": "Elite Suits Store, Downtown Cairo",
  "meetupDate": "2025-12-15T15:00:00Z",
  "notes": "Bring ID for verification",
  "governorateName": "Cairo",
  "cityName": "Nasr City",
  "createdAt": "2025-12-01T10:00:00Z",
  "completedAt": null,
  "cancelledAt": null,
  "createdByName": "Ahmed Hassan",
  "isUserParticipant": true,
  "messageCount": 42,
  "participants": [
    {
      "userId": 1,
      "userName": "Ahmed Hassan",
      "profileImageUrl": "/uploads/profiles/user1.jpg",
      "joinedAt": "2025-12-01T10:00:00Z",
      "isOwner": true,
      "status": 1
    }
  ],
  "recentMessages": [
    {
      "id": 100,
      "userId": 2,
      "userName": "Fatima Ali",
      "profileImageUrl": "/uploads/profiles/user2.jpg",
      "content": "See you tomorrow!",
      "sentAt": "2025-12-03T08:30:00Z",
      "type": 0
    }
  ]
}
```

---

#### 5. Create Hub

```http
POST /api/hubs
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "offerId": 1,
  "title": "Buy 3 Suits - Cairo Meetup",
  "maxParticipants": 50,
  "isPrivate": false,
  "meetupLocation": "Elite Suits Store, Downtown Cairo",
  "meetupDate": "2025-12-15T15:00:00Z",
  "notes": "Bring ID for verification",
  "governorateId": 1,
  "cityId": 1
}
```

**Response (201 Created):** Same as Hub Details

---

#### 6. Update Hub (Owner Only)

```http
PUT /api/hubs/{hubCode}
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "Buy 3 Suits - Cairo Meetup (Updated)",
  "maxParticipants": 60,
  "meetupLocation": "Elite Suits Store, Zamalek Branch",
  "meetupDate": "2025-12-16T16:00:00Z",
  "notes": "UPDATED: Meeting at Zamalek branch"
}
```

**Response (200 OK):** Updated Hub Details

---

#### 7. Delete Hub (Owner Only)

```http
DELETE /api/hubs/{hubCode}
Authorization: Bearer {token}
```

**Response:** `204 No Content`

---

### Participation

#### 8. Join Hub

```http
POST /api/hubs/{hubCode}/join
Authorization: Bearer {token}
```

**Response (200 OK):**
- **Public Hub**: Immediately joins, returns Hub Details
- **Private Hub**: Creates pending request, returns:
```json
{
  "message": "Join request submitted. Waiting for approval.",
  "status": "Pending"
}
```

---

#### 9. Leave Hub

```http
POST /api/hubs/{hubCode}/leave
Authorization: Bearer {token}
```

**Response:** `204 No Content`

---

#### 10. Get Participants

```http
GET /api/hubs/{hubCode}/participants
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
[
  {
    "userId": 1,
    "userName": "Ahmed Hassan",
    "profileImageUrl": "/uploads/profiles/user1.jpg",
    "joinedAt": "2025-12-01T10:00:00Z",
    "isOwner": true,
    "status": 1
  },
  {
    "userId": 2,
    "userName": "Fatima Ali",
    "profileImageUrl": "/uploads/profiles/user2.jpg",
    "joinedAt": "2025-12-02T14:30:00Z",
    "isOwner": false,
    "status": 1
  }
]
```

---

#### 11. Invite User

```http
POST /api/hubs/{hubCode}/invite
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "invitedUserId": 5,
  "invitationMessage": "Join us for this amazing deal!"
}
```

**Response (200 OK):**
```json
{
  "message": "Invitation sent successfully"
}
```

---

### Participant Management (Owner Only)

#### 12. Get Pending Requests

```http
GET /api/hubs/{hubCode}/participants/pending
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
[
  {
    "userId": 10,
    "userName": "New User",
    "profileImageUrl": "/uploads/profiles/user10.jpg",
    "joinedAt": null,
    "isOwner": false,
    "status": 0
  }
]
```

---

#### 13. Approve Participant

```http
POST /api/hubs/{hubCode}/participants/{userId}/approve
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "userId": 10,
  "userName": "New User",
  "profileImageUrl": "/uploads/profiles/user10.jpg",
  "joinedAt": "2025-12-03T09:00:00Z",
  "isOwner": false,
  "status": 1
}
```

---

#### 14. Reject Participant

```http
POST /api/hubs/{hubCode}/participants/{userId}/reject
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "reason": "Hub is full for this meetup"
}
```

**Response (200 OK):**
```json
{
  "message": "Participant request rejected"
}
```

---

#### 15. Remove Participant (Kick)

```http
POST /api/hubs/{hubCode}/participants/{userId}/remove
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "reason": "Violation of group rules"
}
```

**Response (200 OK):**
```json
{
  "message": "Participant removed from hub"
}
```

---

### Messaging

#### 16. Get Messages

```http
GET /api/hubs/{hubCode}/messages?page=1&pageSize=50&before=2025-12-03T12:00:00Z
Authorization: Bearer {token}
```

**Response (200 OK):**
```json
{
  "data": [
    {
      "id": 100,
      "userId": 2,
      "userName": "Fatima Ali",
      "profileImageUrl": "/uploads/profiles/user2.jpg",
      "content": "Is anyone available tomorrow at 3 PM?",
      "attachmentUrl": null,
      "sentAt": "2025-12-03T08:30:00Z",
      "editedAt": null,
      "isEdited": false,
      "type": 0,
      "isOwnMessage": false
    },
    {
      "id": 99,
      "userId": 1,
      "userName": "Ahmed Hassan",
      "profileImageUrl": "/uploads/profiles/user1.jpg",
      "content": "Yes! I'll be there.",
      "attachmentUrl": null,
      "sentAt": "2025-12-03T08:28:00Z",
      "editedAt": null,
      "isEdited": false,
      "type": 0,
      "isOwnMessage": true
    }
  ],
  "totalCount": 42,
  "pageNumber": 1,
  "pageSize": 50,
  "totalPages": 1
}
```

---

#### 17. Send Message

```http
POST /api/hubs/{hubCode}/messages
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "messageText": "Is anyone available tomorrow at 3 PM?",
  "messageType": 0,
  "attachmentUrl": null
}
```

**Response (201 Created):**
```json
{
  "id": 101,
  "userId": 1,
  "userName": "Ahmed Hassan",
  "profileImageUrl": "/uploads/profiles/user1.jpg",
  "content": "Is anyone available tomorrow at 3 PM?",
  "attachmentUrl": null,
  "sentAt": "2025-12-03T09:00:00Z",
  "editedAt": null,
  "isEdited": false,
  "type": 0,
  "isOwnMessage": true
}
```

> **Note:** The message is also broadcast to all hub participants via SignalR.

---

#### 18. Edit Message (Own Only)

```http
PUT /api/hubs/{hubCode}/messages/{messageId}
Authorization: Bearer {token}
Content-Type: application/json
```

**Request Body:**
```json
{
  "messageText": "Is anyone available tomorrow at 4 PM? (Updated)"
}
```

**Response (200 OK):**
```json
{
  "id": 101,
  "userId": 1,
  "userName": "Ahmed Hassan",
  "content": "Is anyone available tomorrow at 4 PM? (Updated)",
  "sentAt": "2025-12-03T09:00:00Z",
  "editedAt": "2025-12-03T09:05:00Z",
  "isEdited": true,
  "type": 0,
  "isOwnMessage": true
}
```

---

#### 19. Delete Message

```http
DELETE /api/hubs/{hubCode}/messages/{messageId}
Authorization: Bearer {token}
```

**Response:** `204 No Content`

> **Permissions:** Users can delete their own messages. Hub owners can delete any message.

---

## TypeScript Interfaces

```typescript
// ============ Enums ============

export enum HubStatus {
  Open = 1,
  Full = 2,
  Completed = 3,
  Cancelled = 4
}

export enum ParticipantStatus {
  Pending = 0,
  Active = 1,
  Left = 2,
  Rejected = 3,
  Removed = 4
}

export enum MessageType {
  Text = 0,
  Image = 1,
  System = 2
}

// ============ Hub DTOs ============

export interface HubDto {
  id: number;
  offerId: number;
  offerTitle: string;
  hubCode: string;
  title: string;
  governorateId: number;
  cityId?: number;
  maxParticipants: number;
  currentParticipants: number;
  status: HubStatus;
  isPrivate: boolean;
  governorateName: string;
  cityName?: string;
  meetupDate?: string;
  createdAt: string;
  createdByName: string;
}

export interface HubDetailsDto extends HubDto {
  meetupLocation?: string;
  notes?: string;
  completedAt?: string;
  cancelledAt?: string;
  isUserParticipant: boolean;
  messageCount: number;
  participants: HubParticipantDto[];
  recentMessages: HubMessageDto[];
}

export interface MyHubDto {
  id: number;
  name: string;
  description?: string;
  offerId: number;
  offerTitle: string;
  offerImageUrl?: string;
  lastMessage?: string;
  lastMessageSender?: string;
  lastActivityTime: string;
  unreadCount: number;
  members: number;
  maxMembers: number;
  status: string;
  isOwner: boolean;
}

// ============ Participant DTOs ============

export interface HubParticipantDto {
  userId: number;
  userName: string;
  profileImageUrl?: string;
  joinedAt?: string;
  isOwner: boolean;
  status: ParticipantStatus;
}

// ============ Message DTOs ============

export interface HubMessageDto {
  id: number;
  userId: number;
  userName: string;
  profileImageUrl?: string;
  content: string;
  attachmentUrl?: string;
  sentAt: string;
  editedAt?: string;
  isEdited: boolean;
  type: MessageType;
  isOwnMessage: boolean;
}

// ============ Request DTOs ============

export interface CreateHubRequest {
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

export interface UpdateHubRequest {
  title?: string;
  maxParticipants?: number;
  meetupLocation?: string;
  meetupDate?: string;
  notes?: string;
}

export interface SendMessageRequest {
  messageText: string;
  messageType?: MessageType;
  attachmentUrl?: string;
}

export interface EditMessageRequest {
  messageText: string;
}

export interface InviteUserRequest {
  invitedUserId: number;
  invitationMessage?: string;
}

export interface RejectParticipantRequest {
  reason?: string;
}

export interface RemoveParticipantRequest {
  reason?: string;
}

// ============ Paginated Response ============

export interface PaginatedResult<T> {
  data: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

// ============ SignalR Events ============

export interface SignalRMessage {
  id: number;
  userId: number;
  userName: string;
  profileImageUrl?: string;
  content: string;
  attachmentUrl?: string;
  sentAt: string;
  type: string;
}

export interface SignalRPresenceEvent {
  userId: number;
  userName: string;
  timestamp: string;
}

export interface SignalRTypingEvent {
  userId: number;
  userName?: string;
  isTyping: boolean;
}

export interface SignalROnlineUsers {
  hubCode: string;
  userIds: number[];
}

export interface SignalRJoinApproved {
  hubCode: string;
  hubTitle: string;
  message: string;
  timestamp: string;
}

export interface SignalRJoinRejected {
  hubCode: string;
  hubTitle: string;
  reason?: string;
  message: string;
  timestamp: string;
}
```

---

## Hub Service

```typescript
// hub.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';

@Injectable({ providedIn: 'root' })
export class HubService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/api/hubs`;

  // ============ Hub CRUD ============

  getAll(params?: {
    pageNumber?: number;
    pageSize?: number;
    sortBy?: string;
    sortDirection?: string;
    governorateId?: number;
    offerId?: number;
    status?: number;
  }): Observable<PaginatedResult<HubDto>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }
    return this.http.get<PaginatedResult<HubDto>>(this.baseUrl, { params: httpParams });
  }

  search(query: string, filters?: {
    governorateId?: number;
    offerId?: number;
    page?: number;
    pageSize?: number;
  }): Observable<PaginatedResult<HubDto>> {
    let params = new HttpParams().set('q', query);
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined) {
          params = params.set(key, value.toString());
        }
      });
    }
    return this.http.get<PaginatedResult<HubDto>>(`${this.baseUrl}/search`, { params });
  }

  getMyHubs(page = 1, pageSize = 20): Observable<PaginatedResult<MyHubDto>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());
    return this.http.get<PaginatedResult<MyHubDto>>(`${this.baseUrl}/my-hubs`, { params });
  }

  getByCode(hubCode: string): Observable<HubDetailsDto> {
    return this.http.get<HubDetailsDto>(`${this.baseUrl}/${hubCode}`);
  }

  create(data: CreateHubRequest): Observable<HubDetailsDto> {
    return this.http.post<HubDetailsDto>(this.baseUrl, data);
  }

  update(hubCode: string, data: UpdateHubRequest): Observable<HubDetailsDto> {
    return this.http.put<HubDetailsDto>(`${this.baseUrl}/${hubCode}`, data);
  }

  delete(hubCode: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${hubCode}`);
  }

  // ============ Participation ============

  join(hubCode: string): Observable<HubDetailsDto> {
    return this.http.post<HubDetailsDto>(`${this.baseUrl}/${hubCode}/join`, {});
  }

  leave(hubCode: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${hubCode}/leave`, {});
  }

  getParticipants(hubCode: string): Observable<HubParticipantDto[]> {
    return this.http.get<HubParticipantDto[]>(`${this.baseUrl}/${hubCode}/participants`);
  }

  inviteUser(hubCode: string, data: InviteUserRequest): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/${hubCode}/invite`, data);
  }

  // ============ Participant Management (Owner) ============

  getPendingRequests(hubCode: string): Observable<HubParticipantDto[]> {
    return this.http.get<HubParticipantDto[]>(`${this.baseUrl}/${hubCode}/participants/pending`);
  }

  approveParticipant(hubCode: string, userId: number): Observable<HubParticipantDto> {
    return this.http.post<HubParticipantDto>(
      `${this.baseUrl}/${hubCode}/participants/${userId}/approve`, {}
    );
  }

  rejectParticipant(hubCode: string, userId: number, reason?: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.baseUrl}/${hubCode}/participants/${userId}/reject`,
      { reason }
    );
  }

  removeParticipant(hubCode: string, userId: number, reason?: string): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.baseUrl}/${hubCode}/participants/${userId}/remove`,
      { reason }
    );
  }

  // ============ Messaging ============

  getMessages(hubCode: string, page = 1, pageSize = 50, before?: Date): Observable<PaginatedResult<HubMessageDto>> {
    let params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());
    
    if (before) {
      params = params.set('before', before.toISOString());
    }
    
    return this.http.get<PaginatedResult<HubMessageDto>>(
      `${this.baseUrl}/${hubCode}/messages`,
      { params }
    );
  }

  sendMessage(hubCode: string, data: SendMessageRequest): Observable<HubMessageDto> {
    return this.http.post<HubMessageDto>(`${this.baseUrl}/${hubCode}/messages`, data);
  }

  editMessage(hubCode: string, messageId: number, data: EditMessageRequest): Observable<HubMessageDto> {
    return this.http.put<HubMessageDto>(
      `${this.baseUrl}/${hubCode}/messages/${messageId}`,
      data
    );
  }

  deleteMessage(hubCode: string, messageId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${hubCode}/messages/${messageId}`);
  }
}
```

---

## SignalR Service

```typescript
// signalr.service.ts
import { Injectable, inject, signal, computed } from '@angular/core';
import * as signalR from '@microsoft/signalr';
import { Subject, BehaviorSubject } from 'rxjs';
import { environment } from '../environments/environment';

@Injectable({ providedIn: 'root' })
export class SignalRService {
  private hubConnection: signalR.HubConnection | null = null;
  
  // Connection state
  private connectionState = signal<signalR.HubConnectionState>(signalR.HubConnectionState.Disconnected);
  isConnected = computed(() => this.connectionState() === signalR.HubConnectionState.Connected);

  // Event subjects
  private messageReceived = new Subject<SignalRMessage>();
  private messageEdited = new Subject<{ messageId: number; newContent: string; editedAt: string }>();
  private messageDeleted = new Subject<{ messageId: number }>();
  private userJoined = new Subject<SignalRPresenceEvent>();
  private userLeft = new Subject<SignalRPresenceEvent>();
  private userOnline = new Subject<SignalRPresenceEvent>();
  private userOffline = new Subject<SignalRPresenceEvent>();
  private userTyping = new Subject<SignalRTypingEvent>();
  private onlineUsers = new Subject<SignalROnlineUsers>();
  private joinApproved = new Subject<SignalRJoinApproved>();
  private joinRejected = new Subject<SignalRJoinRejected>();
  private removedFromHub = new Subject<{ hubCode: string; hubTitle: string; reason?: string }>();
  private joinRequest = new Subject<{ hubCode: string; requesterId: number; requesterName: string }>();

  // Observables
  messageReceived$ = this.messageReceived.asObservable();
  messageEdited$ = this.messageEdited.asObservable();
  messageDeleted$ = this.messageDeleted.asObservable();
  userJoined$ = this.userJoined.asObservable();
  userLeft$ = this.userLeft.asObservable();
  userOnline$ = this.userOnline.asObservable();
  userOffline$ = this.userOffline.asObservable();
  userTyping$ = this.userTyping.asObservable();
  onlineUsers$ = this.onlineUsers.asObservable();
  joinApproved$ = this.joinApproved.asObservable();
  joinRejected$ = this.joinRejected.asObservable();
  removedFromHub$ = this.removedFromHub.asObservable();
  joinRequest$ = this.joinRequest.asObservable();

  // Active hubs tracking
  private activeHubs = new Set<string>();

  /**
   * Initialize SignalR connection with JWT token
   */
  async connect(token: string): Promise<void> {
    if (this.hubConnection?.state === signalR.HubConnectionState.Connected) {
      return;
    }

    this.hubConnection = new signalR.HubConnectionBuilder()
      .withUrl(`${environment.hubUrl}?access_token=${token}`, {
        accessTokenFactory: () => token,
        skipNegotiation: true,
        transport: signalR.HttpTransportType.WebSockets
      })
      .withAutomaticReconnect({
        nextRetryDelayInMilliseconds: (retryContext) => {
          // Exponential backoff: 0, 2, 10, 30 seconds
          const delays = [0, 2000, 10000, 30000];
          return delays[Math.min(retryContext.previousRetryCount, delays.length - 1)];
        }
      })
      .configureLogging(signalR.LogLevel.Information)
      .build();

    this.registerEventHandlers();
    this.registerConnectionHandlers();

    try {
      await this.hubConnection.start();
      console.log('✅ SignalR Connected');
      this.connectionState.set(signalR.HubConnectionState.Connected);
    } catch (error) {
      console.error('❌ SignalR Connection Error:', error);
      throw error;
    }
  }

  /**
   * Disconnect from SignalR
   */
  async disconnect(): Promise<void> {
    if (this.hubConnection) {
      // Leave all active hubs
      for (const hubCode of this.activeHubs) {
        await this.leaveHub(hubCode);
      }
      
      await this.hubConnection.stop();
      this.connectionState.set(signalR.HubConnectionState.Disconnected);
      console.log('🔌 SignalR Disconnected');
    }
  }

  /**
   * Join a hub's SignalR group for real-time updates
   */
  async joinHub(hubCode: string): Promise<void> {
    if (!this.hubConnection || this.hubConnection.state !== signalR.HubConnectionState.Connected) {
      throw new Error('SignalR not connected');
    }

    await this.hubConnection.invoke('JoinHub', hubCode);
    this.activeHubs.add(hubCode);
    console.log(`📥 Joined hub: ${hubCode}`);
  }

  /**
   * Leave a hub's SignalR group
   */
  async leaveHub(hubCode: string): Promise<void> {
    if (!this.hubConnection || this.hubConnection.state !== signalR.HubConnectionState.Connected) {
      return;
    }

    await this.hubConnection.invoke('LeaveHub', hubCode);
    this.activeHubs.delete(hubCode);
    console.log(`📤 Left hub: ${hubCode}`);
  }

  /**
   * Start typing indicator
   */
  async startTyping(hubCode: string): Promise<void> {
    if (this.hubConnection?.state === signalR.HubConnectionState.Connected) {
      await this.hubConnection.invoke('StartTyping', hubCode);
    }
  }

  /**
   * Stop typing indicator
   */
  async stopTyping(hubCode: string): Promise<void> {
    if (this.hubConnection?.state === signalR.HubConnectionState.Connected) {
      await this.hubConnection.invoke('StopTyping', hubCode);
    }
  }

  /**
   * Send message via SignalR (alternative to REST API)
   * Note: For persistence, use the REST API instead
   */
  async sendMessage(hubCode: string, message: string): Promise<void> {
    if (this.hubConnection?.state === signalR.HubConnectionState.Connected) {
      await this.hubConnection.invoke('SendMessage', hubCode, message);
    }
  }

  // ============ Private Methods ============

  private registerEventHandlers(): void {
    if (!this.hubConnection) return;

    // Message events
    this.hubConnection.on('ReceiveMessage', (data) => {
      this.messageReceived.next(data);
    });

    this.hubConnection.on('MessageEdited', (data) => {
      this.messageEdited.next(data);
    });

    this.hubConnection.on('MessageDeleted', (data) => {
      this.messageDeleted.next(data);
    });

    // Presence events
    this.hubConnection.on('UserJoined', (data) => {
      this.userJoined.next(data);
    });

    this.hubConnection.on('UserLeft', (data) => {
      this.userLeft.next(data);
    });

    this.hubConnection.on('UserOnline', (data) => {
      this.userOnline.next(data);
    });

    this.hubConnection.on('UserOffline', (data) => {
      this.userOffline.next(data);
    });

    // Typing indicator
    this.hubConnection.on('UserTyping', (data) => {
      this.userTyping.next(data);
    });

    // Online users list
    this.hubConnection.on('OnlineUsers', (data) => {
      this.onlineUsers.next(data);
    });

    // Participation events
    this.hubConnection.on('JoinApproved', (data) => {
      this.joinApproved.next(data);
    });

    this.hubConnection.on('JoinRejected', (data) => {
      this.joinRejected.next(data);
    });

    this.hubConnection.on('RemovedFromHub', (data) => {
      this.removedFromHub.next(data);
    });

    this.hubConnection.on('JoinRequest', (data) => {
      this.joinRequest.next(data);
    });
  }

  private registerConnectionHandlers(): void {
    if (!this.hubConnection) return;

    this.hubConnection.onreconnecting((error) => {
      console.warn('⚠️ SignalR Reconnecting...', error);
      this.connectionState.set(signalR.HubConnectionState.Reconnecting);
    });

    this.hubConnection.onreconnected((connectionId) => {
      console.log('✅ SignalR Reconnected:', connectionId);
      this.connectionState.set(signalR.HubConnectionState.Connected);
      
      // Rejoin all active hubs
      this.activeHubs.forEach(async (hubCode) => {
        await this.joinHub(hubCode);
      });
    });

    this.hubConnection.onclose((error) => {
      console.error('❌ SignalR Closed:', error);
      this.connectionState.set(signalR.HubConnectionState.Disconnected);
    });
  }
}
```

---

## Developer Flows

### Flow 1: Create Hub for an Offer

```
┌─────────────────────────────────────────────────────────────────┐
│                    CREATE HUB FLOW                              │
└─────────────────────────────────────────────────────────────────┘

User Action                    Frontend                         Backend
───────────                    ────────                         ───────
1. View offer details
   └──> Display "Create Hub" button

2. Click "Create Hub"
   └──> Open create hub dialog
       • Title (auto: offer title + location)
       • Max Participants
       • Meetup Location
       • Meetup Date
       • Notes
       • Privacy (Public/Private)

3. Fill form & submit
   └──> Validate form
       └──> POST /api/hubs ─────────────────────────> Validate request
                                                      Generate hubCode (8 chars)
                                                      Create DealHub record
                                                      Add creator as participant (owner)
                                                      Return HubDetailsDto
       <───────────────────────────────────────────── 201 Created
       └──> Navigate to /hubs/{hubCode}
            Show success toast
            Connect to SignalR
            └──> signalR.joinHub(hubCode)
```

---

### Flow 2: Join Hub (Public vs Private)

```
┌─────────────────────────────────────────────────────────────────┐
│                    JOIN HUB FLOW                                │
└─────────────────────────────────────────────────────────────────┘

PUBLIC HUB:
───────────
User clicks "Join"
└──> POST /api/hubs/{hubCode}/join ─────────────────> Add to participants (Active)
                                                      Broadcast UserJoined via SignalR
<──────────────────────────────────────────────────── 200 OK (HubDetailsDto)
└──> User is now participant
     signalR.joinHub(hubCode)
     Can send messages immediately

PRIVATE HUB:
────────────
User clicks "Request to Join"
└──> POST /api/hubs/{hubCode}/join ─────────────────> Add to participants (Pending)
                                                      Notify owner via SignalR
<──────────────────────────────────────────────────── 200 OK { status: "Pending" }
└──> Show "Request Pending" status

[Owner receives SignalR: JoinRequest]
└──> Owner opens pending requests
     GET /api/hubs/{hubCode}/participants/pending
     
Owner clicks "Approve"
└──> POST /api/hubs/{hubCode}/participants/{userId}/approve
     ─────────────────────────────────────────────────────> Update status to Active
                                                            Notify user via SignalR
                                                            Broadcast UserJoined
[User receives SignalR: JoinApproved]
└──> Toast: "Your request was approved!"
     Can now access hub chat
```

---

### Flow 3: Real-Time Messaging

```
┌─────────────────────────────────────────────────────────────────┐
│                    MESSAGING FLOW                               │
└─────────────────────────────────────────────────────────────────┘

SENDING A MESSAGE:
──────────────────
1. User types message
   └──> signalR.startTyping(hubCode)
        Other users see: "Ahmed is typing..."

2. User sends message
   └──> signalR.stopTyping(hubCode)
        POST /api/hubs/{hubCode}/messages ────────> Validate user is participant
        {                                           Create HubMessage record
          "messageText": "Hello everyone!",         Broadcast via SignalR
          "messageType": 0                          Return HubMessageDto
        }
        <─────────────────────────────────────────── 201 Created
        └──> Add message to local state
             Scroll to bottom

3. Other participants receive SignalR
   └──> on('ReceiveMessage', (msg) => {
          addToMessages(msg);
          scrollToBottom();
          playNotificationSound();
        });

LOADING MESSAGE HISTORY:
────────────────────────
1. User enters hub chat
   └──> GET /api/hubs/{hubCode}/messages?page=1&pageSize=50
        <──── Paginated messages (newest first)
        └──> Display messages
             signalR.joinHub(hubCode)

2. User scrolls up (load more)
   └──> GET /api/hubs/{hubCode}/messages?page=2&before={oldestTimestamp}
        <──── Older messages
        └──> Prepend to message list
```

---

### Flow 4: Typing Indicators

```
┌─────────────────────────────────────────────────────────────────┐
│                    TYPING INDICATOR FLOW                        │
└─────────────────────────────────────────────────────────────────┘

Component tracks typing with debounce:

private typingTimeout: any;
private isTyping = false;

onInputChange(hubCode: string): void {
  if (!this.isTyping) {
    this.isTyping = true;
    this.signalR.startTyping(hubCode);
  }

  // Reset timeout
  clearTimeout(this.typingTimeout);
  this.typingTimeout = setTimeout(() => {
    this.isTyping = false;
    this.signalR.stopTyping(hubCode);
  }, 2000);  // Stop typing after 2s of inactivity
}

Other users receive:
signalR.userTyping$.subscribe(event => {
  if (event.isTyping) {
    this.typingUsers.add(event.userId);
  } else {
    this.typingUsers.delete(event.userId);
  }
  // Display: "Ahmed, Fatima are typing..."
});
```

---

### Flow 5: Presence Tracking (Online Users)

```
┌─────────────────────────────────────────────────────────────────┐
│                    PRESENCE TRACKING                            │
└─────────────────────────────────────────────────────────────────┘

User enters hub:
─────────────────
1. Connect to SignalR (if not connected)
2. signalR.joinHub(hubCode)
   └──> Server tracks connection in memory
        Broadcasts UserOnline to group

3. Other users receive:
   signalR.userOnline$.subscribe(event => {
     this.onlineUsers.add(event.userId);
     // Show green dot on avatar
   });

User leaves hub / disconnects:
──────────────────────────────
1. signalR.leaveHub(hubCode)  OR  browser closes
   └──> Server removes from tracking
        Broadcasts UserOffline to group

2. Other users receive:
   signalR.userOffline$.subscribe(event => {
     this.onlineUsers.delete(event.userId);
     // Remove green dot
   });

Display online status in participants list:
<div *ngFor="let p of participants">
  <img [src]="p.profileImageUrl" />
  <span>{{ p.userName }}</span>
  <span class="online-dot" *ngIf="onlineUsers.has(p.userId)">●</span>
</div>
```

---

## Component Examples

### Hub Chat Component

```typescript
// hub-chat.component.ts
import { Component, OnInit, OnDestroy, inject, signal, computed } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject, takeUntil, debounceTime, distinctUntilChanged } from 'rxjs';
import { HubService } from './hub.service';
import { SignalRService } from './signalr.service';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-hub-chat',
  templateUrl: './hub-chat.component.html',
  styleUrls: ['./hub-chat.component.scss']
})
export class HubChatComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private hubService = inject(HubService);
  private signalR = inject(SignalRService);
  private authService = inject(AuthService);
  private destroy$ = new Subject<void>();

  hubCode = signal<string>('');
  hub = signal<HubDetailsDto | null>(null);
  messages = signal<HubMessageDto[]>([]);
  participants = signal<HubParticipantDto[]>([]);
  onlineUsers = signal<Set<number>>(new Set());
  typingUsers = signal<Map<number, string>>(new Map());
  
  messageInput = signal('');
  isLoading = signal(true);
  isSending = signal(false);
  hasMore = signal(true);
  currentPage = signal(1);
  
  private typingTimeout: any;
  private isTyping = false;

  async ngOnInit(): Promise<void> {
    this.hubCode.set(this.route.snapshot.params['hubCode']);
    
    // Load hub details
    await this.loadHub();
    
    // Connect to SignalR
    const token = localStorage.getItem('token');
    if (token) {
      await this.signalR.connect(token);
      await this.signalR.joinHub(this.hubCode());
    }
    
    // Subscribe to real-time events
    this.subscribeToEvents();
    
    this.isLoading.set(false);
  }

  async ngOnDestroy(): Promise<void> {
    this.destroy$.next();
    this.destroy$.complete();
    
    if (this.signalR.isConnected()) {
      await this.signalR.leaveHub(this.hubCode());
    }
  }

  private async loadHub(): Promise<void> {
    const hubDetails = await this.hubService.getByCode(this.hubCode()).toPromise();
    this.hub.set(hubDetails!);
    this.participants.set(hubDetails!.participants);
    
    // Load messages
    const messagesResult = await this.hubService.getMessages(this.hubCode()).toPromise();
    this.messages.set(messagesResult!.data.reverse()); // Oldest first for display
    this.hasMore.set(messagesResult!.pageNumber < messagesResult!.totalPages);
  }

  private subscribeToEvents(): void {
    // New message received
    this.signalR.messageReceived$
      .pipe(takeUntil(this.destroy$))
      .subscribe(msg => {
        const currentMessages = this.messages();
        this.messages.set([...currentMessages, {
          id: msg.id,
          userId: msg.userId,
          userName: msg.userName,
          profileImageUrl: msg.profileImageUrl,
          content: msg.content,
          attachmentUrl: msg.attachmentUrl,
          sentAt: msg.sentAt,
          type: 0 as MessageType,
          isOwnMessage: msg.userId === this.authService.currentUserId,
          isEdited: false
        }]);
        this.scrollToBottom();
      });

    // Message edited
    this.signalR.messageEdited$
      .pipe(takeUntil(this.destroy$))
      .subscribe(({ messageId, newContent, editedAt }) => {
        const msgs = this.messages();
        const idx = msgs.findIndex(m => m.id === messageId);
        if (idx !== -1) {
          msgs[idx] = { ...msgs[idx], content: newContent, editedAt, isEdited: true };
          this.messages.set([...msgs]);
        }
      });

    // Message deleted
    this.signalR.messageDeleted$
      .pipe(takeUntil(this.destroy$))
      .subscribe(({ messageId }) => {
        this.messages.set(this.messages().filter(m => m.id !== messageId));
      });

    // User online/offline
    this.signalR.userOnline$
      .pipe(takeUntil(this.destroy$))
      .subscribe(event => {
        const online = new Set(this.onlineUsers());
        online.add(event.userId);
        this.onlineUsers.set(online);
      });

    this.signalR.userOffline$
      .pipe(takeUntil(this.destroy$))
      .subscribe(event => {
        const online = new Set(this.onlineUsers());
        online.delete(event.userId);
        this.onlineUsers.set(online);
      });

    // Typing indicators
    this.signalR.userTyping$
      .pipe(takeUntil(this.destroy$))
      .subscribe(event => {
        const typing = new Map(this.typingUsers());
        if (event.isTyping && event.userName) {
          typing.set(event.userId, event.userName);
        } else {
          typing.delete(event.userId);
        }
        this.typingUsers.set(typing);
      });

    // User joined
    this.signalR.userJoined$
      .pipe(takeUntil(this.destroy$))
      .subscribe(event => {
        // Reload participants
        this.hubService.getParticipants(this.hubCode()).subscribe(p => {
          this.participants.set(p);
        });
      });
  }

  async sendMessage(): Promise<void> {
    const text = this.messageInput().trim();
    if (!text) return;

    this.isSending.set(true);
    this.stopTypingIndicator();

    try {
      await this.hubService.sendMessage(this.hubCode(), {
        messageText: text,
        messageType: MessageType.Text
      }).toPromise();
      
      this.messageInput.set('');
    } catch (error) {
      console.error('Failed to send message:', error);
    } finally {
      this.isSending.set(false);
    }
  }

  onInputChange(): void {
    if (!this.isTyping) {
      this.isTyping = true;
      this.signalR.startTyping(this.hubCode());
    }

    clearTimeout(this.typingTimeout);
    this.typingTimeout = setTimeout(() => {
      this.stopTypingIndicator();
    }, 2000);
  }

  private stopTypingIndicator(): void {
    if (this.isTyping) {
      this.isTyping = false;
      this.signalR.stopTyping(this.hubCode());
    }
    clearTimeout(this.typingTimeout);
  }

  async loadMoreMessages(): Promise<void> {
    if (!this.hasMore() || this.isLoading()) return;

    this.isLoading.set(true);
    const nextPage = this.currentPage() + 1;
    
    const result = await this.hubService.getMessages(
      this.hubCode(),
      nextPage,
      50
    ).toPromise();
    
    this.messages.set([...result!.data.reverse(), ...this.messages()]);
    this.currentPage.set(nextPage);
    this.hasMore.set(nextPage < result!.totalPages);
    this.isLoading.set(false);
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      const container = document.querySelector('.messages-container');
      if (container) {
        container.scrollTop = container.scrollHeight;
      }
    }, 100);
  }

  getTypingText(): string {
    const names = Array.from(this.typingUsers().values());
    if (names.length === 0) return '';
    if (names.length === 1) return `${names[0]} is typing...`;
    if (names.length === 2) return `${names.join(' and ')} are typing...`;
    return `${names.slice(0, 2).join(', ')} and others are typing...`;
  }
}
```

### Hub Chat Template

```html
<!-- hub-chat.component.html -->
<div class="hub-chat" *ngIf="hub()">
  <!-- Header -->
  <div class="chat-header">
    <h2>{{ hub()!.title }}</h2>
    <span class="participant-count">
      {{ hub()!.currentParticipants }}/{{ hub()!.maxParticipants }} members
    </span>
  </div>

  <!-- Participants sidebar -->
  <aside class="participants-sidebar">
    <h3>Participants</h3>
    <ul>
      <li *ngFor="let p of participants()" [class.online]="onlineUsers().has(p.userId)">
        <img [src]="p.profileImageUrl || 'assets/default-avatar.png'" 
             [alt]="p.userName" 
             class="avatar">
        <span class="name">{{ p.userName }}</span>
        <span class="owner-badge" *ngIf="p.isOwner">Owner</span>
        <span class="online-indicator" *ngIf="onlineUsers().has(p.userId)"></span>
      </li>
    </ul>
  </aside>

  <!-- Messages -->
  <div class="messages-container" (scroll)="onScroll($event)">
    <button *ngIf="hasMore()" (click)="loadMoreMessages()" class="load-more">
      Load older messages
    </button>

    <div *ngFor="let msg of messages()" 
         class="message" 
         [class.own]="msg.isOwnMessage">
      <img [src]="msg.profileImageUrl || 'assets/default-avatar.png'" 
           class="avatar"
           *ngIf="!msg.isOwnMessage">
      <div class="message-content">
        <div class="message-header" *ngIf="!msg.isOwnMessage">
          <span class="sender">{{ msg.userName }}</span>
          <span class="time">{{ msg.sentAt | date:'shortTime' }}</span>
        </div>
        <div class="message-body">
          {{ msg.content }}
          <span class="edited" *ngIf="msg.isEdited">(edited)</span>
        </div>
        <div class="message-time" *ngIf="msg.isOwnMessage">
          {{ msg.sentAt | date:'shortTime' }}
        </div>
      </div>
    </div>
  </div>

  <!-- Typing indicator -->
  <div class="typing-indicator" *ngIf="typingUsers().size > 0">
    {{ getTypingText() }}
  </div>

  <!-- Input -->
  <div class="message-input">
    <input type="text"
           [(ngModel)]="messageInput"
           (ngModelChange)="onInputChange()"
           (keyup.enter)="sendMessage()"
           placeholder="Type a message..."
           [disabled]="isSending()">
    <button (click)="sendMessage()" [disabled]="!messageInput() || isSending()">
      <span *ngIf="!isSending()">Send</span>
      <span *ngIf="isSending()">Sending...</span>
    </button>
  </div>
</div>
```

---

## Error Handling

### Common Errors

| Status | Error | Handling |
|--------|-------|----------|
| 400 | Validation error | Display field-specific errors |
| 401 | Unauthorized | Redirect to login |
| 403 | Not participant / Not owner | Show access denied message |
| 404 | Hub not found | Show "Hub not found" page |
| 409 | Already participant | Ignore, already in hub |
| 429 | Rate limited (hub creation) | Show "Wait 24h" message |

### SignalR Reconnection

```typescript
// The SignalR service handles automatic reconnection
// After reconnection, it rejoins all active hubs

this.hubConnection.onreconnected(() => {
  // Rejoin all hubs
  this.activeHubs.forEach(hubCode => {
    this.joinHub(hubCode);
  });
});
```

---

## Quick Reference Table

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/hubs` | ❌ | List all hubs (paginated) |
| GET | `/api/hubs/search` | ❌ | Search hubs |
| GET | `/api/hubs/my-hubs` | ✅ | Get user's hubs |
| GET | `/api/hubs/{hubCode}` | ✅ | Get hub details |
| POST | `/api/hubs` | ✅ | Create hub |
| PUT | `/api/hubs/{hubCode}` | ✅ Owner | Update hub |
| DELETE | `/api/hubs/{hubCode}` | ✅ Owner | Delete hub |
| POST | `/api/hubs/{hubCode}/join` | ✅ | Join hub |
| POST | `/api/hubs/{hubCode}/leave` | ✅ | Leave hub |
| GET | `/api/hubs/{hubCode}/participants` | ✅ | Get participants |
| POST | `/api/hubs/{hubCode}/invite` | ✅ | Invite user |
| GET | `/api/hubs/{hubCode}/participants/pending` | ✅ Owner | Get pending requests |
| POST | `/api/hubs/{hubCode}/participants/{id}/approve` | ✅ Owner | Approve request |
| POST | `/api/hubs/{hubCode}/participants/{id}/reject` | ✅ Owner | Reject request |
| POST | `/api/hubs/{hubCode}/participants/{id}/remove` | ✅ Owner | Remove participant |
| GET | `/api/hubs/{hubCode}/messages` | ✅ | Get messages |
| POST | `/api/hubs/{hubCode}/messages` | ✅ | Send message |
| PUT | `/api/hubs/{hubCode}/messages/{id}` | ✅ | Edit message |
| DELETE | `/api/hubs/{hubCode}/messages/{id}` | ✅ | Delete message |

---

## SignalR Events Reference

| Event | Direction | Data | Description |
|-------|-----------|------|-------------|
| `ReceiveMessage` | Server → Client | SignalRMessage | New message received |
| `MessageEdited` | Server → Client | { messageId, newContent, editedAt } | Message was edited |
| `MessageDeleted` | Server → Client | { messageId } | Message was deleted |
| `UserJoined` | Server → Client | SignalRPresenceEvent | User joined hub |
| `UserLeft` | Server → Client | SignalRPresenceEvent | User left hub |
| `UserOnline` | Server → Client | SignalRPresenceEvent | User came online |
| `UserOffline` | Server → Client | SignalRPresenceEvent | User went offline |
| `UserTyping` | Server → Client | SignalRTypingEvent | Typing indicator |
| `OnlineUsers` | Server → Client | SignalROnlineUsers | List of online users |
| `JoinApproved` | Server → Client | SignalRJoinApproved | Join request approved |
| `JoinRejected` | Server → Client | SignalRJoinRejected | Join request rejected |
| `RemovedFromHub` | Server → Client | { hubCode, hubTitle, reason? } | Removed from hub |
| `JoinRequest` | Server → Client | { hubCode, requesterId, requesterName } | New join request (owner) |

### Client → Server Methods

| Method | Parameters | Description |
|--------|------------|-------------|
| `JoinHub` | hubCode: string | Join hub's SignalR group |
| `LeaveHub` | hubCode: string | Leave hub's SignalR group |
| `StartTyping` | hubCode: string | Start typing indicator |
| `StopTyping` | hubCode: string | Stop typing indicator |
| `SendMessage` | hubCode: string, message: string | Send message (use REST for persistence) |

---

## Base URL

- **Development:** `https://localhost:7068`
- **SignalR Hub:** `https://localhost:7068/hubs/dealhub`
- **Production:** Configure in `environment.prod.ts`
