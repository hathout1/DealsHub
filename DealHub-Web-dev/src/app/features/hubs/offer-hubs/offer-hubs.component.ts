import { Component, OnInit, OnDestroy, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { Subject, takeUntil } from 'rxjs';
import { HubService } from '../../../core/services/hub.service';
import { SignalRService } from '../../../core/services/signalr.service';
import { OffersService } from '../../offers/services/offers.service';
import { FeedService } from '../../../core/services/feed.service';
import { ToastService } from '../../../shared/services/toast.service';
import { FriendlyErrorService } from '../../../shared/services/friendly-error.service';
import { HubDto, PaginatedResult, HubStatus } from '../../../core/models/hub.models';
import { TokenService } from '../../../core/services/token.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-offer-hubs',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './offer-hubs.component.html',
  styleUrl: './offer-hubs.component.scss',
})
export class OfferHubsComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private hubService = inject(HubService);
  private signalR = inject(SignalRService);
  private offerService = inject(OffersService);
  private feedService = inject(FeedService);
  private tokenService = inject(TokenService);
  private toast = inject(ToastService);
  private friendlyErrors = inject(FriendlyErrorService);
  private destroy$ = new Subject<void>();

  // Data
  offerId = signal<number | null>(null);
  offerTitle = signal<string>('');
  offerDetails = signal<any | null>(null);
  hubs = signal<HubDto[]>([]);
  totalCount = signal(0);

  // States
  loading = signal(false);
  loadingOffer = signal(true);
  joiningHubCode = signal<string | null>(null);
  error = signal<string | null>(null);
  private lastJoinRequestTime = 0;
  private readonly JOIN_COOLDOWN_MS = 1000; // Prevent requests within 1 second

  // Pagination
  currentPage = signal(1);
  pageSize = signal(12);
  totalPages = signal(0);

  // Computed
  isAuthenticated = computed(() => this.tokenService.getUser() !== null);
  hasHubs = computed(() => this.hubs().length > 0);
  hasMorePages = computed(() => this.currentPage() < this.totalPages());

  // Get current user ID
  currentUserId = computed(() => {
    const user = this.tokenService.getUser();
    return user ? parseInt(user.id, 10) : 0;
  });

  ngOnInit(): void {
    // Get offerId from route params
    const offerIdParam = this.route.snapshot.params['offerId'];
    const parsedOfferId = parseInt(offerIdParam, 10);

    if (isNaN(parsedOfferId)) {
      this.error.set('Invalid offer ID');
      this.loadingOffer.set(false);
      return;
    }

    this.offerId.set(parsedOfferId);
    this.loadOfferDetails();
    this.connectSignalR();
    this.loadHubs();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadOfferDetails(): void {
    const id = this.offerId();
    if (!id) return;

    this.loadingOffer.set(true);
    console.log('📦 Loading offer details for ID:', id);

    // Try FeedService first (works for public/guest access)
    this.feedService
      .getOfferPreview(id)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (offer: any) => {
          console.log('✅ Offer details loaded (via Feed):', offer);
          this.offerDetails.set(offer);
          this.offerTitle.set(offer?.title || 'Offer Hubs');
          this.loadingOffer.set(false);
        },
        error: (err: any) => {
          console.error('❌ Failed to load offer details:', err);
          this.offerTitle.set('Offer Hubs');
          this.loadingOffer.set(false);
        },
      });
  }

  private async connectSignalR(): Promise<void> {
    try {
      const token = this.tokenService.getAccessToken();
      if (token) {
        // Start SignalR connection
        const signalRUrl = `${environment.apiUrl.replace('/api', '')}/hubs/dealhub`;
        console.log('🔌 SignalR connection URL:', signalRUrl);
        await this.signalR.start(signalRUrl);

        // Subscribe to join approval events
        this.subscribeToSignalREvents();
      }
    } catch (error) {
      console.error('SignalR connection failed:', error);
    }
  }

  private subscribeToSignalREvents(): void {
    // Listen for when the current user's join request is approved
    this.signalR.joinApproved$.pipe(takeUntil(this.destroy$)).subscribe((data) => {
      console.log('✅ Join approved event received:', data);

      // Update the hub in our list to show "View Chat" instead of "Request to Join"
      const hubs = this.hubs();
      const hubIndex = hubs.findIndex((h) => h.hubCode === data.hubCode);
      if (hubIndex !== -1) {
        const updatedHubs = [...hubs];
        updatedHubs[hubIndex] = {
          ...updatedHubs[hubIndex],
          isUserParticipant: true,
          userParticipantStatus: 'Active',
        };
        this.hubs.set(updatedHubs);
        console.log('✅ Updated hub participant status to Active:', data.hubCode);
      }

      this.toast.success(data.message || 'Your join request has been approved!');
    });

    // Listen for user joined events (useful if viewing the page after approval)
    this.signalR.userJoined$.pipe(takeUntil(this.destroy$)).subscribe((data) => {
      console.log('👤 User joined event received:', data);

      // Check if this is the current user
      const currentUserId = this.currentUserId();
      if (data.userId === currentUserId) {
        // Update the hub in our list
        const hubs = this.hubs();
        const hubIndex = hubs.findIndex((h) => h.hubCode === data.hubCode);
        if (hubIndex !== -1) {
          const updatedHubs = [...hubs];
          updatedHubs[hubIndex] = {
            ...updatedHubs[hubIndex],
            isUserParticipant: true,
            userParticipantStatus: 'Active',
            currentParticipants: (updatedHubs[hubIndex].currentParticipants || 0) + 1,
          };
          this.hubs.set(updatedHubs);
          console.log('✅ Updated hub for current user join:', data.hubCode);
        }
      }
    });
  }

  loadHubs(): void {
    const id = this.offerId();
    if (!id) return;

    this.loading.set(true);
    this.error.set(null);
    console.log('🔍 Loading hubs for offer ID:', id);

    this.hubService
      .getHubs({
        offerId: id,
        pageNumber: this.currentPage(),
        pageSize: this.pageSize(),
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: PaginatedResult<HubDto>) => {
          console.log('✅ Hubs loaded:', response);
          // Log first hub's participant fields for debugging
          if (response.items?.[0]) {
            const h = response.items[0] as any;
            console.log('🔍 First hub participant fields:', {
              isUserParticipant: h.isUserParticipant,
              IsUserParticipant: h.IsUserParticipant,
              userParticipantStatus: h.userParticipantStatus,
              UserParticipantStatus: h.UserParticipantStatus,
              createdByUserId: h.createdByUserId,
            });
          }
          this.hubs.set(response.items || []);
          this.totalCount.set(response.totalCount);
          this.totalPages.set(response.totalPages);
          this.loading.set(false);
        },
        error: (err) => {
          console.error('❌ Failed to load hubs:', err);
          this.loading.set(false);
          this.hubs.set([]);

          if (err.status === 404) {
            // No hubs found is not an error
            this.error.set(null);
          } else if (err.status === 500) {
            this.error.set('Server error. Please try again later.');
          } else {
            this.error.set('Failed to load hubs. Please try again.');
          }
        },
      });
  }

  loadMore(): void {
    if (!this.hasMorePages()) return;

    this.currentPage.update((page) => page + 1);
    this.loading.set(true);

    const id = this.offerId();
    if (!id) return;

    this.hubService
      .getHubs({
        offerId: id,
        status: 'Open' as HubStatus,
        pageNumber: this.currentPage(),
        pageSize: this.pageSize(),
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (response: PaginatedResult<HubDto>) => {
          this.hubs.update((current) => [...current, ...(response.items || [])]);
          this.loading.set(false);
        },
        error: (err) => {
          console.error('Failed to load more hubs:', err);
          this.currentPage.update((page) => page - 1);
          this.loading.set(false);
          this.friendlyErrors.present(err, {
            action: 'load more hubs',
            entity: 'hub list',
            fallbackMessage: "We couldn't load more hubs right now. Please try again.",
          });
        },
      });
  }

  joinHub(hubCode: string): void {
    if (!this.isAuthenticated()) {
      this.toast.info('Please log in to join hubs');
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }

    // Prevent duplicate requests
    if (this.joiningHubCode()) {
      console.log('Already joining a hub, ignoring click');
      return;
    }

    // Prevent rapid-fire requests within cooldown period
    const now = Date.now();
    const timeSinceLastRequest = now - this.lastJoinRequestTime;
    if (timeSinceLastRequest < this.JOIN_COOLDOWN_MS) {
      console.log(
        `Please wait ${Math.ceil(
          (this.JOIN_COOLDOWN_MS - timeSinceLastRequest) / 1000
        )}s before trying again`
      );
      this.toast.warning('Please wait a moment before trying again');
      return;
    }

    this.lastJoinRequestTime = now;
    this.joiningHubCode.set(hubCode);

    this.hubService
      .joinHub(hubCode)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (result) => {
          console.log('✅ Join hub response:', result);
          this.joiningHubCode.set(null);
          if (result?.status === 'Pending') {
            this.toast.info('Join request sent! Waiting for owner approval.');
            // Update local hub state to show "Pending Approval"
            const hubs = this.hubs();
            const hubIndex = hubs.findIndex((h) => h.hubCode === hubCode);
            if (hubIndex !== -1) {
              const updatedHubs = [...hubs];
              updatedHubs[hubIndex] = {
                ...updatedHubs[hubIndex],
                isUserParticipant: true,
                userParticipantStatus: 'Pending',
              };
              this.hubs.set(updatedHubs);
            }
          } else {
            this.toast.success('Successfully joined hub!');
            this.router.navigate(['/hubs', hubCode]);
          }
        },
        error: (err) => {
          console.error('❌ [Join Hub] Failed - Full error:', err);
          console.error('❌ [Join Hub] Status:', err.status);
          console.error('❌ [Join Hub] Error body:', err.error);
          console.error('❌ [Join Hub] Error stringified:', JSON.stringify(err.error));
          console.error('❌ [Join Hub] Headers:', err.headers);

          // Keep button disabled briefly to prevent spam
          setTimeout(() => {
            this.joiningHubCode.set(null);
          }, 2000);

          // Get error message from various possible locations
          const errorBody = err.error || {};
          const errorMsg = (
            errorBody.detail ||
            errorBody.message ||
            errorBody.title ||
            errorBody.Message ||
            errorBody.Detail ||
            errorBody.Title ||
            (typeof errorBody === 'string' ? errorBody : '') ||
            err.message ||
            ''
          ).toLowerCase();

          console.log('📝 [Join Hub] Parsed error message:', errorMsg);

          if (err.status === 500) {
            console.error('🔥 [Join Hub] Backend 500 error - this should not happen!');
            console.error('🔍 [Join Hub] Backend needs to check:', {
              hubCode: hubCode,
              userId: this.currentUserId(),
              endpoint: `/api/hubs/${hubCode}/join`,
              possibleCauses: [
                'Database constraint violation',
                'Duplicate participant entry',
                'Missing user or hub record',
                'Backend validation error',
                'SignalR notification send failure',
              ],
            });
            this.friendlyErrors.present(err, {
              action: 'join this hub',
              fallbackMessage: 'We had trouble joining this hub. Please try again shortly.',
            });
            return;
          }

          // Check for "already a member" type errors (can come as 400 or 500)
          if (
            errorMsg.includes('already') ||
            errorMsg.includes('participant') ||
            errorMsg.includes('member')
          ) {
            console.log('✅ Already a participant, updating local state and navigating...');

            // Update local hub state to reflect participant status
            const hubs = this.hubs();
            const hubIndex = hubs.findIndex((h) => h.hubCode === hubCode);
            if (hubIndex !== -1) {
              const updatedHubs = [...hubs];
              updatedHubs[hubIndex] = {
                ...updatedHubs[hubIndex],
                isUserParticipant: true,
                userParticipantStatus: 'Active',
              };
              this.hubs.set(updatedHubs);
              console.log('✅ Updated local hub state for:', hubCode);
            }

            this.toast.info('You are already a member of this hub');
            this.router.navigate(['/hubs', hubCode]);
            return;
          }

          // Check for "pending approval" type errors
          if (
            errorMsg.includes('pending') ||
            errorMsg.includes('approval') ||
            errorMsg.includes('waiting')
          ) {
            this.toast.info('Your join request is pending approval');
            return;
          }

          // For 500 errors, check if it's a business logic error that should redirect to chat
          if (err.status === 500) {
            // If it's a 500 and user tried to join, likely they're already in
            // Navigate to chat anyway and let the chat page handle it
            this.toast.info('Opening hub chat...');
            this.router.navigate(['/hubs', hubCode]);
            return;
          }

          if (err.status === 429) {
            this.friendlyErrors.present(err, {
              action: 'join this hub',
              fallbackMessage:
                "You're trying that a bit too often. Please wait a moment and try again.",
            });
            return;
          }

          if (err.status === 403) {
            this.friendlyErrors.present(err, {
              action: 'join this hub',
              fallbackMessage: "You don't have permission to join this hub just yet.",
            });
            return;
          }

          if (err.status === 404) {
            this.friendlyErrors.present(err, {
              entity: 'hub',
              fallbackMessage: 'We could not find that hub. It may have been removed.',
            });
            this.loadHubs();
            return;
          }

          // Handle specific status codes
          if (err.status === 400) {
            if (errorMsg.includes('full')) {
              this.toast.warning('This hub is full right now. Please try another one.');
            } else if (errorMsg.includes('private')) {
              this.toast.info(
                'This hub is invite-only. Please request an invitation from the owner.'
              );
            } else {
              this.friendlyErrors.present(err, {
                action: 'join this hub',
                fallbackMessage: "We couldn't process your join request. Please try again.",
              });
            }
            return;
          }

          if (err.status === 401) {
            this.toast.info('Please log in to join hubs');
            this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
            return;
          }

          this.friendlyErrors.present(err, {
            action: 'join this hub',
            fallbackMessage: "We couldn't process your join request right now. Please try again.",
          });
        },
      });
  }

  createHub(): void {
    if (!this.isAuthenticated()) {
      this.toast.info('Please log in to create hubs');
      this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
      return;
    }

    const id = this.offerId();
    if (!id) return;

    this.router.navigate(['/hubs/create'], { queryParams: { offerId: id } });
  }

  retry(): void {
    this.loadHubs();
  }

  getStatusClass(status: string): string {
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

  // Check if current user is the owner of a hub
  isHubOwner(hub: HubDto): boolean {
    const userId = this.currentUserId();
    return userId > 0 && hub.createdByUserId === userId;
  }

  // Check if user is already a participant (any status)
  isUserParticipant(hub: HubDto): boolean {
    const h = hub as any;
    // Check from backend flag if available (handle different casings)
    if (hub.isUserParticipant === true || h.IsUserParticipant === true) {
      return true;
    }
    // Check if user is the owner (owner is always a participant)
    return this.isHubOwner(hub);
  }

  // Check if user has pending status (requested but not yet approved)
  isPendingParticipant(hub: HubDto): boolean {
    const h = hub as any;
    const status = hub.userParticipantStatus ?? h.UserParticipantStatus;
    // Check from backend flag - userParticipantStatus would be 'Pending' or 0
    if (status === 'Pending' || status === 0) {
      return true;
    }
    return false;
  }

  // Check if user is an active participant (approved)
  isActiveParticipant(hub: HubDto): boolean {
    const h = hub as any;
    const status = hub.userParticipantStatus ?? h.UserParticipantStatus;
    // Check from backend flag - userParticipantStatus would be 'Active' or 1
    if (status === 'Active' || status === 1) {
      return true;
    }
    // Owner is always active
    if (this.isHubOwner(hub)) {
      return true;
    }
    // If isUserParticipant is true but no status specified, assume active
    if (hub.isUserParticipant === true || h.IsUserParticipant === true) {
      return true;
    }
    return false;
  }

  // Check if user should see "View Chat" instead of "Join Hub"
  // Owner or active participant sees "View Chat"
  shouldShowViewChat(hub: HubDto): boolean {
    return this.isActiveParticipant(hub);
  }

  // Check if the Join button should be visible/enabled
  canJoinHub(hub: HubDto): boolean {
    // Must be authenticated
    if (!this.isAuthenticated()) return true; // Show button but will redirect to login

    // Don't show if already a participant (active or pending)
    if (this.isUserParticipant(hub)) return false;

    // Don't show if hub is full
    if (hub.currentParticipants >= hub.maxParticipants) return false;

    // Don't show if hub is not Open
    if (hub.status !== 'Open') return false;

    return true;
  }

  // Navigate to hub chat
  viewHubChat(hubCode: string): void {
    this.router.navigate(['/hubs', hubCode]);
  }

  // Helper methods for offer display
  getOfferImage(offer: any): string {
    if (offer?.imageUrls && offer.imageUrls.length > 0) {
      return offer.imageUrls[0];
    }
    return '';
  }

  formatPrice(price: number): string {
    return price.toLocaleString('en-EG', { style: 'currency', currency: 'EGP' });
  }

  getDaysLeft(validUntil: string): number {
    const expirationDate = new Date(validUntil);
    const today = new Date();
    const diffTime = expirationDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  }

  goBack(): void {
    this.router.navigate(['/home']);
  }
}
