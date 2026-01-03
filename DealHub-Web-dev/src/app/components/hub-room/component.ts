import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { HubsSignalRService } from '../../features/hubs/services/hubs-signalr.service';
import { MyHubComponent } from '../my-hub/component';

// Chat message interface
interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  content: string;
  time: Date;
  isMine: boolean;
}

interface HubMember {
  id: string;
  name: string;
  avatar: string;
}

@Component({
  standalone: true,
  selector: 'dh-hub-room',
  imports: [CommonModule, FormsModule, MyHubComponent],
  templateUrl: './component.html',
  styleUrls: ['./component.scss'],
})
export class HubRoomComponent {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private hubs = inject(HubsSignalRService);

  hubId: string | null = null;
  hubName = signal('General Discussion');
  input = '';
  messages = signal<ChatMessage[]>([
    {
      id: '1',
      userId: '2',
      userName: 'Sara Miller',
      userAvatar: '',
      content:
        'Hey everyone! Welcome to the General Discussion hub. Feel free to ask any questions about the property.',
      time: new Date(Date.now() - 3600000),
      isMine: false,
    },
    {
      id: '2',
      userId: '3',
      userName: 'John Doe',
      userAvatar: '',
      content: "Thanks Sara! What's the HOA situation like in this area?",
      time: new Date(Date.now() - 3000000),
      isMine: false,
    },
    {
      id: '3',
      userId: '2',
      userName: 'Sara Miller',
      userAvatar: '',
      content:
        'Great question! The HOA fees are around $450/month and cover pool maintenance, landscaping, and security.',
      time: new Date(Date.now() - 2400000),
      isMine: false,
    },
    {
      id: '4',
      userId: 'me',
      userName: 'You',
      userAvatar: '',
      content: 'That seems reasonable for beachfront property. Is there a viewing scheduled?',
      time: new Date(Date.now() - 600000),
      isMine: true,
    },
  ]);
  members = signal<HubMember[]>([
    { id: '1', name: 'You', avatar: '' },
    { id: '2', name: 'Sara Miller', avatar: '' },
    { id: '3', name: 'John Doe', avatar: '' },
    { id: '4', name: 'Alex Chen', avatar: '' },
  ]);
  showSidebar = signal(false);
  showMembersPanel = signal(false);

  async ngOnInit() {
    this.hubId = this.route.snapshot.paramMap.get('id');
    await this.hubs.connect();
    if (this.hubId) await this.hubs.join(this.hubId);
    this.hubs.onMessage((payload: any) => {
      console.log('Received message payload:', payload);

      // Parse the payload - it could be a string or object
      let messageData = payload;
      if (typeof payload === 'string') {
        try {
          messageData = JSON.parse(payload);
        } catch {
          messageData = { message: payload };
        }
      }

      const newMessage: ChatMessage = {
        id: Date.now().toString(),
        userId: messageData.userId || messageData.user || 'unknown',
        userName: messageData.userName || messageData.user || 'Unknown User',
        userAvatar: messageData.userAvatar || '',
        content: messageData.content || messageData.message || JSON.stringify(payload),
        time: new Date(),
        isMine: false,
      };
      this.messages.update((msgs) => [...msgs, newMessage]);
      setTimeout(() => {
        const container = document.getElementById('messages');
        if (container) container.scrollTop = container.scrollHeight;
      });
    });
  }

  async send() {
    if (!this.hubId || !this.input.trim()) return;

    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      userId: 'me',
      userName: 'You',
      userAvatar: '',
      content: this.input.trim(),
      time: new Date(),
      isMine: true,
    };

    this.messages.update((msgs) => [...msgs, newMessage]);
    await this.hubs.send(this.hubId, this.input.trim());
    this.input = '';

    setTimeout(() => {
      const container = document.getElementById('messages');
      if (container) container.scrollTop = container.scrollHeight;
    }, 100);
  }

  formatTime(date: Date): string {
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
  }

  getInitials(name: string): string {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  toggleMembersPanel() {
    this.showMembersPanel.update((show) => !show);
  }

  closeRoom() {
    this.router.navigate(['/hubs/my-hubs']);
  }
}
