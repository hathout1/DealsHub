import { Component, OnInit, OnDestroy, inject, signal, computed, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { HubService } from '../../../core/services/hub.service';
import { SignalRService } from '../../../core/services/signalr.service';
import { TokenService } from '../../../core/services/token.service';
import { ToastService } from '../../../shared/services/toast.service';
import { FriendlyErrorService } from '../../../shared/services/friendly-error.service';
import { SuspensionNoticeService } from '../../../shared/services/suspension-notice.service';
import { environment } from '../../../../environments/environment';
import {
  HubDetailsDto,
  HubMessageDto,
  HubParticipantDto,
  MessageType,
  ParticipantStatus,
} from '../../../core/models/hub.models';
import { ReportUserDialogComponent } from '../../../shared/components/report-user-dialog/report-user-dialog.component';
import { ReportDetail } from '../../../core/models/report.dto';

@Component({
  selector: 'app-hub-chat',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, ReportUserDialogComponent],
  templateUrl: './hub-chat.component.html',
  styleUrls: ['./hub-chat.component.scss'],
})
export class HubChatComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private hubService = inject(HubService);
  private signalR = inject(SignalRService);
  private tokenService = inject(TokenService);
  private toast = inject(ToastService);
  private friendlyErrors = inject(FriendlyErrorService);
  private suspensionNotice = inject(SuspensionNoticeService);
  private destroy$ = new Subject<void>();

  // State
  hubCode = signal<string>('');
  hub = signal<HubDetailsDto | null>(null);
  messages = signal<HubMessageDto[]>([]);
  participants = signal<HubParticipantDto[]>([]);
  onlineUsers = signal<Set<number>>(new Set());
  typingUsers = signal<Map<number, string>>(new Map());
  reportDialogOpen = signal(false);
  reportTarget = signal<{ id: number; name: string } | null>(null);
  leaveConfirmOpen = signal(false);

  // UI State
  messageInput = signal('');
  isLoading = signal(true);
  isSending = signal(false);
  isLoadingMessages = signal(false);
  isLeaving = signal(false);
  hasMore = signal(true);
  currentPage = signal(1);
  error = signal<string | null>(null);
  isSuspended = signal(false);
  suspensionReason = signal<string | null>(null);

  // Force participant flag - set to true after successful join
  private forceIsParticipant = signal(false);
  private pollingIntervalId: any;
  private participantPollingIntervalId: any;

  // Current user - store both string and number versions for comparison
  currentUserId = computed(() => {
    const user = this.tokenService.getUser();
    const id = user?.id || '0';
    return id; // Keep as string
  });

  currentUserIdNum = computed(() => {
    const id = this.currentUserId();
    return parseInt(id, 10) || 0;
  });

  currentUserEmail = computed(() => {
    const user = this.tokenService.getUser();
    return user?.email || '';
  });

  currentUserName = computed(() => {
    const user = this.tokenService.getUser();
    return user?.name || user?.fullName || user?.email?.split('@')[0] || '';
  });

  reportHubCode = computed(() => {
    const hub = this.hub();
    if (!hub) {
      return undefined;
    }
    const hubAny = hub as any;
    return hub.hubCode || hubAny.code || hubAny.HubCode || undefined;
  });

  // Check if current user is an admin (read-only access to all hubs)
  isAdmin = computed(() => {
    const user = this.tokenService.getUser();
    if (!user) return false;

    // Check for admin role
    const roles = user.roles || [];
    return roles.some(
      (r: string) => r?.toLowerCase() === 'admin' || r?.toLowerCase() === 'administrator'
    );
  });

  isOwner = computed(() => {
    const hub = this.hub();
    const currentId = this.currentUserIdNum();
    const currentIdStr = this.currentUserId();
    if (!hub || !currentId) return false;

    // Check if current user is the hub creator (try different property names)
    const hubAny = hub as any;
    const creatorId =
      hubAny.createdByUserId || hubAny.CreatedByUserId || hubAny.creatorId || hubAny.ownerId;

    // Compare as both number and string
    if (creatorId && (creatorId === currentId || String(creatorId) === currentIdStr)) {
      return true;
    }

    // Also check participants list for isOwner flag
    const participants = this.participants();
    const currentParticipant = participants.find((p) => {
      const pId = p.userId || (p as any).UserId;
      return pId === currentId || String(pId) === currentIdStr;
    });
    return currentParticipant?.isOwner || (currentParticipant as any)?.IsOwner || false;
  });

  isParticipant = computed(() => {
    // If forced (after successful join), return true immediately
    if (this.forceIsParticipant()) {
      return true;
    }

    const hub = this.hub();
    if (!hub) return false;
    const currentId = this.currentUserIdNum();
    const currentIdStr = this.currentUserId();
    if (!currentId) return false;

    const hubAny = hub as any;

    // Check backend flag first (try different casings)
    if (hub.isUserParticipant === true || hubAny.IsUserParticipant === true) {
      return true;
    }

    // Check if user is the creator (owner is always a participant)
    const creatorId =
      hubAny.createdByUserId || hubAny.CreatedByUserId || hubAny.creatorId || hubAny.ownerId;
    if (creatorId && (creatorId === currentId || String(creatorId) === currentIdStr)) {
      return true;
    }

    // Check if current user is in participants list
    const participants = this.participants();
    const isInList = participants.some((p) => {
      const pAny = p as any;
      const participantUserId = p.userId || pAny.UserId || pAny.userId;
      return participantUserId === currentId || String(participantUserId) === currentIdStr;
    });

    if (isInList) return true;

    // If hub has currentParticipants > 0 and we got here via joining, assume participant
    // This helps when the API doesn't return proper participant data
    if (hub.currentParticipants > 0 && this.messages().length > 0) {
      return true;
    }

    return false;
  });

  // Check if user is an ACTIVE participant (not Pending) - can send messages
  isActiveParticipant = computed(() => {
    // Owner is always active
    if (this.isOwner()) return true;

    const currentId = this.currentUserIdNum();
    const currentIdStr = this.currentUserId();
    const participants = this.participants();

    const currentParticipant = participants.find((p) => {
      const pAny = p as any;
      const participantUserId = p.userId || pAny.UserId;
      return participantUserId === currentId || String(participantUserId) === currentIdStr;
    });

    if (!currentParticipant) return false;

    // Check status - must be 'Active' or 1 (numeric enum)
    const status = currentParticipant.status;
    return status === 'Active' || status === 1;
  });

  // Check if user is pending approval
  isPendingParticipant = computed(() => {
    const currentId = this.currentUserIdNum();
    const currentIdStr = this.currentUserId();
    const participants = this.participants();

    const currentParticipant = participants.find((p) => {
      const pAny = p as any;
      const participantUserId = p.userId || pAny.UserId;
      return participantUserId === currentId || String(participantUserId) === currentIdStr;
    });

    if (!currentParticipant) return false;

    // Check status - is 'Pending' or 0 (numeric enum)
    const status = currentParticipant.status;
    return status === 'Pending' || status === 0;
  });

  // Typing indicator
  private typingTimeout: any;
  private isTyping = false;

  ngOnInit(): void {
    this.hubCode.set(this.route.snapshot.params['hubCode']);
    this.loadHub();
    // Fallback polling in case SignalR misses events
    this.startPollingForNewMessages();
    this.startPollingForParticipantUpdates();
  }

  openReportDialog(participant: HubParticipantDto): void {
    const currentId = this.currentUserIdNum();
    if (!participant || participant.userId === currentId) {
      this.toast.info('You cannot report yourself.');
      return;
    }

    this.reportTarget.set({ id: participant.userId, name: participant.userName });
    this.reportDialogOpen.set(true);
  }

  closeReportDialog(): void {
    this.reportDialogOpen.set(false);
    this.reportTarget.set(null);
  }

  handleReportSubmitted(_report: ReportDetail): void {
    this.reportDialogOpen.set(false);
    this.reportTarget.set(null);
  }

  async ngOnDestroy(): Promise<void> {
    // Clear polling intervals
    if (this.pollingIntervalId) {
      clearInterval(this.pollingIntervalId);
    }
    if (this.participantPollingIntervalId) {
      clearInterval(this.participantPollingIntervalId);
    }

    // Leave hub before destroying
    if (this.signalR.isConnected) {
      try {
        await this.signalR.leaveHub(this.hubCode());
        console.log(`Left hub: ${this.hubCode()}`);
      } catch (error) {
        console.error('Failed to leave hub:', error);
      }
    }
    this.destroy$.next();
    this.destroy$.complete();
  }

  private async loadHub(): Promise<void> {
    try {
      const hubCodeOrId = this.hubCode();
      const currentIdNum = this.currentUserIdNum();
      const currentIdStr = this.currentUserId();
      console.log('🔍 Loading hub with code/id:', hubCodeOrId);
      console.log(
        '🔍 Current user ID (string):',
        currentIdStr,
        'Current user ID (number):',
        currentIdNum
      );

      const hubDetails = await this.hubService.getHubByCode(hubCodeOrId).toPromise();
      console.log('📦 Hub details received:', JSON.stringify(hubDetails, null, 2));

      if (!hubDetails) {
        this.error.set('Hub not found');
        this.isLoading.set(false);
        return;
      }

      // Reset suspension state on successful load
      this.isSuspended.set(false);
      this.suspensionReason.set(null);

      this.hub.set(hubDetails);
      // Normalize participant image URLs and dedupe
      const normalizedParticipants = (hubDetails.participants || []).map((p) => ({
        ...p,
        profileImageUrl: p.profileImageUrl ? this.resolveImageUrl(p.profileImageUrl) : null,
      }));
      this.setParticipantsList(normalizedParticipants);

      // Check all possible properties for participation/ownership
      const hubAny = hubDetails as any;
      const creatorId =
        hubAny.createdByUserId || hubAny.CreatedByUserId || hubAny.creatorId || hubAny.ownerId;
      const isUserParticipant = hubDetails.isUserParticipant || hubAny.IsUserParticipant;
      const participantsList = hubDetails.participants || [];

      console.log('📦 Creator ID:', creatorId, '(type:', typeof creatorId, ')');
      console.log('📦 Current user ID:', currentIdNum, '(type: number), string:', currentIdStr);
      console.log(
        '📦 Creator match test:',
        creatorId === currentIdNum,
        'or string match:',
        String(creatorId) === currentIdStr
      );
      console.log('📦 isUserParticipant from API:', isUserParticipant);
      console.log('📦 Participants list:', participantsList);

      // Check if current user is in participants list (handle both string and number)
      const isInParticipants = participantsList.some((p: any) => {
        const pId = p.userId || p.UserId;
        const match = pId === currentIdNum || String(pId) === currentIdStr;
        console.log(`  - Participant userId: ${pId} (type: ${typeof pId}), matching: ${match}`);
        return match;
      });

      console.log('📦 isInParticipants:', isInParticipants);

      // Force participant status if user is owner or in participants
      const isCreator =
        creatorId && (creatorId === currentIdNum || String(creatorId) === currentIdStr);
      if (isCreator || isUserParticipant === true || isInParticipants) {
        console.log('✅ User confirmed as participant, forcing isParticipant = true');
        this.forceIsParticipant.set(true);
      }

      // Debug: Check participation after setting
      console.log('🔑 After setting - isParticipant:', this.isParticipant());
      console.log('🔑 After setting - isOwner:', this.isOwner());

      // Load messages
      const messagesResult = await this.hubService
        .getMessages(this.hubCode(), { page: 1, pageSize: 50 })
        .toPromise();
      if (messagesResult) {
        // Normalize and sort messages by date (oldest first for chat display)
        const normalized = messagesResult.items.map((m) => this.normalizeMessage(m));
        const sortedMessages = this.sortMessagesByDate(normalized);
        this.messages.set(sortedMessages);
        this.hasMore.set(messagesResult.pageNumber < messagesResult.totalPages);
      }

      if (this.isSuspended()) {
        console.log('⛔ User is suspended – skipping real-time connection.');
      } else {
        // Connect to SignalR and join hub
        await this.connectSignalR();

        // Subscribe to real-time events using observables
        this.subscribeToEvents();
      }

      this.isLoading.set(false);
      this.scrollToBottom();
    } catch (error: any) {
      const status = this.resolveErrorStatus(error);
      console.error('❌ Failed to load hub:', error);
      console.error('❌ Error status:', status);
      console.error('❌ Error body:', error?.error);
      console.error('❌ Error message:', error?.message);

      if (this.handleSuspensionError(error)) {
        this.error.set('You are suspended from this hub. Message history is read-only.');
        this.isLoading.set(false);
        return;
      }

      if (status === 403) {
        const notice = this.friendlyErrors.present(error, {
          action: 'open this hub',
          fallbackMessage: "You don't have permission to open this hub just yet.",
        });
        this.error.set(notice.message);
        this.router.navigate(['/hubs']);
        return;
      } else if (status === 404) {
        const notice = this.friendlyErrors.present(error, {
          entity: 'hub',
          fallbackMessage: 'We could not find that hub. It may have been removed.',
        });
        this.error.set(notice.message);
        this.router.navigate(['/hubs']);
        return;
      } else if (status === 429) {
        const notice = this.friendlyErrors.present(error, {
          fallbackMessage: 'Too many requests. Please wait a moment and try again.',
        });
        this.error.set(notice.message);
      } else if (status === 500) {
        const notice = this.friendlyErrors.present(error, {
          fallbackMessage: 'We ran into a server issue. Please try again later.',
        });
        this.error.set(notice.message);
      } else {
        const notice = this.friendlyErrors.present(error, {
          fallbackMessage:
            'We could not load this hub right now. Please check your connection and try again.',
        });
        this.error.set(notice.message);
      }
      this.isLoading.set(false);
    }
  }

  private async connectSignalR(): Promise<void> {
    try {
      const token = this.tokenService.getAccessToken();
      if (token) {
        // Start SignalR connection - use base URL without /api path
        const signalRUrl = `${environment.apiUrl.replace('/api', '')}/hubs/dealhub`;
        console.log('🔌 SignalR connection URL:', signalRUrl);
        await this.signalR.start(signalRUrl);
        // Join this specific hub
        await this.signalR.joinHub(this.hubCode());
        console.log(`📥 Joined hub: ${this.hubCode()}`);

        // Get online users (may not exist on all backends)
        try {
          await this.signalR.getOnlineUsers(this.hubCode());
        } catch (e) {
          console.warn('GetOnlineUsers not available:', e);
        }
      }
    } catch (error) {
      console.error('SignalR connection failed:', error);
    }
  }

  private subscribeToEvents(): void {
    const hubCodeOrId = this.hubCode();
    const hub = this.hub();
    const hubId = hub?.id;
    const actualHubCode = hub?.hubCode;

    // Helper to check if event is for this hub (case-insensitive comparison)
    const isForThisHub = (code: string) => {
      if (!code) return false;
      const codeStr = String(code).toLowerCase();
      const matches =
        codeStr === hubCodeOrId?.toLowerCase() ||
        codeStr === actualHubCode?.toLowerCase() ||
        codeStr === String(hubId);

      console.log('🔍 Hub match check:', {
        receivedCode: code,
        hubCodeOrId,
        actualHubCode,
        hubId,
        matches,
      });
      return matches;
    };

    // Subscribe to new messages using observable
    this.signalR.messageReceived$.pipe(takeUntil(this.destroy$)).subscribe((msg) => {
      console.log('📨 Raw message received:', JSON.stringify(msg));

      // Only handle messages for this hub (check both code and id)
      if (!isForThisHub(msg.hubCode)) {
        console.log(
          '📨 Message not for this hub:',
          msg.hubCode,
          'vs',
          hubCodeOrId,
          actualHubCode,
          hubId
        );
        return;
      }

      console.log('📨 Message received via SignalR for this hub:', msg);

      if (this.isSuspended()) {
        console.log('🚫 Ignoring incoming message because user is suspended.');
        return;
      }

      // Get user name from participants if available (backend might return "Unknown")
      let userName = msg.userName;
      if (!userName || userName === 'Unknown') {
        const participant = this.participants().find((p) => p.userId === msg.userId);
        userName = participant?.userName || 'Unknown';
      }

      const newMessage: HubMessageDto = {
        id: msg.id,
        userId: msg.userId,
        userName: userName,
        profileImageUrl: msg.profileImageUrl || null,
        content: msg.content,
        attachmentUrl: msg.attachmentUrl || null,
        sentAt: msg.sentAt,
        editedAt: null,
        type: 'Text',
        isOwnMessage: msg.userId === this.currentUserIdNum(),
        isEdited: false,
      };

      // Merge (dedupe/replace optimistic) then keep sorted
      this.mergeIncomingMessage(newMessage);
    });

    // Subscribe to message edits
    this.signalR.messageEdited$.pipe(takeUntil(this.destroy$)).subscribe((data) => {
      if (!isForThisHub(data.hubCode)) return;

      if (this.isSuspended()) {
        return;
      }

      console.log('✏️ Message edited:', data);
      const msgs = this.messages();
      const idx = msgs.findIndex((m) => m.id === data.messageId);
      if (idx !== -1) {
        msgs[idx] = {
          ...msgs[idx],
          content: data.newContent,
          editedAt: data.editedAt,
          isEdited: true,
        };
        this.messages.set([...msgs]);
      }
    });

    // Subscribe to message deletions
    this.signalR.messageDeleted$.pipe(takeUntil(this.destroy$)).subscribe((data) => {
      if (!isForThisHub(data.hubCode)) return;

      if (this.isSuspended()) {
        return;
      }

      console.log('🗑️ Message deleted:', data);
      this.messages.set(this.messages().filter((m) => m.id !== data.messageId));
    });

    // Subscribe to user online events
    this.signalR.userOnline$.pipe(takeUntil(this.destroy$)).subscribe((event) => {
      if (!isForThisHub(event.hubCode)) return;

      if (this.isSuspended()) {
        return;
      }

      console.log('🟢 User online:', event);
      const online = new Set(this.onlineUsers());
      online.add(event.userId);
      this.onlineUsers.set(online);
    });

    // Subscribe to user offline events
    this.signalR.userOffline$.pipe(takeUntil(this.destroy$)).subscribe((event) => {
      if (!isForThisHub(event.hubCode)) return;

      if (this.isSuspended()) {
        return;
      }

      console.log('⚫ User offline:', event);
      const online = new Set(this.onlineUsers());
      online.delete(event.userId);
      this.onlineUsers.set(online);
    });

    // Subscribe to typing indicators
    this.signalR.userTyping$.pipe(takeUntil(this.destroy$)).subscribe((event) => {
      if (!isForThisHub(event.hubCode)) return;
      if (event.userId === this.currentUserIdNum()) return; // Ignore own typing

      if (this.isSuspended()) {
        return;
      }

      console.log('⌨️ User typing:', event);
      const typing = new Map(this.typingUsers());
      if (event.isTyping) {
        typing.set(event.userId, event.userName || 'Someone');
      } else {
        typing.delete(event.userId);
      }
      this.typingUsers.set(typing);
    });

    // Subscribe to online users list
    this.signalR.onlineUsers$.pipe(takeUntil(this.destroy$)).subscribe((data) => {
      if (!isForThisHub(data.hubCode)) return;

      if (this.isSuspended()) {
        return;
      }

      console.log('👥 Online users:', data);
      this.onlineUsers.set(new Set(data.userIds));
    });

    // Subscribe to join/leave/remove events
    this.signalR.joinApproved$.pipe(takeUntil(this.destroy$)).subscribe((data) => {
      if (!isForThisHub(data.hubCode)) return;
      if (this.isSuspended()) return;
      console.log('✅ Join approved for current user:', data);
      this.toast.success(data.message);

      // Update the current user's participant status to Active
      const currentId = this.currentUserIdNum();
      const participants = this.participants();
      const idx = participants.findIndex((p) => p.userId === currentId);
      if (idx !== -1) {
        participants[idx] = {
          ...participants[idx],
          status: 'Active',
        };
        this.setParticipantsList([...participants]);
      }

      // Force participant status to true since we're now approved
      this.forceIsParticipant.set(true);
    });

    this.signalR.joinRejected$.pipe(takeUntil(this.destroy$)).subscribe((data) => {
      if (!isForThisHub(data.hubCode)) return;
      if (this.isSuspended()) return;
      this.toast.warning(data.message || 'Your join request was declined.');
    });

    this.signalR.removedFromHub$.pipe(takeUntil(this.destroy$)).subscribe((data) => {
      if (!isForThisHub(data.hubCode)) return;
      if (this.isSuspended()) return;
      this.toast.warning(`You were removed from the hub: ${data.message}`);
      this.router.navigate(['/hubs']);
    });

    // Subscribe to user joined event (participant approved)
    this.signalR.userJoined$.pipe(takeUntil(this.destroy$)).subscribe((data) => {
      if (!isForThisHub(data.hubCode)) return;
      if (this.isSuspended()) return;
      console.log('👤 User joined (approved):', data);

      // Update the participant's status in our local list
      const participants = this.participants();
      const idx = participants.findIndex((p) => p.userId === data.userId);
      if (idx !== -1) {
        // Update existing participant's status to Active
        participants[idx] = {
          ...participants[idx],
          status: 'Active',
          profileImageUrl: this.resolveImageUrl(
            data.profileImageUrl || participants[idx].profileImageUrl
          ),
        };
        this.setParticipantsList([...participants]);
        console.log('✅ Updated participant status to Active:', data.userName);
      } else {
        // Add new participant to the list
        const newParticipant = {
          userId: data.userId,
          userName: data.userName,
          profileImageUrl: this.resolveImageUrl(data.profileImageUrl),
          joinedAt: data.timestamp,
          isOwner: false,
          status: 'Active' as const,
        };
        this.setParticipantsList([...participants, newParticipant]);
        console.log('✅ Added new participant:', data.userName);
      }

      // Show toast notification
      this.toast.success(`${data.userName} has joined the hub!`);
    });
  }

  /**
   * Fallback polling to fetch new messages periodically in case SignalR misses events
   */
  private startPollingForNewMessages(): void {
    // Poll every 5 seconds
    this.pollingIntervalId = setInterval(() => {
      void this.fetchNewMessages();
    }, 5000);
  }

  private startPollingForParticipantUpdates(): void {
    this.participantPollingIntervalId = setInterval(() => {
      void this.fetchParticipantUpdates();
    }, 5000);
  }

  private async fetchParticipantUpdates(): Promise<void> {
    try {
      const hubCodeOrId = this.hubCode();
      if (!hubCodeOrId) return;

      const hubDetails = await this.hubService.getHubByCode(hubCodeOrId).toPromise();
      if (!hubDetails || !hubDetails.participants) return;

      const normalized = hubDetails.participants.map((p) => ({
        ...p,
        profileImageUrl: p.profileImageUrl ? this.resolveImageUrl(p.profileImageUrl) : null,
      }));
      this.setParticipantsList(normalized, hubDetails);
    } catch (err) {
      console.warn('Polling for participant updates failed:', err);
      // Check if error indicates suspension
      this.handleSuspensionError(err);
    }
  }

  private async fetchNewMessages(): Promise<void> {
    try {
      if (this.isSuspended()) {
        return;
      }
      const hubCode = this.hubCode();
      if (!hubCode) return;

      // Get the latest messages (small page) and merge any new ones
      const latest = await this.hubService
        .getMessages(hubCode, { page: 1, pageSize: 20 })
        .toPromise();

      if (!latest || !latest.items) return;
      const existingIds = new Set(this.messages().map((m) => m.id));
      const newOnes = latest.items
        .map((m) => this.normalizeMessage(m))
        .filter((m) => !existingIds.has(m.id));

      if (newOnes.length === 0) return;

      newOnes.forEach((msg) => this.mergeIncomingMessage(msg));
    } catch (err) {
      console.warn('Polling for new messages failed:', err);
      this.handleSuspensionError(err);
    }
  }

  async sendMessage(): Promise<void> {
    if (this.isSuspended()) {
      this.suspensionNotice.notify(this.suspensionReason(), {
        action: 'send messages in this hub',
        fallbackMessage:
          'Your messaging access for this hub is temporarily suspended. Please contact the hub owner or support for help.',
      });
      return;
    }

    const text = this.messageInput().trim();
    if (!text || this.isSending()) return;

    // Check if user can send messages (must be active participant or owner)
    if (!this.isActiveParticipant()) {
      if (this.isPendingParticipant()) {
        this.friendlyErrors.present(
          {
            error: {
              message:
                'Your join request is still pending. You can start chatting once an organizer approves you.',
            },
          },
          { action: 'send messages in this hub' }
        );
      } else {
        this.friendlyErrors.present(
          {
            error: {
              message:
                'Only approved hub members can chat here. Please ask the hub owner to grant you access.',
            },
          },
          { action: 'send messages in this hub' }
        );
      }
      return;
    }

    this.isSending.set(true);
    this.stopTypingIndicator();

    // Optimistically add message to UI immediately
    const tempId = Date.now(); // Temporary ID until we get the real one
    const currentUser = this.tokenService.getUser();
    const optimisticMessage = {
      id: tempId,
      userId: this.currentUserIdNum(),
      userName:
        currentUser?.name || currentUser?.fullName || currentUser?.email?.split('@')[0] || 'You',
      profileImageUrl: currentUser?.profilePhotoUrl || null,
      content: text,
      attachmentUrl: null,
      sentAt: new Date().toISOString(),
      editedAt: null,
      type: 'Text' as const,
      isOwnMessage: true,
      isEdited: false,
    };

    // Add to messages immediately
    this.messages.set(this.sortMessagesByDate([...this.messages(), optimisticMessage]));
    this.messageInput.set('');
    this.scrollToBottom();

    try {
      const savedMessage = await this.hubService
        .sendMessage(this.hubCode(), {
          messageText: text,
          messageType: 'Text',
        })
        .toPromise();

      // Merge the authoritative message (will replace optimistic one)
      if (savedMessage) {
        this.mergeIncomingMessage(savedMessage);
      }
    } catch (error) {
      console.error('Failed to send message:', error);
      if (this.handleSuspensionError(error)) {
        // Remove optimistic message because user is suspended
        this.messages.set(this.messages().filter((m) => m.id !== tempId));
        return;
      }
      this.friendlyErrors.present(error, {
        action: 'send messages in this hub',
        fallbackMessage: "We couldn't send that message right now. Please try again.",
      });
      // Remove the optimistic message on error
      this.messages.set(this.messages().filter((m) => m.id !== tempId));
    } finally {
      this.isSending.set(false);
    }
  }

  onInputChange(): void {
    if (!this.isTyping) {
      this.isTyping = true;
      this.signalR.sendTypingIndicator(this.hubCode(), true).catch(console.error);
    }

    clearTimeout(this.typingTimeout);
    this.typingTimeout = setTimeout(() => {
      this.stopTypingIndicator();
    }, 3000); // 3 seconds timeout
  }

  private stopTypingIndicator(): void {
    if (this.isTyping) {
      this.isTyping = false;
      this.signalR.sendTypingIndicator(this.hubCode(), false).catch(console.error);
    }
    clearTimeout(this.typingTimeout);
  }

  /**
   * Resolve relative image URLs to full backend URLs
   */
  private resolveImageUrl(path: string | null | undefined): string | null {
    if (!path) return null;
    if (path.startsWith('http://') || path.startsWith('https://')) return path;

    // Backend returns paths like "/uploads/profiles/..." which are served under /api
    const normalized = path.startsWith('/') ? path : `/${path}`;
    // Keep the full API URL (with /api) since uploads are served there
    const base = environment.apiUrl.replace(/\/$/, ''); // Remove trailing slash if any
    return `${base}${normalized}`;
  }

  /**
   * Ensure participant list has unique userIds and fallback names
   */
  private dedupeParticipants(list: HubParticipantDto[]): HubParticipantDto[] {
    const seen = new Map<number, HubParticipantDto>();
    list.filter(Boolean).forEach((p) => {
      const idRaw = (p as any).userId ?? (p as any).UserId;
      const id = Number(idRaw);
      if (!Number.isFinite(id) || id === 0) return; // skip invalid/zero ids to avoid ghost rows

      // Keep latest data if userId already exists (merge status updates)
      const existing = seen.get(id);
      if (existing) {
        seen.set(id, {
          ...existing,
          ...p,
          userName: p.userName || existing.userName || 'User',
          profileImageUrl: p.profileImageUrl || existing.profileImageUrl || null,
          userId: id,
        });
      } else {
        seen.set(id, {
          ...p,
          userName: p.userName || 'User',
          profileImageUrl: p.profileImageUrl || null,
          userId: id,
        });
      }
    });
    return Array.from(seen.values());
  }

  /**
   * Filter to show only active participants (or owners), hiding rejected/left/pending entries
   */
  private filterVisibleParticipants(list: HubParticipantDto[]): HubParticipantDto[] {
    return list.filter((p) => {
      if (!p) return false;
      const status = this.getParticipantStatus(p);
      const isOwner = this.isParticipantOwner(p);
      const isActive = this.isActiveStatus(status);
      const isSuspended = this.isSuspendedStatus(p);
      // Keep owners, active members, and suspended members visible; hide pending/left/kicked
      return isOwner || isActive || isSuspended;
    });
  }

  private getParticipantStatus(p: HubParticipantDto | string | number | null | undefined): any {
    if (p === null || p === undefined) {
      return null;
    }

    if (typeof p === 'string' || typeof p === 'number') {
      return p;
    }

    const pAny = p as any;
    return pAny.status ?? pAny.Status ?? null;
  }

  private isCurrentUserParticipant(p: HubParticipantDto): boolean {
    const currentIdNum = this.currentUserIdNum();
    const currentIdStr = this.currentUserId();
    const pAny = p as any;
    const participantUserId = p.userId ?? pAny.UserId ?? pAny.userID;
    return participantUserId === currentIdNum || String(participantUserId) === currentIdStr;
  }

  private isParticipantOwner(p: HubParticipantDto): boolean {
    const pAny = p as any;
    return !!(p.isOwner || pAny.IsOwner);
  }

  private isActiveStatus(status: any): boolean {
    const normalized = typeof status === 'string' ? status.toLowerCase() : status;
    return normalized === 'active' || normalized === 1;
  }

  private isPendingStatus(status: any): boolean {
    const normalized = typeof status === 'string' ? status.toLowerCase() : status;
    return normalized === 'pending' || normalized === 0;
  }

  isParticipantSuspended(participant: HubParticipantDto): boolean {
    // If this is the current user and we've detected suspension via error response, trust that
    if (this.isCurrentUserParticipant(participant)) {
      if (this.isSuspended()) {
        return true;
      }
    }
    return this.isSuspendedStatus(participant);
  }

  isParticipantActive(participant: HubParticipantDto): boolean {
    if (this.isParticipantSuspended(participant)) {
      return false;
    }
    const status = this.getParticipantStatus(participant);
    return this.isActiveStatus(status);
  }

  isParticipantPending(participant: HubParticipantDto): boolean {
    const status = this.getParticipantStatus(participant);
    return this.isPendingStatus(status);
  }

  isAdminReadOnlyView(): boolean {
    return this.isAdmin() && !this.isParticipant();
  }

  isSuspendedStatus(value: any): boolean {
    // Accept either a status value or a participant object
    const status = this.getParticipantStatus(value) ?? value;
    const pAny = typeof value === 'object' && value !== null ? (value as any) : undefined;
    const flag =
      pAny?.isSuspended === true ||
      pAny?.IsSuspended === true ||
      pAny?.isBlocked === true ||
      pAny?.IsBlocked === true ||
      pAny?.isBanned === true ||
      pAny?.IsBanned === true;

    const normalized =
      typeof status === 'string'
        ? status.toLowerCase()
        : typeof status === 'number'
        ? status
        : null;

    return (
      flag ||
      normalized === 'suspended' ||
      normalized === 'suspend' ||
      normalized === 'suspand' ||
      normalized === 'suspan' ||
      normalized === 'banned' ||
      normalized === 'blocked' ||
      normalized === 'inactive' ||
      normalized === 'disabled' ||
      normalized === 'removed' ||
      normalized === 2 ||
      normalized === 3 ||
      normalized === 4 ||
      normalized === 5
    );
  }

  private setParticipantsList(
    list: HubParticipantDto[],
    hubDetails: HubDetailsDto | null = null
  ): void {
    const deduped = this.dedupeParticipants(list);
    const visible = this.filterVisibleParticipants(deduped);
    this.participants.set(visible);
    const hubInfo = hubDetails ?? this.hub();
    this.evaluateSuspensionState(visible, hubInfo);
  }

  private evaluateSuspensionState(
    participants: HubParticipantDto[],
    hubDetails: HubDetailsDto | null
  ): void {
    const currentIdNum = this.currentUserIdNum();
    const currentIdStr = this.currentUserId();
    let suspended = false;
    let reason: string | null = null;

    const currentParticipant = participants.find((p) => {
      const pAny = p as any;
      const participantId = p.userId ?? pAny.UserId ?? pAny.userID;
      return participantId === currentIdNum || String(participantId) === currentIdStr;
    });

    if (currentParticipant && this.isSuspendedStatus(currentParticipant)) {
      suspended = true;
      const pAny = currentParticipant as any;
      reason =
        pAny.suspensionReason ||
        pAny.SuspensionReason ||
        pAny.suspension_message ||
        pAny.statusReason ||
        null;
    }

    if (!suspended && hubDetails) {
      const hubAny = hubDetails as any;
      const statusCandidates = [
        hubAny.userParticipantStatus,
        hubAny.UserParticipantStatus,
        hubAny.userStatus,
        hubAny.UserStatus,
      ];
      suspended =
        hubAny.isUserSuspended === true ||
        hubAny.IsUserSuspended === true ||
        statusCandidates.some((status) => this.isSuspendedStatus(status));

      if (suspended) {
        reason =
          hubAny.suspensionReason ||
          hubAny.SuspensionReason ||
          hubAny.userSuspensionReason ||
          hubAny.UserSuspensionReason ||
          reason;
      }
    }

    if (suspended) {
      const fallbackReason =
        reason || 'Your access to this hub has been suspended. Message history is read-only.';
      if (!this.isSuspended() || this.suspensionReason() !== fallbackReason) {
        this.isSuspended.set(true);
        this.suspensionReason.set(fallbackReason);
      }
      return;
    }

    if (this.isSuspended()) {
      this.isSuspended.set(false);
      this.suspensionReason.set(null);
    }
  }

  /**
   * Normalize a message to ensure optional fields and ownership flags are set
   */
  private normalizeMessage(msg: HubMessageDto): HubMessageDto {
    const isOwn = msg.userId === this.currentUserIdNum();
    const parsedSentAt = this.parseSentAt(msg.sentAt);
    const normalizedSentAt = parsedSentAt ? new Date(parsedSentAt).toISOString() : msg.sentAt;
    return {
      ...msg,
      profileImageUrl: this.resolveImageUrl(msg.profileImageUrl),
      attachmentUrl: msg.attachmentUrl || null,
      isOwnMessage: isOwn,
      isEdited: msg.isEdited ?? false,
      sentAt: normalizedSentAt,
    };
  }

  /**
   * Merge an incoming message into state (dedupe by id, replace optimistic matches), keep sorted
   */
  private mergeIncomingMessage(incoming: HubMessageDto): void {
    const normalized = this.normalizeMessage(incoming);
    const updated = [...this.messages()];

    // Replace if id already exists
    const byIdIndex = updated.findIndex((m) => m.id === normalized.id);
    if (byIdIndex !== -1) {
      updated[byIdIndex] = {
        ...updated[byIdIndex],
        ...normalized,
        // Preserve own flag if either source says so
        isOwnMessage: updated[byIdIndex].isOwnMessage || normalized.isOwnMessage,
        isEdited: updated[byIdIndex].isEdited || normalized.isEdited,
      };
      this.messages.set(this.sortMessagesByDate(updated));
      this.scrollToBottom();
      return;
    }

    // Replace optimistic message for current user with same content and near-same time
    const optimisticIdx = updated.findIndex((m) => {
      if (!m.isOwnMessage || m.userId !== normalized.userId) return false;
      if (!m.content || !normalized.content) return false;
      const timeA = new Date(m.sentAt).getTime();
      const timeB = new Date(normalized.sentAt).getTime();
      const withinTwoMinutes = Math.abs(timeA - timeB) < 120000; // catch optimistic placeholder
      return withinTwoMinutes && m.content.trim() === normalized.content.trim();
    });

    if (optimisticIdx !== -1) {
      updated[optimisticIdx] = normalized;
    } else {
      updated.push(normalized);
    }

    this.messages.set(this.sortMessagesByDate(updated));
    this.scrollToBottom();
  }

  async loadMoreMessages(): Promise<void> {
    if (!this.hasMore() || this.isLoadingMessages()) return;
    if (this.isSuspended()) {
      this.notifySuspended();
      return;
    }

    this.isLoadingMessages.set(true);
    const nextPage = this.currentPage() + 1;

    try {
      const result = await this.hubService
        .getMessages(this.hubCode(), { page: nextPage, pageSize: 50 })
        .toPromise();

      if (result) {
        // Prepend older messages and re-sort to ensure proper order
        const allMessages = [...result.items, ...this.messages()];
        this.messages.set(this.sortMessagesByDate(allMessages));
        this.currentPage.set(nextPage);
        this.hasMore.set(nextPage < result.totalPages);
      }
    } catch (error) {
      console.error('Failed to load more messages:', error);
      if (this.handleSuspensionError(error)) {
        return;
      }
      this.friendlyErrors.present(error, {
        action: 'load earlier messages in this hub',
        fallbackMessage: "We couldn't load older messages just now. Please try again in a moment.",
      });
    } finally {
      this.isLoadingMessages.set(false);
    }
  }

  async joinHub(): Promise<void> {
    try {
      if (this.isSuspended()) {
        this.notifySuspended();
        return;
      }
      const result = await this.hubService.joinHub(this.hubCode()).toPromise();
      if (result?.status === 'Pending') {
        this.toast.info('Join request sent. Waiting for owner approval.');
      } else {
        this.toast.success(result?.message || 'Successfully joined hub');
        // Force isParticipant to true after successful join
        this.forceIsParticipant.set(true);
        await this.loadHub();
      }
    } catch (error: any) {
      const status = this.resolveErrorStatus(error);
      console.error('Failed to join hub:', error);
      console.log('Error details:', JSON.stringify(error?.error || {}));

      if (this.handleSuspensionError(error)) {
        return;
      }

      // Get error message from various possible locations
      const errorMsg = (
        error?.error?.detail ||
        error?.error?.message ||
        error?.error?.title ||
        error?.message ||
        ''
      ).toLowerCase();

      // Handle "already a participant" type errors (can come as 400 or 500)
      if (
        errorMsg.includes('already') ||
        errorMsg.includes('participant') ||
        errorMsg.includes('member')
      ) {
        console.log('Already a member, forcing participant status...');
        this.toast.info('You are already a member of this hub');
        // Force isParticipant to true since backend confirmed membership
        this.forceIsParticipant.set(true);
        await this.loadHub();
        return;
      }

      // Handle "pending approval" type errors
      if (
        errorMsg.includes('pending') ||
        errorMsg.includes('approval') ||
        errorMsg.includes('waiting')
      ) {
        this.toast.info('Your join request is pending approval');
        return;
      }

      // Handle rate limiting (429)
      if (status === 429) {
        this.friendlyErrors.present(error, {
          action: 'join this hub',
          fallbackMessage:
            "You're trying that a little too quickly. Please wait a moment and try again.",
        });
        return;
      }

      // Handle permission denied (403)
      if (status === 403) {
        this.friendlyErrors.present(error, {
          action: 'view this hub',
          fallbackMessage: "You don't have permission to view this hub yet.",
        });
        this.router.navigate(['/hubs']);
        return;
      }

      // Handle not found (404)
      if (status === 404) {
        this.friendlyErrors.present(error, {
          entity: 'hub',
          fallbackMessage: 'We could not find that hub. It may have been moved or deleted.',
        });
        this.router.navigate(['/hubs']);
        return;
      }

      // Generic error with helpful message
      const friendlyMsg =
        typeof status === 'number' && status >= 500
          ? 'Server error. Please try again later.'
          : 'Unable to join hub. Please try again.';
      this.friendlyErrors.present(
        { error: { message: friendlyMsg }, status },
        {
          action: 'join this hub',
          fallbackMessage: friendlyMsg,
        }
      );
    }
  }

  confirmLeave(): void {
    if (this.isLeaving()) return;
    this.leaveConfirmOpen.set(true);
  }

  cancelLeave(): void {
    if (this.isLeaving()) return;
    this.leaveConfirmOpen.set(false);
  }

  async confirmLeaveProceed(): Promise<void> {
    if (this.isLeaving()) return;
    await this.leaveHub();
  }

  async leaveHub(): Promise<void> {
    if (this.isLeaving()) return;
    if (this.isSuspended()) {
      this.notifySuspended();
      return;
    }
    this.isLeaving.set(true);
    this.leaveConfirmOpen.set(false);
    try {
      await this.hubService.leave(this.hubCode()).toPromise();
      this.toast.success('Successfully left hub');
      this.router.navigate(['/hubs']);
    } catch (error) {
      console.error('Failed to leave hub:', error);
      this.friendlyErrors.present(error, {
        action: 'leave this hub',
        fallbackMessage: "We couldn't leave the hub just yet. Please try again.",
      });
    } finally {
      this.isLeaving.set(false);
    }
  }

  private resolveErrorStatus(error: any): number | null {
    const rawStatus =
      error?.status ??
      error?.statusCode ??
      error?.error?.status ??
      error?.error?.statusCode ??
      null;
    const parsed = Number(rawStatus);
    return Number.isFinite(parsed) ? parsed : null;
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
    return `${names.slice(0, 2).join(', ')} and ${names.length - 2} others are typing...`;
  }

  onMessageKeypress(event: KeyboardEvent): void {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      this.sendMessage();
    }
  }

  /**
   * Sort messages by sentAt date (oldest first for chat display)
   */
  private sortMessagesByDate(messages: HubMessageDto[]): HubMessageDto[] {
    return [...messages].sort((a, b) => {
      const dateA = this.parseSentAt(a.sentAt);
      const dateB = this.parseSentAt(b.sentAt);

      if (dateA !== dateB) {
        return dateA - dateB; // Ascending order (oldest first)
      }

      // Stable tie-breaker using id to avoid jumps when timestamps are equal/invalid
      return (a.id || 0) - (b.id || 0);
    });
  }

  /**
   * Parse sentAt safely; fallback to numeric id ordering if invalid
   */
  private parseSentAt(sentAt: string | number | Date): number {
    if (sentAt instanceof Date) return sentAt.getTime();
    const parsed = new Date(sentAt).getTime();
    if (Number.isFinite(parsed)) return parsed;
    return 0; // fallback; caller uses id tie-breaker
  }

  /**
   * Detect suspension responses (403 with suspension reason) and set UI state for read-only mode.
   */
  private handleSuspensionError(err: any): boolean {
    const notice = this.suspensionNotice.handleError(err, {
      action: 'send messages in this hub',
      fallbackMessage: 'You are suspan',
    });

    if (notice) {
      this.isSuspended.set(true);
      this.suspensionReason.set(notice.reason || notice.message || 'You are suspan');
      this.markCurrentParticipantSuspended();
      this.notifySuspended();
      return true;
    }

    return false;
  }

  private markCurrentParticipantSuspended(): void {
    const currentId = this.currentUserIdNum();
    if (!currentId) {
      return;
    }

    const updated = this.participants().map((participant) => {
      const pAny = participant as any;
      const participantId = participant.userId ?? pAny.UserId ?? pAny.userID;
      if (participantId === currentId) {
        return {
          ...participant,
          status: 'Suspended' as ParticipantStatus,
        };
      }
      return participant;
    });

    this.participants.set(updated);
  }

  private notifySuspended(): void {
    const msg = this.suspensionReason() || 'You are suspan';
    this.toast.error(msg);
  }

  /**
   * Get count of online participants
   */
  getOnlineCount(): number {
    return this.onlineUsers().size;
  }

  /**
   * Format message time - show "now" for very recent messages
   */
  formatMessageTime(sentAt: Date | string): string {
    const now = new Date();
    const messageDate = new Date(sentAt);
    const diffInSeconds = Math.floor((now.getTime() - messageDate.getTime()) / 1000);

    // Show "now" for messages less than 60 seconds old
    if (diffInSeconds < 60) {
      return 'now';
    }

    // Show time for messages today
    const hours = messageDate.getHours().toString().padStart(2, '0');
    const minutes = messageDate.getMinutes().toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  /**
   * Get initials from username
   */
  getInitials(name: string): string {
    if (!name) return 'U';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }

  /**
   * Generate consistent color for avatar based on username
   */
  getAvatarColor(name: string): string {
    const colors = [
      'linear-gradient(135deg, #ffe4e6, #fecdd3)', // Rose
      'linear-gradient(135deg, #dbeafe, #bfdbfe)', // Blue
      'linear-gradient(135deg, #fef3c7, #fde68a)', // Amber
      'linear-gradient(135deg, #d1fae5, #a7f3d0)', // Emerald
      'linear-gradient(135deg, #e9d5ff, #d8b4fe)', // Purple
      'linear-gradient(135deg, #fed7aa, #fdba74)', // Orange
      'linear-gradient(135deg, #ccfbf1, #99f6e4)', // Teal
    ];

    if (!name) return colors[0];

    // Simple hash function to get consistent color for same name
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }

    return colors[Math.abs(hash) % colors.length];
  }

  /**
   * Resolve profile images: prepend API host when backend returns relative paths
   */
  getAvatarUrl(path: string | null | undefined, fallbackName: string): string {
    const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(
      fallbackName || 'User'
    )}&background=6366f1&color=fff`;

    if (!path) return defaultAvatar;
    if (path.startsWith('http://') || path.startsWith('https://')) return path;

    // Try with /api prefix first (most backends serve under /api/uploads)
    const normalized = path.startsWith('/') ? path : `/${path}`;
    const base = environment.apiUrl.replace(/\/$/, '');
    return `${base}${normalized}`;
  }

  /**
   * Handle image load errors - try alternate URL (without /api) or fallback to initials
   */
  onImageError(event: any, originalPath: string | null | undefined, userName: string): void {
    const img = event.target as HTMLImageElement;
    const currentSrc = img.src;

    // If current URL has /api in it, try without /api
    if (currentSrc.includes('/api/uploads')) {
      const withoutApi = currentSrc.replace('/api/uploads', '/uploads');
      if (img.src !== withoutApi) {
        img.src = withoutApi;
        return;
      }
    }

    // Final fallback: show initials
    img.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
      userName || 'User'
    )}&background=6366f1&color=fff`;
  }

  goBack(): void {
    this.router.navigate(['/hubs']);
  }
}
