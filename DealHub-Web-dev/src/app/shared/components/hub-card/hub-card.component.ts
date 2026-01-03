import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';

/**
 * Reusable Hub Card Component
 * Displays hub information in a consistent card format
 */
@Component({
  selector: 'app-hub-card',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './hub-card.component.html',
  styleUrl: './hub-card.component.scss',
})
export class HubCardComponent {
  // Inputs
  hub = input.required<any>();
  showOwnerBadge = input(true);
  showUnreadCount = input(true);
  showLastMessage = input(true);
  clickable = input(true);

  // Outputs
  cardClick = output<any>();

  onCardClick() {
    if (this.clickable()) {
      this.cardClick.emit(this.hub());
    }
  }

  getStatusClass(status: string): string {
    if (!status) return '';
    return `status-${status.toLowerCase()}`;
  }

  formatDate(dateString: string): string {
    if (!dateString) return '';

    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString();
  }
}
