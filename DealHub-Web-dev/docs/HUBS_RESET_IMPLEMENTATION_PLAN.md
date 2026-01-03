# 🔄 Hubs & Chat Complete Reset & Rebuild Plan

## 📋 Project Overview

**Goal:** Complete rebuild of the Hubs & Chat feature with proper filtering, pagination, and real-time messaging.

**Base API URL:** `https://localhost:7068/api/Hubs`

**Key Requirements:**

1. ✅ Users can create 1 hub every 24 hours
2. ✅ "My Hubs" page with offer filtering and created/joined tabs
3. ✅ View Offer page displays all active hubs for that offer
4. ✅ Real-time chat in hub rooms
5. ✅ Proper error handling and user feedback

---

## 🗂️ File Structure Plan

```
src/app/
├── core/
│   ├── models/
│   │   └── hub.models.ts ✅ (Update to match API exactly)
│   └── services/
│       └── hub.service.ts ✅ (Complete rewrite)
│
├── features/
│   └── hubs/
│       ├── hubs.routes.ts ✅ (Update routes)
│       │
│       ├── pages/
│       │   ├── hub-browse/              [NEW] Public hub browsing
│       │   │   ├── hub-browse.component.ts
│       │   │   ├── hub-browse.component.html
│       │   │   └── hub-browse.component.scss
│       │   │
│       │   ├── my-hubs/                 [REBUILD] User's hubs with filters
│       │   │   ├── my-hubs.component.ts
│       │   │   ├── my-hubs.component.html
│       │   │   └── my-hubs.component.scss
│       │   │
│       │   ├── hub-create/              [REBUILD] Create hub form
│       │   │   ├── hub-create.component.ts
│       │   │   ├── hub-create.component.html
│       │   │   └── hub-create.component.scss
│       │   │
│       │   ├── hub-chat/                [REBUILD] Chat room
│       │   │   ├── hub-chat.component.ts
│       │   │   ├── hub-chat.component.html
│       │   │   └── hub-chat.component.scss
│       │   │
│       │   └── offer-hubs/              [NEW] Hubs for specific offer
│       │       ├── offer-hubs.component.ts
│       │       ├── offer-hubs.component.html
│       │       └── offer-hubs.component.scss
│       │
│       ├── components/
│       │   ├── hub-card/                [NEW] Reusable hub card
│       │   │   ├── hub-card.component.ts
│       │   │   ├── hub-card.component.html
│       │   │   └── hub-card.component.scss
│       │   │
│       │   ├── chat-message/            [NEW] Message bubble
│       │   │   ├── chat-message.component.ts
│       │   │   ├── chat-message.component.html
│       │   │   └── chat-message.component.scss
│       │   │
│       │   ├── hub-participants/        [NEW] Participants list
│       │   │   ├── hub-participants.component.ts
│       │   │   ├── hub-participants.component.html
│       │   │   └── hub-participants.component.scss
│       │   │
│       │   └── hub-filters/             [NEW] Filter sidebar
│       │       ├── hub-filters.component.ts
│       │       ├── hub-filters.component.html
│       │       └── hub-filters.component.scss
│       │
│       └── services/
│           └── signalr.service.ts       [NEW] Real-time messaging
│
└── shared/
    └── services/
        └── toast.service.ts ✅ (Already exists)
```

---

## 📦 Phase 1: Core Setup (Models & Service)

### 1.1 Update Hub Models

**File:** `src/app/core/models/hub.models.ts`

**Action:** Complete rewrite to match API documentation exactly

```typescript
// ============ Enums ============

export type HubStatus = 'Open' | 'Full' | 'Completed' | 'Cancelled';
export type ParticipantStatus = 'Pending' | 'Active' | 'Left' | 'Kicked';
export type MessageType = 'Text' | 'Image' | 'File' | 'System';

// ============ Hub DTOs ============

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

// ============ Request DTOs ============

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

// ============ Query Params ============

export interface HubQueryParams {
  searchTerm?: string;
  governorateId?: number;
  cityId?: number;
  offerId?: number;
  status?: HubStatus;
  isPrivate?: boolean;
  pageNumber?: number;
  pageSize?: number;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

export interface MyHubsQueryParams {
  page?: number;
  pageSize?: number;
  offerId?: number;
  governorateId?: number;
  cityId?: number;
}
```

### 1.2 Rewrite Hub Service

**File:** `src/app/core/services/hub.service.ts`

**Action:** Complete rewrite with all 19 endpoints from API documentation

```typescript
import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  HubDto,
  HubDetailsDto,
  MyHubDto,
  HubParticipantDto,
  HubMessageDto,
  CreateHubDto,
  UpdateHubDto,
  SendMessageDto,
  InviteUserDto,
  PaginatedResult,
  HubQueryParams,
  MyHubsQueryParams,
} from '../models/hub.models';

@Injectable({ providedIn: 'root' })
export class HubService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/Hubs`;

  // ==================== BROWSE HUBS ====================

  /**
   * GET /api/Hubs
   * Browse all available hubs with filters
   */
  getHubs(params?: HubQueryParams): Observable<PaginatedResult<HubDto>> {
    let httpParams = new HttpParams();

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }

    return this.http.get<PaginatedResult<HubDto>>(this.baseUrl, { params: httpParams });
  }

  /**
   * GET /api/Hubs/search?q={query}
   * Quick search hubs by title or hub code
   */
  searchHubs(
    query: string,
    filters?: {
      offerId?: number;
      governorateId?: number;
      page?: number;
      pageSize?: number;
    }
  ): Observable<PaginatedResult<HubDto>> {
    let params = new HttpParams().set('q', query);

    if (filters) {
      if (filters.offerId) params = params.set('offerId', filters.offerId.toString());
      if (filters.governorateId)
        params = params.set('governorateId', filters.governorateId.toString());
      if (filters.page) params = params.set('page', filters.page.toString());
      if (filters.pageSize) params = params.set('pageSize', filters.pageSize.toString());
    }

    return this.http.get<PaginatedResult<HubDto>>(`${this.baseUrl}/search`, { params });
  }

  /**
   * GET /api/Hubs/my-hubs
   * Get current user's hubs (created or joined) with filters
   */
  getMyHubs(filters?: MyHubsQueryParams): Observable<PaginatedResult<MyHubDto>> {
    let params = new HttpParams()
      .set('page', (filters?.page || 1).toString())
      .set('pageSize', (filters?.pageSize || 20).toString());

    if (filters?.offerId) params = params.set('offerId', filters.offerId.toString());
    if (filters?.governorateId)
      params = params.set('governorateId', filters.governorateId.toString());
    if (filters?.cityId) params = params.set('cityId', filters.cityId.toString());

    return this.http.get<PaginatedResult<MyHubDto>>(`${this.baseUrl}/my-hubs`, { params });
  }

  /**
   * GET /api/Hubs/{hubCode}
   * Get full hub details with participants and recent messages
   */
  getHubByCode(hubCode: string): Observable<HubDetailsDto> {
    return this.http.get<HubDetailsDto>(`${this.baseUrl}/${hubCode}`);
  }

  // ==================== HUB CRUD ====================

  /**
   * POST /api/Hubs
   * Create a new hub (rate limited: 1 per 24 hours)
   */
  createHub(dto: CreateHubDto): Observable<HubDetailsDto> {
    return this.http.post<HubDetailsDto>(this.baseUrl, dto);
  }

  /**
   * PUT /api/Hubs/{hubCode}
   * Update hub details (owner only)
   */
  updateHub(hubCode: string, dto: UpdateHubDto): Observable<HubDetailsDto> {
    return this.http.put<HubDetailsDto>(`${this.baseUrl}/${hubCode}`, dto);
  }

  /**
   * DELETE /api/Hubs/{hubCode}
   * Delete hub (owner only)
   */
  deleteHub(hubCode: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${hubCode}`);
  }

  // ==================== MEMBERSHIP ====================

  /**
   * POST /api/Hubs/{hubCode}/join
   * Join a hub
   */
  joinHub(hubCode: string): Observable<HubDetailsDto> {
    return this.http.post<HubDetailsDto>(`${this.baseUrl}/${hubCode}/join`, {});
  }

  /**
   * POST /api/Hubs/{hubCode}/leave
   * Leave a hub
   */
  leaveHub(hubCode: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${hubCode}/leave`, {});
  }

  // ==================== PARTICIPANTS ====================

  /**
   * GET /api/Hubs/{hubCode}/participants
   * Get all participants in a hub
   */
  getParticipants(hubCode: string): Observable<HubParticipantDto[]> {
    return this.http.get<HubParticipantDto[]>(`${this.baseUrl}/${hubCode}/participants`);
  }

  /**
   * GET /api/Hubs/{hubCode}/participants/pending
   * Get pending join requests (owner only)
   */
  getPendingParticipants(hubCode: string): Observable<HubParticipantDto[]> {
    return this.http.get<HubParticipantDto[]>(`${this.baseUrl}/${hubCode}/participants/pending`);
  }

  /**
   * POST /api/Hubs/{hubCode}/invite
   * Invite a user to the hub
   */
  inviteUser(hubCode: string, dto: InviteUserDto): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/${hubCode}/invite`, dto);
  }

  /**
   * POST /api/Hubs/{hubCode}/participants/{userId}/approve
   * Approve a pending join request (owner only)
   */
  approveParticipant(hubCode: string, userId: number): Observable<HubParticipantDto> {
    return this.http.post<HubParticipantDto>(
      `${this.baseUrl}/${hubCode}/participants/${userId}/approve`,
      {}
    );
  }

  /**
   * POST /api/Hubs/{hubCode}/participants/{userId}/reject
   * Reject a pending join request (owner only)
   */
  rejectParticipant(
    hubCode: string,
    userId: number,
    reason?: string
  ): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.baseUrl}/${hubCode}/participants/${userId}/reject`,
      reason ? { reason } : {}
    );
  }

  /**
   * POST /api/Hubs/{hubCode}/participants/{userId}/remove
   * Remove a participant from hub (owner only)
   */
  removeParticipant(
    hubCode: string,
    userId: number,
    reason?: string
  ): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.baseUrl}/${hubCode}/participants/${userId}/remove`,
      reason ? { reason } : {}
    );
  }

  // ==================== MESSAGES ====================

  /**
   * GET /api/Hubs/{hubCode}/messages
   * Get hub messages with pagination
   */
  getMessages(
    hubCode: string,
    options?: {
      page?: number;
      pageSize?: number;
      before?: Date;
    }
  ): Observable<PaginatedResult<HubMessageDto>> {
    let params = new HttpParams();

    if (options) {
      if (options.page) params = params.set('page', options.page.toString());
      if (options.pageSize) params = params.set('pageSize', options.pageSize.toString());
      if (options.before) params = params.set('before', options.before.toISOString());
    }

    return this.http.get<PaginatedResult<HubMessageDto>>(`${this.baseUrl}/${hubCode}/messages`, {
      params,
    });
  }

  /**
   * POST /api/Hubs/{hubCode}/messages
   * Send a message in the hub
   */
  sendMessage(hubCode: string, dto: SendMessageDto): Observable<HubMessageDto> {
    return this.http.post<HubMessageDto>(`${this.baseUrl}/${hubCode}/messages`, dto);
  }

  /**
   * PUT /api/Hubs/{hubCode}/messages/{messageId}
   * Edit your own message
   */
  editMessage(hubCode: string, messageId: number, messageText: string): Observable<HubMessageDto> {
    return this.http.put<HubMessageDto>(`${this.baseUrl}/${hubCode}/messages/${messageId}`, {
      messageText,
    });
  }

  /**
   * DELETE /api/Hubs/{hubCode}/messages/{messageId}
   * Delete a message (own or owner)
   */
  deleteMessage(hubCode: string, messageId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${hubCode}/messages/${messageId}`);
  }
}
```

---

## 📦 Phase 2: Routing Setup

### 2.1 Update Hubs Routes

**File:** `src/app/features/hubs/hubs.routes.ts`

```typescript
import { Routes } from '@angular/router';
import { authGuard } from '../../core/guards/auth.guard';

export const HUBS_ROUTES: Routes = [
  // Public hub browsing
  {
    path: '',
    loadComponent: () =>
      import('./pages/hub-browse/hub-browse.component').then((m) => m.HubBrowseComponent),
    title: 'Browse Hubs - DealHub',
  },

  // My Hubs (authenticated users only)
  {
    path: 'my',
    loadComponent: () => import('./pages/my-hubs/my-hubs.component').then((m) => m.MyHubsComponent),
    canActivate: [authGuard],
    title: 'My Hubs - DealHub',
  },

  // Create new hub (authenticated users only)
  {
    path: 'create',
    loadComponent: () =>
      import('./pages/hub-create/hub-create.component').then((m) => m.HubCreateComponent),
    canActivate: [authGuard],
    title: 'Create Hub - DealHub',
  },

  // View hubs for specific offer (public)
  {
    path: 'offer/:offerId',
    loadComponent: () =>
      import('./pages/offer-hubs/offer-hubs.component').then((m) => m.OfferHubsComponent),
    title: 'Offer Hubs - DealHub',
  },

  // Hub chat room (authenticated users only, must be after static routes)
  {
    path: ':hubCode',
    loadComponent: () =>
      import('./pages/hub-chat/hub-chat.component').then((m) => m.HubChatComponent),
    canActivate: [authGuard],
    title: 'Hub Chat - DealHub',
  },
];
```

---

## 📦 Phase 3: Component Implementation

### 3.1 My Hubs Page (Priority 1)

**File:** `src/app/features/hubs/pages/my-hubs/my-hubs.component.ts`

**Features:**

- Tab navigation: "Created by Me" | "Joined"
- Filter by Offer (dropdown with user's active offers)
- Display hub cards in grid
- Click card → Navigate to chat room
- Show unread message count badges
- Loading/empty states

**Key Implementation Points:**

```typescript
- Use signal for active tab: signal<'created' | 'joined'>('created')
- Filter hubs client-side after fetching from API
- API returns all user's hubs, we filter by isOwner flag
- Offer filter dropdown populated from OffersService.getMyOffers()
- Display: Hub title, offer name, member count, last message, unread count
```

### 3.2 Offer Hubs Page (Priority 2)

**File:** `src/app/features/hubs/pages/offer-hubs/offer-hubs.component.ts`

**Features:**

- Display all active hubs for a specific offer
- Called from offer detail page
- Filter by status (Open only by default)
- Show join button for each hub
- Display hub cards with: participants count, status, meetup location/date

**Key Implementation Points:**

```typescript
- Get offerId from route params
- Call hubService.getHubs({ offerId, status: 'Open' })
- Show "Join Hub" button → call joinHub() → navigate to chat
- Handle full hubs (disable join button)
- Handle private hubs (show "Request to Join")
```

### 3.3 Hub Chat Room (Priority 3)

**File:** `src/app/features/hubs/pages/hub-chat/hub-chat.component.ts`

**Features:**

- Real-time messaging with SignalR
- Display messages in chat bubbles
- Show participants sidebar
- Hub details header (title, offer, participants count)
- Message input with send button
- Load older messages on scroll up
- Edit/delete own messages
- Owner controls (kick participants, update hub details)

**Key Implementation Points:**

```typescript
- Initialize SignalR connection on ngOnInit
- Load hub details + recent messages
- Subscribe to real-time message events
- Auto-scroll to bottom on new message
- Infinite scroll for message history
- Message type indicators (text, image, file, system)
```

### 3.4 Hub Create Page (Priority 4)

**File:** `src/app/features/hubs/pages/hub-create/hub-create.component.ts`

**Features:**

- Form with validation
- Pre-fill offer if coming from offer detail page
- Governorate/City dropdowns
- Meetup date/location optional fields
- Rate limit error handling (24-hour cooldown)
- Success → Navigate to new hub chat

**Key Implementation Points:**

```typescript
- Reactive form with validators
- Check queryParams for pre-selected offerId
- Handle 400 error with rate limit message
- Extract "Next available" time from error response
- Show success toast with hub code
```

### 3.5 Hub Browse Page (Priority 5)

**File:** `src/app/features/hubs/pages/hub-browse/hub-browse.component.ts`

**Features:**

- Public hub browsing
- Filters: Governorate, City, Offer, Status
- Search by title/hub code
- Pagination
- Hub cards with join button

---

## 📦 Phase 4: Reusable Components

### 4.1 Hub Card Component

**File:** `src/app/features/hubs/components/hub-card/hub-card.component.ts`

**Props:**

```typescript
@Input() hub!: HubDto | MyHubDto;
@Input() showJoinButton = false;
@Input() showUnreadBadge = false;
@Output() joinClicked = new EventEmitter<number>();
@Output() cardClicked = new EventEmitter<number>();
```

**Display:**

- Hub title
- Offer name + image
- Participants count (X/Y)
- Status badge (Open/Full/Completed/Cancelled)
- Last message (if MyHubDto)
- Unread count badge (if MyHubDto)
- Owner badge (if MyHubDto.isOwner)
- Join button (conditional)

### 4.2 Chat Message Component

**File:** `src/app/features/hubs/components/chat-message/chat-message.component.ts`

**Props:**

```typescript
@Input() message!: HubMessageDto;
@Input() isOwner = false;
@Output() editClicked = new EventEmitter<number>();
@Output() deleteClicked = new EventEmitter<number>();
```

**Display:**

- Message bubble (left/right based on isOwnMessage)
- Sender avatar + name
- Message content
- Timestamp (with "edited" indicator)
- Attachment preview (if any)
- Edit/Delete buttons (if own message or hub owner)

### 4.3 Hub Participants Component

**File:** `src/app/features/hubs/components/hub-participants/hub-participants.component.ts`

**Props:**

```typescript
@Input() participants: HubParticipantDto[] = [];
@Input() isOwner = false;
@Input() hubCode!: string;
@Output() participantRemoved = new EventEmitter<number>();
```

**Display:**

- Participants list with avatars
- Owner crown icon
- Status indicator (Active/Pending)
- Remove button (owner only, for non-owner participants)

---

## 📦 Phase 5: SignalR Real-Time Service

### 5.1 SignalR Service

**File:** `src/app/features/hubs/services/signalr.service.ts`

**Features:**

- Connect to hub: `/hubs/dealhub`
- Join hub room
- Listen for new messages
- Listen for user joined/left events
- Emit messages

**Key Methods:**

```typescript
- startConnection(): Promise<void>
- stopConnection(): Promise<void>
- joinHub(hubCode: string): Promise<void>
- leaveHub(hubCode: string): Promise<void>
- onMessageReceived(callback: (message: HubMessageDto) => void)
- onUserJoined(callback: (user: HubParticipantDto) => void)
- onUserLeft(callback: (userId: number) => void)
```

---

## 📦 Phase 6: Integration Points

### 6.1 Home Sidebar - "My Hubs" Button

**File:** `src/app/layout/home-navbar/home-navbar.component.ts`

**Action:** Update navigation to `/hubs/my`

```typescript
navigateToMyHubs(): void {
  this.router.navigate(['/hubs/my']);
}
```

### 6.2 Offer Detail Page - "View Hubs" Button

**File:** `src/app/features/offers/pages/offer-detail/offer-detail.component.ts`

**Action:** Add button that navigates to `/hubs/offer/{offerId}`

```typescript
viewHubsForOffer(): void {
  this.router.navigate(['/hubs/offer', this.offer.id]);
}
```

**Template Addition:**

```html
<button class="btn-primary" (click)="viewHubsForOffer()" *ngIf="offer.status === 'Active'">
  <i class="icon-users"></i>
  View Group Buying Hubs
  <span class="badge" *ngIf="activeHubCount > 0">{{ activeHubCount }}</span>
</button>
```

### 6.3 Offer Detail Page - "Create Hub" Button

**Action:** Add button that navigates to `/hubs/create?offerId={id}`

```typescript
createHubForOffer(): void {
  this.router.navigate(['/hubs/create'], {
    queryParams: { offerId: this.offer.id }
  });
}
```

---

## 🎯 Implementation Order

### Sprint 1: Core Foundation (2-3 days)

1. ✅ Update `hub.models.ts` with correct types
2. ✅ Rewrite `hub.service.ts` with all 19 endpoints
3. ✅ Update `hubs.routes.ts` with new routing structure
4. ✅ Create SignalR service skeleton

### Sprint 2: My Hubs Page (2 days)

1. ✅ Create My Hubs page component
2. ✅ Implement tab navigation (Created/Joined)
3. ✅ Implement offer filter dropdown
4. ✅ Create hub card component (reusable)
5. ✅ Display hubs in grid
6. ✅ Add navigation to chat room
7. ✅ Test filtering logic

### Sprint 3: Offer Hubs Page (1 day)

1. ✅ Create Offer Hubs page component
2. ✅ Fetch hubs by offerId
3. ✅ Display hub cards with join button
4. ✅ Implement join hub functionality
5. ✅ Add to offer detail page

### Sprint 4: Hub Chat Room (3-4 days)

1. ✅ Create Hub Chat page component
2. ✅ Implement SignalR connection
3. ✅ Create chat message component
4. ✅ Create participants sidebar component
5. ✅ Load hub details + messages
6. ✅ Real-time message sending/receiving
7. ✅ Infinite scroll for history
8. ✅ Edit/delete message functionality
9. ✅ Owner controls (kick, update hub)

### Sprint 5: Hub Create Page (1-2 days)

1. ✅ Create Hub Create page component
2. ✅ Build reactive form with validation
3. ✅ Implement rate limit error handling
4. ✅ Pre-fill offer from query params
5. ✅ Test end-to-end flow

### Sprint 6: Hub Browse Page (1 day)

1. ✅ Create Hub Browse page component
2. ✅ Implement filters sidebar
3. ✅ Add search functionality
4. ✅ Implement pagination
5. ✅ Reuse hub card component

### Sprint 7: Integration & Polish (1 day)

1. ✅ Update home sidebar navigation
2. ✅ Add buttons to offer detail page
3. ✅ Test all user flows
4. ✅ Fix bugs and edge cases
5. ✅ Add loading states and error handling

---

## 🧪 Testing Checklist

### User Flow 1: Create Hub

- [ ] User clicks "Create Hub" from offer detail page
- [ ] Form pre-fills with offer
- [ ] User fills required fields
- [ ] Submit creates hub successfully
- [ ] User redirected to hub chat room
- [ ] Trying to create second hub shows rate limit error

### User Flow 2: My Hubs Filtering

- [ ] User navigates to "My Hubs"
- [ ] Sees tabs: "Created by Me" | "Joined"
- [ ] Switch tabs filters correctly
- [ ] Offer dropdown filters hubs by offer
- [ ] Clicking hub card opens chat room
- [ ] Unread count displays correctly

### User Flow 3: Join Hub from Offer

- [ ] User views offer detail page
- [ ] Clicks "View Hubs" button
- [ ] Sees list of active hubs for offer
- [ ] Clicks "Join Hub" on open hub
- [ ] Successfully joins and navigates to chat
- [ ] Full hubs show disabled join button
- [ ] Private hubs show "Request to Join"

### User Flow 4: Hub Chat

- [ ] User enters hub chat room
- [ ] Sees existing messages
- [ ] Can send new message
- [ ] Message appears in real-time
- [ ] Other users' messages appear live
- [ ] Can scroll up to load history
- [ ] Can edit own messages
- [ ] Can delete own messages
- [ ] Owner can see participant controls

### User Flow 5: Hub Browsing

- [ ] User visits `/hubs` (public)
- [ ] Sees all public hubs
- [ ] Can filter by governorate/city
- [ ] Can search by title
- [ ] Pagination works
- [ ] Join button functional

---

## 🔧 Key Technical Notes

### Error Handling Patterns

```typescript
// Rate Limit Error (Create Hub)
if (err.status === 400 && err.error?.message?.includes('rate limit')) {
  const match = err.error.message.match(/Next available: (.+)/);
  const nextTime = match ? new Date(match[1]) : null;
  this.toast.error(`You can create one hub per day. Try again ${nextTime?.toLocaleString()}`);
}

// Hub Full Error (Join Hub)
if (err.status === 400 && err.error?.message?.includes('full')) {
  this.toast.warning('This hub is already full');
}

// Already Member Error (Join Hub)
if (err.status === 400 && err.error?.message?.includes('already a member')) {
  this.toast.info('You are already in this hub');
  this.router.navigate(['/hubs', hubCode]);
}

// Private Hub Error (Join Hub)
if (err.status === 400 && err.error?.message?.includes('private')) {
  this.toast.info('Join request sent to hub owner');
}

// Not Participant Error (View Messages)
if (err.status === 403) {
  this.toast.error('You must join this hub to view messages');
  this.router.navigate(['/hubs']);
}
```

### SignalR Connection Pattern

```typescript
// hub-chat.component.ts
ngOnInit(): void {
  this.hubCode = this.route.snapshot.params['hubCode'];
  this.loadHubDetails();
  this.connectToHub();
}

async connectToHub(): Promise<void> {
  await this.signalR.startConnection();
  await this.signalR.joinHub(this.hubCode);

  this.signalR.onMessageReceived((message) => {
    this.messages.push(message);
    this.scrollToBottom();
  });

  this.signalR.onUserJoined((user) => {
    this.participants.push(user);
    this.toast.info(`${user.userName} joined the hub`);
  });
}

ngOnDestroy(): void {
  this.signalR.leaveHub(this.hubCode);
  this.signalR.stopConnection();
}
```

---

## 📝 API Endpoint Quick Reference

| Method | Endpoint                                 | Purpose          | Auth         |
| ------ | ---------------------------------------- | ---------------- | ------------ |
| GET    | `/Hubs`                                  | Browse all hubs  | ❌           |
| GET    | `/Hubs/search?q=`                        | Search hubs      | ❌           |
| GET    | `/Hubs/my-hubs`                          | User's hubs      | ✅           |
| GET    | `/Hubs/{code}`                           | Hub details      | ✅           |
| POST   | `/Hubs`                                  | Create hub       | ✅           |
| PUT    | `/Hubs/{code}`                           | Update hub       | ✅ Owner     |
| DELETE | `/Hubs/{code}`                           | Delete hub       | ✅ Owner     |
| POST   | `/Hubs/{code}/join`                      | Join hub         | ✅           |
| POST   | `/Hubs/{code}/leave`                     | Leave hub        | ✅           |
| GET    | `/Hubs/{code}/participants`              | Get participants | ✅           |
| GET    | `/Hubs/{code}/participants/pending`      | Pending requests | ✅ Owner     |
| POST   | `/Hubs/{code}/invite`                    | Invite user      | ✅           |
| POST   | `/Hubs/{code}/participants/{id}/approve` | Approve request  | ✅ Owner     |
| POST   | `/Hubs/{code}/participants/{id}/reject`  | Reject request   | ✅ Owner     |
| POST   | `/Hubs/{code}/participants/{id}/remove`  | Kick user        | ✅ Owner     |
| GET    | `/Hubs/{code}/messages`                  | Get messages     | ✅ Member    |
| POST   | `/Hubs/{code}/messages`                  | Send message     | ✅ Member    |
| PUT    | `/Hubs/{code}/messages/{id}`             | Edit message     | ✅ Own       |
| DELETE | `/Hubs/{code}/messages/{id}`             | Delete message   | ✅ Own/Owner |

---

## ✅ Success Criteria

1. ✅ User can create exactly 1 hub per 24 hours
2. ✅ "My Hubs" page displays user's hubs with offer filter
3. ✅ "My Hubs" page has "Created by Me" and "Joined" tabs
4. ✅ Offer detail page shows all active hubs for that offer
5. ✅ User can join hub from offer hubs page
6. ✅ Hub chat room has real-time messaging
7. ✅ User can view message history
8. ✅ Hub owner can manage participants
9. ✅ All error states handled gracefully
10. ✅ Loading states displayed during API calls

---

**Estimated Total Time:** 10-14 days (2 weeks)

**Priority:** High - Core feature for collaborative purchasing

**Dependencies:**

- Backend API must be running on port 7068
- SignalR hub must be configured at `/hubs/dealhub`
- User authentication working
- Offers API working (for offer filtering)

---

_Last Updated: December 3, 2025_
_Created by: GitHub Copilot_
