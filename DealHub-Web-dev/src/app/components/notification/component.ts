import { Component, signal, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

export interface PendingRequest {
  id: string;
  participantId: number; // HubParticipant ID for API calls
  userId: number;
  userName: string;
  userAvatar: string;
  hubCode: string;
  hubName: string;
  requestedDate: string;
}

export interface NotificationGroup {
  groupId: string;
  groupName: string;
  groupAvatar: string;
  pendingCount: number;
  memberCount: number;
  requests: PendingRequest[];
}

@Component({
  standalone: true,
  selector: 'dh-notification',
  imports: [CommonModule],
  template: `
    <div class="notification-panel">
      <!-- Header -->
      <div class="notification-header">
        <div class="flex items-center gap-3">
          <div
            class="notification-avatar"
          >
            {{ notificationData()?.groupAvatar || 'DH' }}
          </div>
          <div>
            <h3 class="notification-title">
              {{ notificationData()?.groupName || 'No Pending Requests' }}
            </h3>
            <p class="notification-subtitle">
              {{ notificationData()?.groupName ? notificationData()?.groupName : '' }}
            </p>
          </div>
        </div>
        <button (click)="onClose()" class="notification-close">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"
            ></path>
          </svg>
        </button>
      </div>

      <!-- Stats -->
      <div class="notification-stats">
        <div class="notification-stat-item">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            ></path>
          </svg>
          <span>{{ notificationData()?.pendingCount || 0 }} pending</span>
        </div>
        <div class="notification-stat-item">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
            ></path>
          </svg>
          <span>{{ notificationData()?.memberCount || 0 }} members</span>
        </div>
      </div>

      <!-- Requests List -->
      <div class="divide-y divide-gray-100 max-h-96 overflow-y-auto">
        @if (notificationData()?.requests && notificationData()!.requests.length > 0) { @for
        (request of notificationData()!.requests; track request.id) {
        <div class="notification-request-item">
          <div class="flex items-start gap-3">
            <!-- Avatar -->
            <div
              class="w-12 h-12 rounded-full bg-gradient-to-br from-orange-400 to-red-400 flex items-center justify-center text-white font-semibold text-lg flex-shrink-0"
            >
              {{ request.userAvatar }}
            </div>

            <!-- User Info & Actions -->
            <div class="flex-1 min-w-0">
              <div class="flex items-start justify-between mb-2">
                <div>
                  <h4 class="notification-user-name">{{ request.userName }}</h4>
                  <p class="notification-request-time">
                    Requested {{ formatDate(request.requestedDate) }}
                  </p>
                </div>
              </div>

              <!-- Action Buttons -->
              <div class="flex gap-2">
                <button
                  (click)="onApprove(request)"
                  class="flex-1 px-4 py-2 bg-green-500 hover:bg-green-600 text-white font-medium rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M5 13l4 4L19 7"
                    ></path>
                  </svg>
                  Approve
                </button>
                <button
                  (click)="onReject(request)"
                  class="px-4 py-2 bg-white hover:bg-red-50 text-red-600 font-medium rounded-lg border border-red-200 transition-colors flex items-center justify-center gap-2"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M6 18L18 6M6 6l12 12"
                    ></path>
                  </svg>
                  Reject
                </button>
              </div>
            </div>
          </div>
        </div>
        } } @else {
        <div class="px-6 py-12 text-center">
          <svg
            class="w-12 h-12 mx-auto text-gray-400 mb-3"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
            ></path>
          </svg>
          <p class="text-gray-500 font-medium">No pending requests</p>
          <p class="text-sm text-gray-400 mt-1">You're all caught up!</p>
        </div>
        }
      </div>
    </div>
  `,
  styles: [`
    .notification-panel {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border-radius: 0.85rem;
      box-shadow: 0 10px 40px rgba(102, 126, 234, 0.35), 0 4px 12px rgba(0, 0, 0, 0.1);
      width: 400px;
      max-width: 95vw;
    }

    .notification-header {
      padding: 1.25rem 1.5rem;
      border-bottom: 1px solid rgba(255, 255, 255, 0.15);
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .notification-avatar {
      width: 3rem;
      height: 3rem;
      background: rgba(255, 255, 255, 0.25);
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 700;
      font-size: 1.125rem;
    }

    .notification-title {
      font-weight: 600;
      color: white;
      font-size: 1rem;
    }

    .notification-subtitle {
      font-size: 0.8125rem;
      color: rgba(255, 255, 255, 0.8);
      margin-top: 0.125rem;
    }

    .notification-close {
      color: rgba(255, 255, 255, 0.7);
      transition: all 0.2s ease;
      background: transparent;
      border: none;
      cursor: pointer;
      padding: 0.25rem;
    }

    .notification-close:hover {
      color: white;
      transform: scale(1.1);
    }

    .notification-stats {
      padding: 1rem 1.5rem;
      background: rgba(255, 255, 255, 0.15);
      display: flex;
      align-items: center;
      justify-content: space-between;
      font-size: 0.875rem;
    }

    .notification-stat-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      color: white;
      font-weight: 500;
    }

    .divide-y > * {
      border-bottom: 1px solid rgba(255, 255, 255, 0.1);
    }

    .divide-y > *:last-child {
      border-bottom: none;
    }

    .notification-request-item {
      padding: 1.25rem 1.5rem;
      transition: background-color 0.2s ease;
      cursor: pointer;
    }

    .notification-request-item:hover {
      background-color: rgba(255, 255, 255, 0.15);
    }

    .notification-user-name {
      font-weight: 600;
      color: white;
      font-size: 0.9375rem;
    }

    .notification-request-time {
      font-size: 0.8125rem;
      color: rgba(255, 255, 255, 0.7);
      margin-top: 0.125rem;
    }
  `]
})
export class NotificationComponent {
  // Input: notification data from parent
  notificationData = input<NotificationGroup | null>(null);

  // Outputs: events for parent component
  closeEvent = output<void>();
  approveEvent = output<PendingRequest>();
  rejectEvent = output<PendingRequest>();

  onClose() {
    this.closeEvent.emit();
  }

  onApprove(request: PendingRequest) {
    this.approveEvent.emit(request);
  }

  onReject(request: PendingRequest) {
    this.rejectEvent.emit(request);
  }

  formatDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffMinutes = Math.floor(diffTime / (1000 * 60));
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60));
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffMinutes < 60) {
      return `${diffMinutes}m ago`;
    } else if (diffHours < 24) {
      return `${diffHours}h ago`;
    } else if (diffDays < 7) {
      return `${diffDays}d ago`;
    } else {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
      });
    }
  }
}
