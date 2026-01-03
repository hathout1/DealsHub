import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

interface MyHub {
  id: string;
  name: string;
  lastMessage: string;
  lastActivityTime: Date;
  unreadCount: number;
  avatarUrl?: string;
}

@Component({
  standalone: true,
  selector: 'dh-my-hub',
  imports: [CommonModule],
  templateUrl: './component.html',
  styleUrls: ['./component.scss'],
})
export class MyHubComponent {
  // Signal to hold user's hubs
  myHubs = signal<MyHub[]>([
    {
      id: '1',
      name: 'Electronics Deals Hub',
      lastMessage: 'Great deal on laptops!',
      lastActivityTime: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
      unreadCount: 3,
    },
    {
      id: '2',
      name: 'Fashion Forward Hub',
      lastMessage: 'Check out the new summer collection',
      lastActivityTime: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      unreadCount: 0,
    },
    {
      id: '3',
      name: 'Home Improvement Hub',
      lastMessage: 'Anyone tried the new paint brand?',
      lastActivityTime: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
      unreadCount: 12,
    },
    {
      id: '4',
      name: 'Fitness & Wellness Hub',
      lastMessage: 'Group workout session tomorrow!',
      lastActivityTime: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
      unreadCount: 5,
    },
    {
      id: '5',
      name: 'Gaming Deals Hub',
      lastMessage: 'PS5 back in stock!',
      lastActivityTime: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
      unreadCount: 0,
    },
  ]);

  constructor(private router: Router) {}

  ngOnInit() {
    // TODO: Fetch user's hubs from API
    // this.loadMyHubs();
  }

  // Navigate to hub chat room
  openHub(hubId: string) {
    this.router.navigate(['/hubs', hubId]);
  }

  // Format timestamp to relative time
  getRelativeTime(date: Date): string {
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays < 7) return `${diffDays}d`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  // Get initials for avatar fallback
  getInitials(name: string): string {
    return name
      .split(' ')
      .map((word) => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  goHome() {
    this.router.navigate(['/home']);
  }

  // TODO: Load hubs from API
  // private loadMyHubs() {
  //   this.hubsService.getMyHubs().subscribe({
  //     next: (hubs) => this.myHubs.set(hubs),
  //     error: (err) => console.error('Failed to load hubs:', err)
  //   });
  // }
}
