import { Injectable } from '@angular/core';
import { Subject, BehaviorSubject } from 'rxjs';
import * as signalR from '@microsoft/signalr';
import { TokenService } from './token.service';
import type {
  SignalRMessage,
  SignalRPresenceEvent,
  SignalRTypingEvent,
  SignalROnlineUsers,
  SignalRJoinApproved,
  SignalRJoinRejected,
  SignalRRemovedFromHub,
  SignalRJoinRequest,
  SignalRNotification,
  SignalRUnreadCount,
  SignalRUserJoined,
} from '../models/hub.models';

export type ConnectionState = 'disconnected' | 'connecting' | 'connected' | 'reconnecting';

@Injectable({ providedIn: 'root' })
export class SignalRService {
  private connection?: signalR.HubConnection;

  // Connection state
  private connectionStateSubject = new BehaviorSubject<ConnectionState>('disconnected');
  public connectionState$ = this.connectionStateSubject.asObservable();

  // Event subjects
  private messageReceivedSubject = new Subject<SignalRMessage>();
  private messageEditedSubject = new Subject<{
    hubCode: string;
    messageId: number;
    newContent: string;
    editedAt: string;
  }>();
  private messageDeletedSubject = new Subject<{
    hubCode: string;
    messageId: number;
    deletedAt: string;
  }>();
  private userOnlineSubject = new Subject<SignalRPresenceEvent>();
  private userOfflineSubject = new Subject<SignalRPresenceEvent>();
  private userTypingSubject = new Subject<SignalRTypingEvent>();
  private onlineUsersSubject = new Subject<SignalROnlineUsers>();
  private joinApprovedSubject = new Subject<SignalRJoinApproved>();
  private joinRejectedSubject = new Subject<SignalRJoinRejected>();
  private removedFromHubSubject = new Subject<SignalRRemovedFromHub>();
  private joinRequestSubject = new Subject<SignalRJoinRequest>();
  private userJoinedSubject = new Subject<SignalRUserJoined>();
  private newNotificationSubject = new Subject<SignalRNotification>();
  private unreadCountSubject = new Subject<SignalRUnreadCount>();

  // Public observables
  public messageReceived$ = this.messageReceivedSubject.asObservable();
  public messageEdited$ = this.messageEditedSubject.asObservable();
  public messageDeleted$ = this.messageDeletedSubject.asObservable();
  public userOnline$ = this.userOnlineSubject.asObservable();
  public userOffline$ = this.userOfflineSubject.asObservable();
  public userTyping$ = this.userTypingSubject.asObservable();
  public onlineUsers$ = this.onlineUsersSubject.asObservable();
  public joinApproved$ = this.joinApprovedSubject.asObservable();
  public joinRejected$ = this.joinRejectedSubject.asObservable();
  public removedFromHub$ = this.removedFromHubSubject.asObservable();
  public joinRequest$ = this.joinRequestSubject.asObservable();
  public userJoined$ = this.userJoinedSubject.asObservable();
  public newNotification$ = this.newNotificationSubject.asObservable();
  public unreadCount$ = this.unreadCountSubject.asObservable();

  constructor(private tokens: TokenService) {}

  /**
   * Start the SignalR connection
   * Call this after user login
   */
  async start(url: string): Promise<void> {
    if (this.connection?.state === signalR.HubConnectionState.Connected) {
      console.log('✅ [SignalR] Already connected');
      return;
    }

    try {
      this.connectionStateSubject.next('connecting');
      console.log('🔌 [SignalR] Connecting to:', url);

      const token = this.tokens.getAccessToken();
      const user = this.tokens.getUser();
      console.log('🔐 [SignalR] Using token:', token ? `${token.substring(0, 20)}...` : 'NONE');
      console.log('👤 [SignalR] User:', user);

      this.connection = new signalR.HubConnectionBuilder()
        .withUrl(url, {
          accessTokenFactory: () => this.tokens.getAccessToken() || '',
        })
        .withAutomaticReconnect()
        .build();

      this.registerEventHandlers();
      this.registerConnectionEvents();

      await this.connection.start();
      console.log('✅ [SignalR] Connected successfully');
      this.connectionStateSubject.next('connected');
    } catch (error) {
      console.error('❌ [SignalR] Connection failed:', error);
      this.connectionStateSubject.next('disconnected');
      throw error;
    }
  }

  /**
   * Stop the SignalR connection
   * Call this on user logout
   */
  async stop(): Promise<void> {
    if (this.connection) {
      try {
        await this.connection.stop();
        console.log('SignalR disconnected');
      } catch (error) {
        console.error('SignalR disconnect error:', error);
      } finally {
        this.connection = undefined;
        this.connectionStateSubject.next('disconnected');
      }
    }
  }

  /**
   * Join a hub group to receive real-time messages
   */
  async joinHub(hubCode: string): Promise<void> {
    if (this.connection?.state === signalR.HubConnectionState.Connected) {
      await this.connection.invoke('JoinHub', hubCode);
      console.log(`Joined hub: ${hubCode}`);
    }
  }

  /**
   * Leave a hub group
   */
  async leaveHub(hubCode: string): Promise<void> {
    if (this.connection?.state === signalR.HubConnectionState.Connected) {
      await this.connection.invoke('LeaveHub', hubCode);
      console.log(`Left hub: ${hubCode}`);
    }
  }

  /**
   * Send typing indicator
   */
  async sendTypingIndicator(hubCode: string, isTyping: boolean): Promise<void> {
    if (this.connection?.state === signalR.HubConnectionState.Connected) {
      await this.connection.invoke('SendTypingIndicator', hubCode, isTyping);
    }
  }

  /**
   * Get online users in a hub
   */
  async getOnlineUsers(hubCode: string): Promise<void> {
    if (this.connection?.state === signalR.HubConnectionState.Connected) {
      await this.connection.invoke('GetOnlineUsers', hubCode);
    }
  }

  /**
   * Legacy on/off/invoke methods for backward compatibility
   */
  on<T>(event: string, handler: (payload: T) => void) {
    this.connection?.on(event, handler as any);
  }

  off(event: string) {
    this.connection?.off(event);
  }

  async invoke<T = unknown>(method: string, ...args: any[]): Promise<T> {
    if (!this.connection) throw new Error('SignalR not started');
    return this.connection.invoke<T>(method, ...args);
  }

  private registerEventHandlers(): void {
    if (!this.connection) return;

    // Message events - log all received messages for debugging
    // Register for multiple possible event names (backend might use different casing)
    const messageHandler = (message: SignalRMessage) => {
      console.log('🔔 SignalR ReceiveMessage event:', JSON.stringify(message));
      this.messageReceivedSubject.next(message);
    };

    this.connection.on('ReceiveMessage', messageHandler);
    this.connection.on('receiveMessage', messageHandler);
    this.connection.on('NewMessage', messageHandler);
    this.connection.on('newMessage', messageHandler);

    this.connection.on('MessageEdited', (data: any) => {
      console.log('🔔 SignalR MessageEdited event:', data);
      this.messageEditedSubject.next(data);
    });

    this.connection.on('MessageDeleted', (data: any) => {
      console.log('🔔 SignalR MessageDeleted event:', data);
      this.messageDeletedSubject.next(data);
    });

    // Presence events
    this.connection.on('UserOnline', (data: SignalRPresenceEvent) => {
      this.userOnlineSubject.next(data);
    });

    this.connection.on('UserOffline', (data: SignalRPresenceEvent) => {
      this.userOfflineSubject.next(data);
    });

    this.connection.on('UserTyping', (data: SignalRTypingEvent) => {
      this.userTypingSubject.next(data);
    });

    this.connection.on('OnlineUsers', (data: SignalROnlineUsers) => {
      this.onlineUsersSubject.next(data);
    });

    // Participation events
    this.connection.on('JoinApproved', (data: SignalRJoinApproved) => {
      this.joinApprovedSubject.next(data);
    });

    this.connection.on('JoinRejected', (data: SignalRJoinRejected) => {
      this.joinRejectedSubject.next(data);
    });

    this.connection.on('RemovedFromHub', (data: SignalRRemovedFromHub) => {
      this.removedFromHubSubject.next(data);
    });

    this.connection.on('JoinRequest', (data: SignalRJoinRequest) => {
      console.log('🔔 SignalR JoinRequest event:', data);
      this.joinRequestSubject.next(data);
    });

    // User joined event (participant approved and joined)
    this.connection.on('UserJoined', (data: SignalRUserJoined) => {
      console.log('🔔 SignalR UserJoined event:', data);
      this.userJoinedSubject.next(data);
    });

    // Notification events
    this.connection.on('NewNotification', (data: SignalRNotification) => {
      console.log('🔔 SignalR NewNotification event:', data);
      this.newNotificationSubject.next(data);
    });

    this.connection.on('UnreadCountUpdate', (data: SignalRUnreadCount) => {
      console.log('🔔 SignalR UnreadCountUpdate event:', data);
      this.unreadCountSubject.next(data);
    });
  }

  private registerConnectionEvents(): void {
    if (!this.connection) return;

    this.connection.onreconnecting(() => {
      console.log('SignalR reconnecting...');
      this.connectionStateSubject.next('reconnecting');
    });

    this.connection.onreconnected(() => {
      console.log('SignalR reconnected');
      this.connectionStateSubject.next('connected');
    });

    this.connection.onclose(() => {
      console.log('SignalR connection closed');
      this.connectionStateSubject.next('disconnected');
    });
  }

  get isConnected(): boolean {
    return this.connection?.state === signalR.HubConnectionState.Connected;
  }
}
