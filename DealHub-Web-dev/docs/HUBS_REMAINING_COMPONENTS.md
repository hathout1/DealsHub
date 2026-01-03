# Remaining Hubs Components - Implementation Guide

## Status: Components Created

✅ hub-list (complete with HTML, SCSS, TS)
✅ hub-chat (TS complete - needs HTML & SCSS)

## Remaining Components

### 1. Hub Chat Component (HTML & SCSS needed)

#### hub-chat.component.html

```html
<div class="hub-chat-page">
  @if (isLoading()) {
  <div class="loading-full">
    <div class="spinner"></div>
    <p>Loading hub...</p>
  </div>
  } @else if (error()) {
  <div class="error-full">
    <h2>{{ error() }}</h2>
    <button class="btn btn-primary" (click)="goBack()">Go Back</button>
  </div>
  } @else if (hub()) {
  <!-- Header -->
  <div class="chat-header">
    <button class="back-btn" (click)="goBack()">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
      >
        <line x1="19" y1="12" x2="5" y2="12"></line>
        <polyline points="12 19 5 12 12 5"></polyline>
      </svg>
    </button>
    <div class="header-info">
      <h2>{{ hub()!.title }}</h2>
      <p>{{ hub()!.offerTitle }}</p>
    </div>
    <div class="header-actions">
      <span class="participants-badge">
        {{ hub()!.currentParticipants }}/{{ hub()!.maxParticipants }} members
      </span>
      @if (!isParticipant()) {
      <button class="btn btn-primary" (click)="joinHub()">Join Hub</button>
      } @else if (isParticipant() && !isOwner()) {
      <button class="btn btn-outline" (click)="leaveHub()">Leave Hub</button>
      }
    </div>
  </div>

  <!-- Main Content -->
  <div class="chat-container">
    <!-- Participants Sidebar -->
    <aside class="participants-sidebar">
      <h3>Participants</h3>
      <div class="participants-list">
        @for (p of participants(); track p.userId) {
        <div class="participant" [class.online]="onlineUsers().has(p.userId)">
          <img
            [src]="p.profileImageUrl || 'assets/default-avatar.png'"
            alt="{{ p.userName }}"
            class="avatar"
          />
          <div class="participant-info">
            <span class="name">{{ p.userName }}</span>
            @if (p.isOwner) {
            <span class="badge owner">Owner</span>
            } @if (p.status === ParticipantStatus.Pending) {
            <span class="badge pending">Pending</span>
            }
          </div>
          @if (onlineUsers().has(p.userId)) {
          <span class="online-dot"></span>
          }
        </div>
        }
      </div>
    </aside>

    <!-- Messages Area -->
    <div class="messages-section">
      <div class="messages-container" #messagesContainer>
        @if (hasMore()) {
        <button class="load-more-btn" (click)="loadMoreMessages()" [disabled]="isLoadingMessages()">
          @if (isLoadingMessages()) {
          <div class="spinner-small"></div>
          }
          <span>Load older messages</span>
        </button>
        } @for (msg of messages(); track msg.id) {
        <div class="message" [class.own]="msg.isOwnMessage">
          @if (!msg.isOwnMessage) {
          <img [src]="msg.profileImageUrl || 'assets/default-avatar.png'" class="message-avatar" />
          }
          <div class="message-content">
            @if (!msg.isOwnMessage) {
            <div class="message-header">
              <span class="sender-name">{{ msg.userName }}</span>
              <span class="message-time">{{ msg.sentAt | date:'shortTime' }}</span>
            </div>
            }
            <div class="message-body">
              {{ msg.content }} @if (msg.isEdited) {
              <span class="edited-label">(edited)</span>
              }
            </div>
            @if (msg.isOwnMessage) {
            <div class="message-time-own">{{ msg.sentAt | date:'shortTime' }}</div>
            }
          </div>
        </div>
        }
      </div>

      <!-- Typing Indicator -->
      @if (typingUsers().size > 0) {
      <div class="typing-indicator">
        <span class="typing-dots">
          <span></span>
          <span></span>
          <span></span>
        </span>
        <span class="typing-text">{{ getTypingText() }}</span>
      </div>
      }

      <!-- Input Area -->
      @if (isParticipant()) {
      <div class="input-area">
        <textarea
          [(ngModel)]="messageInput"
          (ngModelChange)="onInputChange()"
          (keypress)="onMessageKeypress($event)"
          placeholder="Type a message..."
          [disabled]="isSending()"
          rows="1"
          class="message-input"
        ></textarea>
        <button
          class="send-btn"
          (click)="sendMessage()"
          [disabled]="!messageInput() || isSending()"
        >
          @if (isSending()) {
          <div class="spinner-small"></div>
          } @else {
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <line x1="22" y1="2" x2="11" y2="13"></line>
            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
          </svg>
          }
        </button>
      </div>
      } @else {
      <div class="join-prompt">
        <p>Join this hub to send messages</p>
        <button class="btn btn-primary" (click)="joinHub()">Join Hub</button>
      </div>
      }
    </div>
  </div>
  }
</div>
```

#### hub-chat.component.scss

```scss
.hub-chat-page {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: #f7fafc;
}

// Header
.chat-header {
  background: white;
  padding: 1rem 1.5rem;
  border-bottom: 1px solid #e2e8f0;
  display: flex;
  align-items: center;
  gap: 1rem;
}

.back-btn {
  background: none;
  border: none;
  padding: 0.5rem;
  cursor: pointer;
  color: #4a5568;
  transition: color 0.2s;

  &:hover {
    color: #2d3748;
  }
}

.header-info {
  flex: 1;

  h2 {
    margin: 0 0 0.25rem 0;
    font-size: 1.25rem;
    color: #1a202c;
  }

  p {
    margin: 0;
    font-size: 0.875rem;
    color: #718096;
  }
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.participants-badge {
  padding: 0.5rem 1rem;
  background: #edf2f7;
  border-radius: 1rem;
  font-size: 0.875rem;
  font-weight: 500;
  color: #2d3748;
}

// Main Container
.chat-container {
  display: flex;
  flex: 1;
  overflow: hidden;
}

// Participants Sidebar
.participants-sidebar {
  width: 280px;
  background: white;
  border-right: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;

  h3 {
    padding: 1rem 1.5rem;
    margin: 0;
    border-bottom: 1px solid #e2e8f0;
    font-size: 1rem;
    color: #1a202c;
  }
}

.participants-list {
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
}

.participant {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem;
  border-radius: 0.5rem;
  transition: background 0.2s;
  position: relative;

  &:hover {
    background: #f7fafc;
  }

  &.online .avatar {
    border: 2px solid #48bb78;
  }
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  object-fit: cover;
}

.participant-info {
  flex: 1;
  min-width: 0;

  .name {
    display: block;
    font-weight: 500;
    color: #2d3748;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }

  .badge {
    display: inline-block;
    padding: 0.125rem 0.5rem;
    border-radius: 0.25rem;
    font-size: 0.75rem;
    font-weight: 600;
    margin-top: 0.25rem;

    &.owner {
      background: #fed7d7;
      color: #c53030;
    }

    &.pending {
      background: #feebc8;
      color: #c05621;
    }
  }
}

.online-dot {
  width: 8px;
  height: 8px;
  background: #48bb78;
  border-radius: 50%;
  border: 2px solid white;
}

// Messages Section
.messages-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  background: #f7fafc;
}

.messages-container {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.load-more-btn {
  align-self: center;
  padding: 0.5rem 1rem;
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 0.5rem;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: all 0.2s;

  &:hover {
    background: #f7fafc;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.message {
  display: flex;
  gap: 0.75rem;
  max-width: 70%;

  &.own {
    align-self: flex-end;
    flex-direction: row-reverse;

    .message-content {
      background: #4299e1;
      color: white;
      border-radius: 1rem 1rem 0 1rem;
    }
  }
}

.message-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.message-content {
  background: white;
  padding: 0.75rem 1rem;
  border-radius: 1rem 1rem 1rem 0;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.message-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.25rem;

  .sender-name {
    font-weight: 600;
    font-size: 0.875rem;
    color: #2d3748;
  }

  .message-time {
    font-size: 0.75rem;
    color: #a0aec0;
  }
}

.message-body {
  font-size: 0.9375rem;
  line-height: 1.5;
  word-wrap: break-word;

  .edited-label {
    font-size: 0.75rem;
    color: #a0aec0;
    font-style: italic;
    margin-left: 0.25rem;
  }
}

.message-time-own {
  font-size: 0.75rem;
  color: rgba(255, 255, 255, 0.8);
  text-align: right;
  margin-top: 0.25rem;
}

// Typing Indicator
.typing-indicator {
  padding: 0.5rem 1.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.875rem;
  color: #718096;
}

.typing-dots {
  display: flex;
  gap: 0.25rem;

  span {
    width: 6px;
    height: 6px;
    background: #cbd5e0;
    border-radius: 50%;
    animation: typing 1.4s infinite;

    &:nth-child(2) {
      animation-delay: 0.2s;
    }

    &:nth-child(3) {
      animation-delay: 0.4s;
    }
  }
}

@keyframes typing {
  0%,
  60%,
  100% {
    transform: translateY(0);
    opacity: 0.7;
  }
  30% {
    transform: translateY(-10px);
    opacity: 1;
  }
}

// Input Area
.input-area {
  background: white;
  border-top: 1px solid #e2e8f0;
  padding: 1rem 1.5rem;
  display: flex;
  align-items: flex-end;
  gap: 1rem;
}

.message-input {
  flex: 1;
  padding: 0.75rem 1rem;
  border: 1px solid #e2e8f0;
  border-radius: 1.5rem;
  font-family: inherit;
  font-size: 0.9375rem;
  resize: none;
  max-height: 120px;
  transition: border-color 0.2s;

  &:focus {
    outline: none;
    border-color: #4299e1;
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
}

.send-btn {
  width: 48px;
  height: 48px;
  background: #4299e1;
  border: none;
  border-radius: 50%;
  color: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  flex-shrink: 0;

  &:hover:not(:disabled) {
    background: #3182ce;
    transform: scale(1.05);
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
}

.join-prompt {
  background: white;
  border-top: 1px solid #e2e8f0;
  padding: 2rem;
  text-align: center;

  p {
    margin: 0 0 1rem 0;
    color: #718096;
  }
}

// Loading & Error States
.loading-full,
.error-full {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  padding: 2rem;
  text-align: center;
}

.spinner {
  width: 48px;
  height: 48px;
  border: 4px solid #e2e8f0;
  border-top-color: #4299e1;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 1rem;
}

.spinner-small {
  width: 20px;
  height: 20px;
  border: 2px solid #e2e8f0;
  border-top-color: #4299e1;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

// Buttons
.btn {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1.25rem;
  border-radius: 0.5rem;
  font-weight: 500;
  font-size: 0.9375rem;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.btn-primary {
  background: #4299e1;
  color: white;

  &:hover {
    background: #3182ce;
  }
}

.btn-outline {
  background: white;
  color: #4299e1;
  border: 1px solid #4299e1;

  &:hover {
    background: #ebf8ff;
  }
}

// Responsive
@media (max-width: 768px) {
  .participants-sidebar {
    display: none; // Hide sidebar on mobile, can add toggle
  }

  .message {
    max-width: 85%;
  }
}
```

### 2. My Hubs Sidebar Component

See `HUBS_IMPLEMENTATION_STATUS.md` for full component templates.

### 3. Hub Create/Edit Component

See `HUBS_IMPLEMENTATION_STATUS.md` for full component templates.

### 4. Routes Configuration (hubs.routes.ts)

```typescript
import { Routes } from '@angular/router';
import { AuthGuard } from '../../core/guards/auth.guard';

export const HUBS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () => import('./hub-list/hub-list.component').then((m) => m.HubListComponent),
  },
  {
    path: 'create',
    loadComponent: () =>
      import('./hub-create/hub-create.component').then((m) => m.HubCreateComponent),
    canActivate: [AuthGuard],
  },
  {
    path: ':hubCode',
    loadComponent: () => import('./hub-chat/hub-chat.component').then((m) => m.HubChatComponent),
    canActivate: [AuthGuard],
  },
];
```

### 5. App Integration

Add to `app.routes.ts`:

```typescript
{
  path: 'hubs',
  loadChildren: () => import('./features/hubs/hubs.routes').then(m => m.HUBS_ROUTES)
}
```

## Next Steps

1. Create hub-chat.component.html (provided above)
2. Create hub-chat.component.scss (provided above)
3. Create my-hubs sidebar component
4. Create hub-create component
5. Add routes configuration
6. Integrate SignalR lifecycle in app.component.ts

Complete code for all components is in `HUBS_IMPLEMENTATION_STATUS.md`.
