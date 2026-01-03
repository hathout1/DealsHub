# Hubs Implementation Progress

## ✅ Completed (Phase 1-2)

### 1. Package Installation

- ✅ @microsoft/signalr installed and available

### 2. Models Created

- ✅ `src/app/core/models/hub.models.ts`
  - All enums: HubStatus, ParticipantStatus, MessageType
  - All DTOs: HubDto, HubDetailsDto, MyHubDto, HubParticipantDto, HubMessageDto
  - All Request DTOs: CreateHubRequest, UpdateHubRequest, SendMessageRequest, etc.
  - All SignalR event types
  - PaginatedResult<T> generic

### 3. Services Created

- ✅ `src/app/core/services/hub.service.ts` - Complete REST API service with:

  - Hub CRUD: getAll, search, getMyHubs, getByCode, create, update, delete
  - Participation: join, leave, getParticipants, inviteUser
  - Owner features: getPendingRequests, approveParticipant, rejectParticipant, removeParticipant
  - Messaging: getMessages, sendMessage, editMessage, deleteMessage

- ⚠️ `src/app/core/services/signalr.service.ts` - Basic implementation exists
  - Needs enhancement for hub-specific features
  - Should add: signal-based state, event subjects, typing indicators

## 🔄 Next Steps (Phase 3-5)

### Phase 3: Components Structure

Create directory: `src/app/features/hubs/`

**Required Components:**

1. **hub-list/** - Browse all hubs

   - Paginated grid/list
   - Filters (governorate, offer, status)
   - Search bar
   - "Create Hub" button

2. **hub-chat/** - Main chat interface

   - Header with hub info
   - Participants sidebar with online status
   - Messages container with infinite scroll
   - Typing indicator
   - Message input with typing detection
   - Real-time SignalR integration

3. **my-hubs/** - Sidebar component

   - List user's hubs
   - Unread count badges
   - Last message preview
   - Quick navigation

4. **hub-create/** - Create/Edit hub

   - Form with validation
   - Governorate/City selection
   - Date picker for meetup
   - Privacy toggle

5. **hub-participants/** - Participants management

   - List with online indicators
   - Owner controls (approve/reject/remove)
   - Pending requests list

6. **hubs.routes.ts** - Routing configuration

### Phase 4: SignalR Enhancement

Update `signalr.service.ts` to add:

- Connection state signal
- Event subjects for all hub events
- Methods: joinHub, leaveHub, startTyping, stopTyping
- Auto-rejoin on reconnect
- Error handling

### Phase 5: App Integration

1. Connect SignalR on login in `app.component.ts`
2. Add hub navigation to navbar
3. Add my-hubs sidebar to layout
4. Handle SignalR events globally (notifications)

## 📋 Component Implementation Guide

### Hub List Component Template

```html
<div class="hubs-page">
  <div class="header">
    <h1>Discover Hubs</h1>
    <button (click)="openCreateHub()">Create Hub</button>
  </div>

  <div class="filters">
    <input type="text" [(ngModel)]="searchQuery()" placeholder="Search hubs..." />
    <select [(ngModel)]="filterGovernorat()" e>
      <option value="">All Governorates</option>
      @for (gov of governorates(); track gov.id) {
      <option [value]="gov.id">{{ gov.name }}</option>
      }
    </select>
  </div>

  <div class="hubs-grid">
    @for (hub of hubs(); track hub.id) {
    <div class="hub-card" (click)="openHub(hub.hubCode)">
      <h3>{{ hub.title }}</h3>
      <p>{{ hub.offerTitle }}</p>
      <span class="participants"> {{ hub.currentParticipants }}/{{ hub.maxParticipants }} </span>
      <span class="location">{{ hub.governorateName }}</span>
    </div>
    }
  </div>

  @if (hasMore()) {
  <button (click)="loadMore()">Load More</button>
  }
</div>
```

### Hub Chat Component Template

```html
<div class="hub-chat">
  <!-- Header -->
  <div class="chat-header">
    <h2>{{ hub()?.title }}</h2>
    <span>{{ hub()?.currentParticipants }}/{{ hub()?.maxParticipants }} members</span>
  </div>

  <!-- Main Content -->
  <div class="chat-container">
    <!-- Participants Sidebar -->
    <aside class="participants">
      <h3>Participants</h3>
      @for (p of participants(); track p.userId) {
      <div class="participant" [class.online]="onlineUsers().has(p.userId)">
        <img [src]="p.profileImageUrl || 'assets/default-avatar.png'" />
        <span>{{ p.userName }}</span>
        @if (p.isOwner) {
        <span class="badge">Owner</span>
        } @if (onlineUsers().has(p.userId)) {
        <span class="online-dot"></span>
        }
      </div>
      }
    </aside>

    <!-- Messages -->
    <div class="messages-area">
      <div class="messages" (scroll)="onScroll($event)">
        @if (hasMore()) {
        <button (click)="loadMoreMessages()">Load older messages</button>
        } @for (msg of messages(); track msg.id) {
        <div class="message" [class.own]="msg.isOwnMessage">
          @if (!msg.isOwnMessage) {
          <img [src]="msg.profileImageUrl || 'assets/default-avatar.png'" class="avatar" />
          }
          <div class="content">
            @if (!msg.isOwnMessage) {
            <div class="header">
              <span class="name">{{ msg.userName }}</span>
              <span class="time">{{ msg.sentAt | date:'shortTime' }}</span>
            </div>
            }
            <div class="body">
              {{ msg.content }} @if (msg.isEdited) {
              <span class="edited">(edited)</span>
              }
            </div>
          </div>
        </div>
        }
      </div>

      <!-- Typing Indicator -->
      @if (typingUsers().size > 0) {
      <div class="typing">{{ getTypingText() }}</div>
      }

      <!-- Input -->
      <div class="input-area">
        <input
          type="text"
          [(ngModel)]="messageInput()"
          (ngModelChange)="onInputChange()"
          (keyup.enter)="sendMessage()"
          placeholder="Type a message..."
          [disabled]="isSending()"
        />
        <button (click)="sendMessage()" [disabled]="!messageInput() || isSending()">Send</button>
      </div>
    </div>
  </div>
</div>
```

### Hub Chat Component TypeScript

```typescript
import { Component, OnInit, OnDestroy, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { HubService } from '../../core/services/hub.service';
import { SignalRService } from '../../core/services/signalr.service';
import { AuthService } from '../../core/services/auth.service';
import {
  MessageType,
  HubDetailsDto,
  HubMessageDto,
  HubParticipantDto,
} from '../../core/models/hub.models';

@Component({
  selector: 'app-hub-chat',
  standalone: true,
  templateUrl: './hub-chat.component.html',
  styleUrls: ['./hub-chat.component.scss'],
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
    await this.loadHub();
    await this.connectSignalR();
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

    const messagesResult = await this.hubService.getMessages(this.hubCode()).toPromise();
    this.messages.set(messagesResult!.data.reverse());
    this.hasMore.set(messagesResult!.pageNumber < messagesResult!.totalPages);
  }

  private async connectSignalR(): Promise<void> {
    const token = localStorage.getItem('token');
    if (token) {
      await this.signalR.connect(token);
      await this.signalR.joinHub(this.hubCode());
    }
  }

  private subscribeToEvents(): void {
    this.signalR.messageReceived$.pipe(takeUntil(this.destroy$)).subscribe((msg) => {
      const currentMessages = this.messages();
      this.messages.set([
        ...currentMessages,
        {
          id: msg.id,
          userId: msg.userId,
          userName: msg.userName,
          profileImageUrl: msg.profileImageUrl,
          content: msg.content,
          attachmentUrl: msg.attachmentUrl,
          sentAt: msg.sentAt,
          type: 0 as MessageType,
          isOwnMessage: msg.userId === this.authService.currentUserId,
          isEdited: false,
        },
      ]);
      this.scrollToBottom();
    });

    this.signalR.userOnline$.pipe(takeUntil(this.destroy$)).subscribe((event) => {
      const online = new Set(this.onlineUsers());
      online.add(event.userId);
      this.onlineUsers.set(online);
    });

    this.signalR.userOffline$.pipe(takeUntil(this.destroy$)).subscribe((event) => {
      const online = new Set(this.onlineUsers());
      online.delete(event.userId);
      this.onlineUsers.set(online);
    });

    this.signalR.userTyping$.pipe(takeUntil(this.destroy$)).subscribe((event) => {
      const typing = new Map(this.typingUsers());
      if (event.isTyping && event.userName) {
        typing.set(event.userId, event.userName);
      } else {
        typing.delete(event.userId);
      }
      this.typingUsers.set(typing);
    });
  }

  async sendMessage(): Promise<void> {
    const text = this.messageInput().trim();
    if (!text) return;

    this.isSending.set(true);
    this.stopTypingIndicator();

    try {
      await this.hubService
        .sendMessage(this.hubCode(), {
          messageText: text,
          messageType: MessageType.Text,
        })
        .toPromise();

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

  private scrollToBottom(): void {
    setTimeout(() => {
      const container = document.querySelector('.messages');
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

## 🚀 Quick Start Commands

```bash
# Create component structure
ng generate component features/hubs/hub-list --standalone
ng generate component features/hubs/hub-chat --standalone
ng generate component features/hubs/my-hubs --standalone
ng generate component features/hubs/hub-create --standalone
ng generate component features/hubs/hub-participants --standalone

# Or manually create the files following the structure above
```

## 📝 Environment Setup

Ensure `src/environments/environment.ts` has:

```typescript
export const environment = {
  production: false,
  apiUrl: 'https://localhost:7068',
  hubUrl: 'https://localhost:7068/hubs/dealhub',
};
```

## ⚡ Integration Points

1. **App Component** - Connect SignalR on login:

```typescript
// app.component.ts
constructor() {
  effect(() => {
    const user = this.auth.currentUser();
    if (user) {
      const token = localStorage.getItem('token');
      if (token) {
        this.signalR.connect(token);
      }
    } else {
      this.signalR.disconnect();
    }
  });
}
```

2. **Navbar** - Add hub links
3. **Layout** - Add my-hubs sidebar
4. **Routes** - Configure hub routes

## 📚 Reference

See `docs/ANGULAR_HUBS_INTEGRATION.md` for complete API documentation.
