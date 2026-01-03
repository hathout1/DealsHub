import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NotificationComponent, NotificationGroup, PendingRequest } from './component';

/**
 * Demo component showing how to use the NotificationComponent
 * This can be used in your app or as a reference
 */
@Component({
  standalone: true,
  selector: 'dh-notification-demo',
  imports: [CommonModule, NotificationComponent],
  template: `
    <div class="min-h-screen bg-gray-100 p-8">
      <div class="max-w-6xl mx-auto">
        <h1 class="text-3xl font-bold text-gray-900 mb-8">Notification Component Demo</h1>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-8">
          <!-- Example 1: With Requests -->
          <div>
            <h2 class="text-xl font-semibold mb-4">With Pending Requests</h2>
            <dh-notification
              [notificationData]="mockNotification()"
              (closeEvent)="handleClose()"
              (approveEvent)="handleApprove($event)"
              (rejectEvent)="handleReject($event)"
            />
          </div>

          <!-- Example 2: Empty State -->
          <div>
            <h2 class="text-xl font-semibold mb-4">Empty State</h2>
            <dh-notification
              [notificationData]="emptyNotification()"
              (closeEvent)="handleClose()"
              (approveEvent)="handleApprove($event)"
              (rejectEvent)="handleReject($event)"
            />
          </div>
        </div>

        <!-- Action Log -->
        <div class="mt-8 bg-white rounded-lg shadow p-6">
          <h2 class="text-xl font-semibold mb-4">Action Log</h2>
          <div class="space-y-2">
            @for (log of actionLog(); track $index) {
            <div class="p-3 bg-gray-50 rounded border border-gray-200">
              <span class="font-mono text-sm">{{ log }}</span>
            </div>
            } @if (actionLog().length === 0) {
            <p class="text-gray-500 text-sm">
              No actions yet. Try approving or rejecting a request.
            </p>
            }
          </div>
        </div>
      </div>
    </div>
  `,
})
export class NotificationDemoComponent {
  actionLog = signal<string[]>([]);

  mockNotification = signal<NotificationGroup>({
    groupId: '1',
    groupName: 'Pending Requests',
    groupAvatar: 'DH',
    pendingCount: 2,
    memberCount: 4,
    requests: [
      {
        id: '1',
        participantId: 101,
        userId: 42,
        userName: 'Alex Chen',
        userAvatar: 'AC',
        hubCode: 'HUB123',
        hubName: 'Test Hub',
        requestedDate: '2025-11-28T23:47:00Z',
      },
      {
        id: '2',
        participantId: 102,
        userId: 43,
        userName: 'David Kim',
        userAvatar: 'DK',
        hubCode: 'HUB123',
        hubName: 'Test Hub',
        requestedDate: '2025-11-28T22:47:00Z',
      },
    ],
  });

  emptyNotification = signal<NotificationGroup>({
    groupId: '2',
    groupName: 'Empty Group',
    groupAvatar: 'EG',
    pendingCount: 0,
    memberCount: 10,
    requests: [],
  });

  handleClose() {
    this.addLog('Close button clicked');
  }

  handleApprove(request: PendingRequest) {
    this.addLog(`Approved: ${request.userName} (ID: ${request.id})`);
    // Remove from list
    const current = this.mockNotification();
    const updatedRequests = current.requests.filter((r) => r.id !== request.id);
    this.mockNotification.set({
      ...current,
      requests: updatedRequests,
      pendingCount: updatedRequests.length,
    });
  }

  handleReject(request: PendingRequest) {
    this.addLog(`Rejected: ${request.userName} (ID: ${request.id})`);
    // Remove from list
    const current = this.mockNotification();
    const updatedRequests = current.requests.filter((r) => r.id !== request.id);
    this.mockNotification.set({
      ...current,
      requests: updatedRequests,
      pendingCount: updatedRequests.length,
    });
  }

  private addLog(message: string) {
    const timestamp = new Date().toLocaleTimeString();
    this.actionLog.update((logs) => [`[${timestamp}] ${message}`, ...logs]);
  }
}
