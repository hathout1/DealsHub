# Angular Hubs Integration Guide - Complete Fix & Implementation

## 📋 Overview

This guide provides complete instructions to integrate the Hubs & Real-Time Messaging feature into your Angular 17+ application, including fixes for backend compatibility issues.

---

## 🔧 Step 1: Install Required Models

Create or update the models file with corrected interfaces matching the backend exactly:

### `src/app/core/models/hub.models.ts`

```typescript
// ============ Enums (Match Backend Exactly) ============

export enum HubStatus {
  Open = 1,
  Full = 2,
  Completed = 3,
  Cancelled = 4,
}

export enum ParticipantStatus {
  Pending = 0,
  Active = 1,
  Left = 2,
  Rejected = 3,
  Removed = 4,
}

export enum MessageType {
  Text = 0,
  Image = 1,
  System = 2,
}

// ============ Hub DTOs ============

export interface HubDto {
  id: number;
  offerId: number;
  offerTitle: string;
  hubCode: string;
  title: string;
  governorateId: number;
  cityId?: number | null;
  maxParticipants: number;
  currentParticipants: number;
  status: HubStatus;
  isPrivate: boolean;
  governorateName: string;
  cityName?: string | null;
  meetupDate?: string | null;
  createdAt: string;
  createdByName: string;
}

export interface HubDetailsDto extends HubDto {
  meetupLocation?: string | null;
  notes?: string | null;
  completedAt?: string | null;
  cancelledAt?: string | null;
  isUserParticipant: boolean;
  messageCount: number;
  participants: HubParticipantDto[];
  recentMessages: HubMessageDto[];
}

export interface MyHubDto {
  id: number;
  name: string;
  description?: string | null;
  offerId: number;
  offerTitle: string;
  offerImageUrl?: string | null;
  lastMessage?: string | null;
  lastMessageSender?: string | null;
  lastActivityTime: string;
  unreadCount: number;
  members: number;
  maxMembers: number;
  status: string;
  isOwner: boolean;
}

// ============ Participant DTOs ============

export interface HubParticipantDto {
  userId: number;
  userName: string;
  profileImageUrl?: string | null;
  joinedAt?: string | null;
  isOwner: boolean;
  status: ParticipantStatus;
}

// ============ Message DTOs ============

export interface HubMessageDto {
  id: number;
  userId: number;
  userName: string;
  profileImageUrl?: string | null;
  content: string;
  attachmentUrl?: string | null;
  sentAt: string;
  editedAt?: string | null;
  isEdited: boolean;
  type: MessageType;
  isOwnMessage: boolean;
}

// ============ Request DTOs (Match Backend CreateHubDto) ============

export interface CreateHubRequest {
  offerId: number; // Required - must be a valid existing offer ID
  title: string; // Required - hub title
  maxParticipants: number; // Required - max number of participants
  isPrivate?: boolean; // Optional - default false
  meetupLocation?: string; // Optional
  meetupDate?: string; // Optional - ISO 8601 format
  notes?: string; // Optional
  governorateId: number; // Required
  cityId?: number; // Optional
}

export interface UpdateHubRequest {
  title?: string;
  maxParticipants?: number;
  meetupLocation?: string;
  meetupDate?: string;
  notes?: string;
}

export interface SendMessageRequest {
  messageText: string; // Required - the message content
  messageType?: MessageType; // Optional - default Text (0)
  attachmentUrl?: string; // Optional
}

export interface EditMessageRequest {
  messageText: string; // Required - new message text
}

export interface InviteUserRequest {
  invitedUserId: number; // Required
  invitationMessage?: string; // Optional
}

export interface RejectParticipantRequest {
  reason?: string; // Optional
}

export interface RemoveParticipantRequest {
  reason?: string; // Optional
}

// ============ Paginated Response ============

export interface PaginatedResult<T> {
  data: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
}

// Alias for backend compatibility (some endpoints use PagedResult)
export type PagedResult<T> = PaginatedResult<T>;

// ============ SignalR Events ============

export interface SignalRMessage {
  id: number;
  hubCode: string;
  userId: number;
  userName: string;
  profileImageUrl?: string | null;
  content: string;
  attachmentUrl?: string | null;
  sentAt: string;
  type: MessageType;
}

export interface SignalRPresenceEvent {
  hubCode: string;
  userId: number;
  userName: string;
  timestamp: string;
}

export interface SignalRTypingEvent {
  hubCode: string;
  userId: number;
  userName?: string;
  isTyping: boolean;
}

export interface SignalROnlineUsers {
  hubCode: string;
  userIds: number[];
}

export interface SignalRJoinApproved {
  hubCode: string;
  hubTitle: string;
  message: string;
  timestamp: string;
}

export interface SignalRJoinRejected {
  hubCode: string;
  hubTitle: string;
  reason?: string;
  message: string;
  timestamp: string;
}

export interface SignalRRemovedFromHub {
  hubCode: string;
  hubTitle: string;
  reason?: string;
  message: string;
  timestamp: string;
}

export interface SignalRJoinRequest {
  hubCode: string;
  requesterId: number;
  requesterName: string;
  timestamp: string;
}

export interface SignalRMessageEdited {
  hubCode: string;
  messageId: number;
  newContent: string;
  editedAt: string;
}

export interface SignalRMessageDeleted {
  hubCode: string;
  messageId: number;
  deletedAt: string;
}
```

---

## 🔧 Step 2: Create Hub Service

### `src/app/core/services/hub.service.ts`

```typescript
import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { environment } from "../../../environments/environment";
import type {
  HubDto,
  HubDetailsDto,
  MyHubDto,
  HubParticipantDto,
  HubMessageDto,
  CreateHubRequest,
  UpdateHubRequest,
  SendMessageRequest,
  EditMessageRequest,
  InviteUserRequest,
  RejectParticipantRequest,
  RemoveParticipantRequest,
  PaginatedResult,
} from "../models/hub.models";

@Injectable({ providedIn: "root" })
export class HubService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/api/Hubs`;

  // ============ Hub CRUD ============

  /**
   * Get all hubs with pagination and filtering
   * Backend: GET /api/Hubs
   */
  getAll(params?: {
    pageNumber?: number;
    pageSize?: number;
    sortBy?: string;
    sortDirection?: string;
    governorateId?: number;
    offerId?: number;
    status?: number;
  }): Observable<PaginatedResult<HubDto>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }
    return this.http.get<PaginatedResult<HubDto>>(this.baseUrl, {
      params: httpParams,
    });
  }

  /**
   * Search hubs by title or code
   * Backend: GET /api/Hubs/search?q={query}
   */
  search(
    query: string,
    filters?: {
      governorateId?: number;
      offerId?: number;
      page?: number;
      pageSize?: number;
    }
  ): Observable<PaginatedResult<HubDto>> {
    let params = new HttpParams().set("q", query);
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params = params.set(key, value.toString());
        }
      });
    }
    return this.http.get<PaginatedResult<HubDto>>(`${this.baseUrl}/search`, {
      params,
    });
  }

  /**
   * Get current user's hubs (for sidebar)
   * Backend: GET /api/Hubs/my-hubs
   */
  getMyHubs(page = 1, pageSize = 20): Observable<PaginatedResult<MyHubDto>> {
    const params = new HttpParams()
      .set("page", page.toString())
      .set("pageSize", pageSize.toString());
    return this.http.get<PaginatedResult<MyHubDto>>(`${this.baseUrl}/my-hubs`, {
      params,
    });
  }

  /**
   * Get hub details by hub code
   * Backend: GET /api/Hubs/{hubCode}
   */
  getByCode(hubCode: string): Observable<HubDetailsDto> {
    return this.http.get<HubDetailsDto>(`${this.baseUrl}/${hubCode}`);
  }

  /**
   * Create a new hub
   * Backend: POST /api/Hubs
   *
   * IMPORTANT: offerId must be a valid existing offer ID
   * The hubCode is auto-generated by the backend
   */
  create(data: CreateHubRequest): Observable<HubDetailsDto> {
    return this.http.post<HubDetailsDto>(this.baseUrl, data);
  }

  /**
   * Update hub details (owner only)
   * Backend: PUT /api/Hubs/{hubCode}
   */
  update(hubCode: string, data: UpdateHubRequest): Observable<HubDetailsDto> {
    return this.http.put<HubDetailsDto>(`${this.baseUrl}/${hubCode}`, data);
  }

  /**
   * Delete a hub (owner only)
   * Backend: DELETE /api/Hubs/{hubCode}
   */
  delete(hubCode: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${hubCode}`);
  }

  // ============ Participation ============

  /**
   * Join a hub
   * Backend: POST /api/Hubs/{hubCode}/join
   *
   * For public hubs: User is added immediately with Active status
   * For private hubs: User is added with Pending status awaiting approval
   */
  join(
    hubCode: string
  ): Observable<HubDetailsDto | { message: string; status: string }> {
    return this.http.post<HubDetailsDto | { message: string; status: string }>(
      `${this.baseUrl}/${hubCode}/join`,
      {}
    );
  }

  /**
   * Leave a hub
   * Backend: POST /api/Hubs/{hubCode}/leave
   */
  leave(hubCode: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${hubCode}/leave`, {});
  }

  /**
   * Get hub participants
   * Backend: GET /api/Hubs/{hubCode}/participants
   */
  getParticipants(hubCode: string): Observable<HubParticipantDto[]> {
    return this.http.get<HubParticipantDto[]>(
      `${this.baseUrl}/${hubCode}/participants`
    );
  }

  /**
   * Invite a user to the hub
   * Backend: POST /api/Hubs/{hubCode}/invite
   */
  inviteUser(
    hubCode: string,
    data: InviteUserRequest
  ): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.baseUrl}/${hubCode}/invite`,
      data
    );
  }

  // ============ Participant Management (Owner Only) ============

  /**
   * Get pending join requests (owner only, for private hubs)
   * Backend: GET /api/Hubs/{hubCode}/participants/pending
   */
  getPendingRequests(hubCode: string): Observable<HubParticipantDto[]> {
    return this.http.get<HubParticipantDto[]>(
      `${this.baseUrl}/${hubCode}/participants/pending`
    );
  }

  /**
   * Approve a participant's join request (owner only)
   * Backend: POST /api/Hubs/{hubCode}/participants/{userId}/approve
   */
  approveParticipant(
    hubCode: string,
    userId: number
  ): Observable<HubParticipantDto> {
    return this.http.post<HubParticipantDto>(
      `${this.baseUrl}/${hubCode}/participants/${userId}/approve`,
      {}
    );
  }

  /**
   * Reject a participant's join request (owner only)
   * Backend: POST /api/Hubs/{hubCode}/participants/{userId}/reject
   */
  rejectParticipant(
    hubCode: string,
    userId: number,
    data?: RejectParticipantRequest
  ): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.baseUrl}/${hubCode}/participants/${userId}/reject`,
      data || {}
    );
  }

  /**
   * Remove (kick) a participant from hub (owner only)
   * Backend: POST /api/Hubs/{hubCode}/participants/{userId}/remove
   */
  removeParticipant(
    hubCode: string,
    userId: number,
    data?: RemoveParticipantRequest
  ): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.baseUrl}/${hubCode}/participants/${userId}/remove`,
      data || {}
    );
  }

  // ============ Messaging ============

  /**
   * Get messages from a hub
   * Backend: GET /api/Hubs/{hubCode}/messages
   */
  getMessages(
    hubCode: string,
    page = 1,
    pageSize = 50,
    before?: Date
  ): Observable<PaginatedResult<HubMessageDto>> {
    let params = new HttpParams()
      .set("page", page.toString())
      .set("pageSize", pageSize.toString());

    if (before) {
      params = params.set("before", before.toISOString());
    }

    return this.http.get<PaginatedResult<HubMessageDto>>(
      `${this.baseUrl}/${hubCode}/messages`,
      { params }
    );
  }

  /**
   * Send a message in a hub
   * Backend: POST /api/Hubs/{hubCode}/messages
   */
  sendMessage(
    hubCode: string,
    data: SendMessageRequest
  ): Observable<HubMessageDto> {
    return this.http.post<HubMessageDto>(
      `${this.baseUrl}/${hubCode}/messages`,
      data
    );
  }

  /**
   * Edit a message (own messages only)
   * Backend: PUT /api/Hubs/{hubCode}/messages/{messageId}
   */
  editMessage(
    hubCode: string,
    messageId: number,
    data: EditMessageRequest
  ): Observable<HubMessageDto> {
    return this.http.put<HubMessageDto>(
      `${this.baseUrl}/${hubCode}/messages/${messageId}`,
      data
    );
  }

  /**
   * Delete a message (own messages, or owner can delete any)
   * Backend: DELETE /api/Hubs/{hubCode}/messages/{messageId}
   */
  deleteMessage(hubCode: string, messageId: number): Observable<void> {
    return this.http.delete<void>(
      `${this.baseUrl}/${hubCode}/messages/${messageId}`
    );
  }
}
```

---

## 🔧 Step 3: Create SignalR Service

### `src/app/core/services/signalr.service.ts`

```typescript
import { Injectable, inject } from "@angular/core";
import { Subject, Observable, BehaviorSubject } from "rxjs";
import * as signalR from "@microsoft/signalr";
import { AuthService } from "./auth.service";
import { environment } from "../../../environments/environment";
import type {
  SignalRMessage,
  SignalRPresenceEvent,
  SignalRTypingEvent,
  SignalROnlineUsers,
  SignalRJoinApproved,
  SignalRJoinRejected,
  SignalRRemovedFromHub,
  SignalRJoinRequest,
  SignalRMessageEdited,
  SignalRMessageDeleted,
} from "../models/hub.models";

export type ConnectionState =
  | "disconnected"
  | "connecting"
  | "connected"
  | "reconnecting";

@Injectable({ providedIn: "root" })
export class SignalRService {
  private authService = inject(AuthService);
  private connection: signalR.HubConnection | null = null;
  private hubUrl = `${environment.apiUrl}/hubs/dealhub`;

  // Connection state
  private connectionStateSubject = new BehaviorSubject<ConnectionState>(
    "disconnected"
  );
  public connectionState$ = this.connectionStateSubject.asObservable();

  // Event subjects
  private messageReceivedSubject = new Subject<SignalRMessage>();
  private messageEditedSubject = new Subject<SignalRMessageEdited>();
  private messageDeletedSubject = new Subject<SignalRMessageDeleted>();
  private userOnlineSubject = new Subject<SignalRPresenceEvent>();
  private userOfflineSubject = new Subject<SignalRPresenceEvent>();
  private userTypingSubject = new Subject<SignalRTypingEvent>();
  private onlineUsersSubject = new Subject<SignalROnlineUsers>();
  private joinApprovedSubject = new Subject<SignalRJoinApproved>();
  private joinRejectedSubject = new Subject<SignalRJoinRejected>();
  private removedFromHubSubject = new Subject<SignalRRemovedFromHub>();
  private joinRequestSubject = new Subject<SignalRJoinRequest>();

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

  /**
   * Start the SignalR connection
   * Call this after user login
   */
  async start(): Promise<void> {
    if (this.connection?.state === signalR.HubConnectionState.Connected) {
      console.log("SignalR already connected");
      return;
    }

    try {
      this.connectionStateSubject.next("connecting");

      this.connection = new signalR.HubConnectionBuilder()
        .withUrl(this.hubUrl, {
          accessTokenFactory: () => this.authService.getToken() || "",
        })
        .withAutomaticReconnect([0, 2000, 5000, 10000, 30000])
        .configureLogging(signalR.LogLevel.Information)
        .build();

      this.registerEventHandlers();
      this.registerConnectionEvents();

      await this.connection.start();
      console.log("SignalR connected");
      this.connectionStateSubject.next("connected");
    } catch (error) {
      console.error("SignalR connection failed:", error);
      this.connectionStateSubject.next("disconnected");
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
        console.log("SignalR disconnected");
      } catch (error) {
        console.error("SignalR disconnect error:", error);
      } finally {
        this.connection = null;
        this.connectionStateSubject.next("disconnected");
      }
    }
  }

  /**
   * Join a hub group to receive real-time messages
   */
  async joinHub(hubCode: string): Promise<void> {
    if (this.connection?.state === signalR.HubConnectionState.Connected) {
      await this.connection.invoke("JoinHub", hubCode);
      console.log(`Joined hub: ${hubCode}`);
    }
  }

  /**
   * Leave a hub group
   */
  async leaveHub(hubCode: string): Promise<void> {
    if (this.connection?.state === signalR.HubConnectionState.Connected) {
      await this.connection.invoke("LeaveHub", hubCode);
      console.log(`Left hub: ${hubCode}`);
    }
  }

  /**
   * Send typing indicator
   */
  async sendTypingIndicator(hubCode: string, isTyping: boolean): Promise<void> {
    if (this.connection?.state === signalR.HubConnectionState.Connected) {
      await this.connection.invoke("SendTypingIndicator", hubCode, isTyping);
    }
  }

  /**
   * Get online users in a hub
   */
  async getOnlineUsers(hubCode: string): Promise<void> {
    if (this.connection?.state === signalR.HubConnectionState.Connected) {
      await this.connection.invoke("GetOnlineUsers", hubCode);
    }
  }

  private registerEventHandlers(): void {
    if (!this.connection) return;

    // Message events
    this.connection.on("ReceiveMessage", (message: SignalRMessage) => {
      this.messageReceivedSubject.next(message);
    });

    this.connection.on("MessageEdited", (data: SignalRMessageEdited) => {
      this.messageEditedSubject.next(data);
    });

    this.connection.on("MessageDeleted", (data: SignalRMessageDeleted) => {
      this.messageDeletedSubject.next(data);
    });

    // Presence events
    this.connection.on("UserOnline", (data: SignalRPresenceEvent) => {
      this.userOnlineSubject.next(data);
    });

    this.connection.on("UserOffline", (data: SignalRPresenceEvent) => {
      this.userOfflineSubject.next(data);
    });

    this.connection.on("UserTyping", (data: SignalRTypingEvent) => {
      this.userTypingSubject.next(data);
    });

    this.connection.on("OnlineUsers", (data: SignalROnlineUsers) => {
      this.onlineUsersSubject.next(data);
    });

    // Participation events
    this.connection.on("JoinApproved", (data: SignalRJoinApproved) => {
      this.joinApprovedSubject.next(data);
    });

    this.connection.on("JoinRejected", (data: SignalRJoinRejected) => {
      this.joinRejectedSubject.next(data);
    });

    this.connection.on("RemovedFromHub", (data: SignalRRemovedFromHub) => {
      this.removedFromHubSubject.next(data);
    });

    this.connection.on("JoinRequest", (data: SignalRJoinRequest) => {
      this.joinRequestSubject.next(data);
    });
  }

  private registerConnectionEvents(): void {
    if (!this.connection) return;

    this.connection.onreconnecting(() => {
      console.log("SignalR reconnecting...");
      this.connectionStateSubject.next("reconnecting");
    });

    this.connection.onreconnected(() => {
      console.log("SignalR reconnected");
      this.connectionStateSubject.next("connected");
    });

    this.connection.onclose(() => {
      console.log("SignalR connection closed");
      this.connectionStateSubject.next("disconnected");
    });
  }

  get isConnected(): boolean {
    return this.connection?.state === signalR.HubConnectionState.Connected;
  }
}
```

---

## 🔧 Step 4: Hub Create Component (Fixed)

### `src/app/features/hubs/hub-create/hub-create.component.ts`

```typescript
import { Component, OnInit, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { HubService } from "../../../core/services/hub.service";
import { OfferService } from "../../../core/services/offer.service";
import { GovernorateService } from "../../../core/services/governorate.service";
import { CreateHubRequest } from "../../../core/models/hub.models";

interface OfferOption {
  id: number;
  title: string;
}

interface GovernorateOption {
  id: number;
  nameEn: string;
  nameAr: string;
}

interface CityOption {
  id: number;
  nameEn: string;
  nameAr: string;
}

@Component({
  selector: "app-hub-create",
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: "./hub-create.component.html",
  styleUrls: ["./hub-create.component.scss"],
})
export class HubCreateComponent implements OnInit {
  private fb = inject(FormBuilder);
  private router = inject(Router);
  private hubService = inject(HubService);
  private offerService = inject(OfferService);
  private governorateService = inject(GovernorateService);

  hubForm!: FormGroup;
  isSubmitting = false;
  error: string | null = null;

  offers: OfferOption[] = [];
  governorates: GovernorateOption[] = [];
  cities: CityOption[] = [];
  loadingOffers = true;
  loadingGovernorates = true;
  loadingCities = false;

  ngOnInit(): void {
    this.initForm();
    this.loadOffers();
    this.loadGovernorates();
  }

  private initForm(): void {
    this.hubForm = this.fb.group({
      offerId: [null, Validators.required],
      title: [
        "",
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(100),
        ],
      ],
      maxParticipants: [
        5,
        [Validators.required, Validators.min(2), Validators.max(50)],
      ],
      isPrivate: [false],
      governorateId: [null, Validators.required],
      cityId: [null],
      meetupLocation: [""],
      meetupDate: [""],
      notes: ["", Validators.maxLength(500)],
    });

    // When governorate changes, load cities
    this.hubForm.get("governorateId")?.valueChanges.subscribe((govId) => {
      this.hubForm.patchValue({ cityId: null });
      this.cities = [];
      if (govId) {
        this.loadCities(govId);
      }
    });
  }

  private loadOffers(): void {
    this.loadingOffers = true;
    // Load user's own offers or available offers
    this.offerService.getMyOffers().subscribe({
      next: (response) => {
        this.offers = response.data.map((o) => ({ id: o.id, title: o.title }));
        this.loadingOffers = false;
      },
      error: (err) => {
        console.error("Failed to load offers:", err);
        this.loadingOffers = false;
      },
    });
  }

  private loadGovernorates(): void {
    this.loadingGovernorates = true;
    this.governorateService.getAll().subscribe({
      next: (governorates) => {
        this.governorates = governorates;
        this.loadingGovernorates = false;
      },
      error: (err) => {
        console.error("Failed to load governorates:", err);
        this.loadingGovernorates = false;
      },
    });
  }

  private loadCities(governorateId: number): void {
    this.loadingCities = true;
    this.governorateService.getCities(governorateId).subscribe({
      next: (cities) => {
        this.cities = cities;
        this.loadingCities = false;
      },
      error: (err) => {
        console.error("Failed to load cities:", err);
        this.loadingCities = false;
      },
    });
  }

  onSubmit(): void {
    if (this.hubForm.invalid) {
      this.hubForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    this.error = null;

    const formValue = this.hubForm.value;

    // Build request - only include fields that have values
    const request: CreateHubRequest = {
      offerId: formValue.offerId,
      title: formValue.title,
      maxParticipants: formValue.maxParticipants,
      governorateId: formValue.governorateId,
      isPrivate: formValue.isPrivate || false,
    };

    // Add optional fields only if they have values
    if (formValue.cityId) {
      request.cityId = formValue.cityId;
    }
    if (formValue.meetupLocation?.trim()) {
      request.meetupLocation = formValue.meetupLocation.trim();
    }
    if (formValue.meetupDate) {
      request.meetupDate = new Date(formValue.meetupDate).toISOString();
    }
    if (formValue.notes?.trim()) {
      request.notes = formValue.notes.trim();
    }

    console.log("Creating hub with request:", request);

    this.hubService.create(request).subscribe({
      next: (hub) => {
        console.log("Hub created successfully:", hub);
        this.router.navigate(["/hubs", hub.hubCode]);
      },
      error: (err) => {
        console.error("Hub creation failed:", err);
        this.isSubmitting = false;

        // Handle rate limiting error
        if (err.error?.message?.includes("24 hours")) {
          this.error = err.error.message;
        } else if (err.status === 400) {
          this.error =
            err.error?.message ||
            "Invalid request. Please check all required fields.";
        } else if (err.status === 401) {
          this.error = "You must be logged in to create a hub.";
        } else {
          this.error = "Failed to create hub. Please try again.";
        }
      },
    });
  }

  // Form helpers
  get f() {
    return this.hubForm.controls;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.hubForm.get(fieldName);
    return field ? field.invalid && field.touched : false;
  }
}
```

### `src/app/features/hubs/hub-create/hub-create.component.html`

```html
<div class="hub-create-container">
  <div class="hub-create-card">
    <div class="card-header">
      <h2>Create New Hub</h2>
      <p>Start a group buying experience</p>
    </div>

    <form [formGroup]="hubForm" (ngSubmit)="onSubmit()" class="hub-form">
      <!-- Error Message -->
      <div *ngIf="error" class="error-alert">
        <span class="error-icon">⚠️</span>
        {{ error }}
      </div>

      <!-- Offer Selection -->
      <div class="form-section">
        <h3>Select Offer</h3>
        <div class="form-group">
          <label for="offerId">Offer *</label>
          <select
            id="offerId"
            formControlName="offerId"
            [class.invalid]="isFieldInvalid('offerId')"
          >
            <option [ngValue]="null" disabled>
              {{ loadingOffers ? 'Loading offers...' : 'Select an offer' }}
            </option>
            <option *ngFor="let offer of offers" [ngValue]="offer.id">
              {{ offer.title }}
            </option>
          </select>
          <span *ngIf="isFieldInvalid('offerId')" class="error-text">
            Please select an offer
          </span>
        </div>
      </div>

      <!-- Hub Details -->
      <div class="form-section">
        <h3>Hub Details</h3>

        <div class="form-group">
          <label for="title">Hub Title *</label>
          <input
            type="text"
            id="title"
            formControlName="title"
            placeholder="Enter hub title"
            [class.invalid]="isFieldInvalid('title')"
          />
          <span *ngIf="isFieldInvalid('title')" class="error-text">
            <ng-container *ngIf="f['title'].errors?.['required']"
              >Title is required</ng-container
            >
            <ng-container *ngIf="f['title'].errors?.['minlength']"
              >Minimum 3 characters</ng-container
            >
            <ng-container *ngIf="f['title'].errors?.['maxlength']"
              >Maximum 100 characters</ng-container
            >
          </span>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="maxParticipants">Max Participants *</label>
            <input
              type="number"
              id="maxParticipants"
              formControlName="maxParticipants"
              min="2"
              max="50"
              [class.invalid]="isFieldInvalid('maxParticipants')"
            />
            <span *ngIf="isFieldInvalid('maxParticipants')" class="error-text">
              Must be between 2 and 50
            </span>
          </div>

          <div class="form-group checkbox-group">
            <label class="checkbox-label">
              <input type="checkbox" formControlName="isPrivate" />
              <span>Private Hub (Requires approval to join)</span>
            </label>
          </div>
        </div>
      </div>

      <!-- Location -->
      <div class="form-section">
        <h3>Location</h3>

        <div class="form-row">
          <div class="form-group">
            <label for="governorateId">Governorate *</label>
            <select
              id="governorateId"
              formControlName="governorateId"
              [class.invalid]="isFieldInvalid('governorateId')"
            >
              <option [ngValue]="null" disabled>
                {{ loadingGovernorates ? 'Loading...' : 'Select governorate' }}
              </option>
              <option *ngFor="let gov of governorates" [ngValue]="gov.id">
                {{ gov.nameEn }}
              </option>
            </select>
            <span *ngIf="isFieldInvalid('governorateId')" class="error-text">
              Please select a governorate
            </span>
          </div>

          <div class="form-group">
            <label for="cityId">City (Optional)</label>
            <select
              id="cityId"
              formControlName="cityId"
              [disabled]="!cities.length"
            >
              <option [ngValue]="null">
                {{ loadingCities ? 'Loading...' : 'Select city (optional)' }}
              </option>
              <option *ngFor="let city of cities" [ngValue]="city.id">
                {{ city.nameEn }}
              </option>
            </select>
          </div>
        </div>
      </div>

      <!-- Optional Meetup Details -->
      <div class="form-section">
        <h3>Meetup Details (Optional)</h3>

        <div class="form-group">
          <label for="meetupLocation">Meetup Location</label>
          <input
            type="text"
            id="meetupLocation"
            formControlName="meetupLocation"
            placeholder="Where will you meet?"
          />
        </div>

        <div class="form-group">
          <label for="meetupDate">Meetup Date</label>
          <input
            type="datetime-local"
            id="meetupDate"
            formControlName="meetupDate"
          />
        </div>

        <div class="form-group">
          <label for="notes">Notes</label>
          <textarea
            id="notes"
            formControlName="notes"
            rows="3"
            placeholder="Any additional notes for participants..."
            [class.invalid]="isFieldInvalid('notes')"
          ></textarea>
          <span *ngIf="isFieldInvalid('notes')" class="error-text">
            Maximum 500 characters
          </span>
        </div>
      </div>

      <!-- Actions -->
      <div class="form-actions">
        <a routerLink="/hubs" class="btn-cancel">Cancel</a>
        <button type="submit" class="btn-submit" [disabled]="isSubmitting">
          <span *ngIf="isSubmitting" class="spinner"></span>
          {{ isSubmitting ? 'Creating...' : 'Create Hub' }}
        </button>
      </div>
    </form>
  </div>
</div>
```

---

## 🔧 Step 5: App Integration

### Connect SignalR on Login

In your `AuthService` or `AppComponent`:

```typescript
// After successful login
async onLoginSuccess(): Promise<void> {
  await this.signalRService.start();
}

// On logout
async onLogout(): Promise<void> {
  await this.signalRService.stop();
  // ... other logout logic
}
```

### Add Routes

In `app.routes.ts`:

```typescript
export const routes: Routes = [
  // ... other routes
  {
    path: "hubs",
    loadChildren: () =>
      import("./features/hubs/hubs.routes").then((m) => m.HUBS_ROUTES),
  },
];
```

### Hub Routes (`src/app/features/hubs/hubs.routes.ts`):

```typescript
import { Routes } from "@angular/router";
import { AuthGuard } from "../../core/guards/auth.guard";

export const HUBS_ROUTES: Routes = [
  {
    path: "",
    loadComponent: () =>
      import("./hub-list/hub-list.component").then((m) => m.HubListComponent),
  },
  {
    path: "create",
    loadComponent: () =>
      import("./hub-create/hub-create.component").then(
        (m) => m.HubCreateComponent
      ),
    canActivate: [AuthGuard],
  },
  {
    path: ":hubCode",
    loadComponent: () =>
      import("./hub-chat/hub-chat.component").then((m) => m.HubChatComponent),
    canActivate: [AuthGuard],
  },
];
```

---

## 🐛 Known Issues & Fixes

### Issue 1: Hub Creation Rate Limiting

**Error:** `You can only create one hub every 24 hours. Please wait X hours.`

**Cause:** Backend enforces a 24-hour cooldown between hub creations for free users.

**Fix Options:**

1. Display the error message to the user (implemented above)
2. Backend: Disable rate limiting in development
3. Backend: Use a different user account for testing

### Issue 2: offerId Must Exist

**Error:** `FK_DealHubs_Offers_OfferId constraint violation`

**Cause:** The `offerId` must reference an existing offer in the database.

**Fix:**

- Load user's offers in the create form
- Only allow selection from existing offers
- Backend auto-generates `hubCode` (don't send it from frontend)

### Issue 3: SignalR Authentication

**Error:** 401 Unauthorized on SignalR connection

**Fix:** Ensure `accessTokenFactory` returns the valid JWT token:

```typescript
.withUrl(this.hubUrl, {
  accessTokenFactory: () => this.authService.getToken() || ''
})
```

---

## ✅ Testing Checklist

- [ ] **Hub List**: Navigate to `/hubs` and verify hub list loads
- [ ] **Create Hub**:
  - [ ] Form loads with offers dropdown
  - [ ] Governorate/City dropdowns work
  - [ ] Validation errors display correctly
  - [ ] Successfully creates hub and redirects
  - [ ] Rate limiting error displays properly
- [ ] **Hub Chat**:
  - [ ] Navigate to `/hubs/:hubCode`
  - [ ] Hub details load
  - [ ] Participants list displays
  - [ ] Messages load
  - [ ] Can send messages
  - [ ] Real-time messages work (SignalR)
- [ ] **Join/Leave Hub**:
  - [ ] Join button works for non-members
  - [ ] Leave button works for members
  - [ ] Owner cannot leave
- [ ] **My Hubs Sidebar**:
  - [ ] Shows user's hubs
  - [ ] Displays unread counts
  - [ ] Navigation works

---

## 📚 API Endpoint Reference

| Method | Endpoint                                            | Description              |
| ------ | --------------------------------------------------- | ------------------------ |
| GET    | `/api/Hubs`                                         | Get all hubs (paginated) |
| GET    | `/api/Hubs/search?q={query}`                        | Search hubs              |
| GET    | `/api/Hubs/my-hubs`                                 | Get user's hubs          |
| GET    | `/api/Hubs/{hubCode}`                               | Get hub details          |
| POST   | `/api/Hubs`                                         | Create hub               |
| PUT    | `/api/Hubs/{hubCode}`                               | Update hub               |
| DELETE | `/api/Hubs/{hubCode}`                               | Delete hub               |
| POST   | `/api/Hubs/{hubCode}/join`                          | Join hub                 |
| POST   | `/api/Hubs/{hubCode}/leave`                         | Leave hub                |
| GET    | `/api/Hubs/{hubCode}/participants`                  | Get participants         |
| POST   | `/api/Hubs/{hubCode}/invite`                        | Invite user              |
| GET    | `/api/Hubs/{hubCode}/participants/pending`          | Get pending requests     |
| POST   | `/api/Hubs/{hubCode}/participants/{userId}/approve` | Approve join             |
| POST   | `/api/Hubs/{hubCode}/participants/{userId}/reject`  | Reject join              |
| POST   | `/api/Hubs/{hubCode}/participants/{userId}/remove`  | Remove user              |
| GET    | `/api/Hubs/{hubCode}/messages`                      | Get messages             |
| POST   | `/api/Hubs/{hubCode}/messages`                      | Send message             |
| PUT    | `/api/Hubs/{hubCode}/messages/{id}`                 | Edit message             |
| DELETE | `/api/Hubs/{hubCode}/messages/{id}`                 | Delete message           |

---

## 🔌 SignalR Events

### Client → Server (Invoke)

| Method                | Parameters                           | Description               |
| --------------------- | ------------------------------------ | ------------------------- |
| `JoinHub`             | `hubCode: string`                    | Join hub group            |
| `LeaveHub`            | `hubCode: string`                    | Leave hub group           |
| `SendTypingIndicator` | `hubCode: string, isTyping: boolean` | Send typing status        |
| `GetOnlineUsers`      | `hubCode: string`                    | Request online users list |

### Server → Client (On)

| Event            | Payload                 | Description              |
| ---------------- | ----------------------- | ------------------------ |
| `ReceiveMessage` | `SignalRMessage`        | New message received     |
| `MessageEdited`  | `SignalRMessageEdited`  | Message was edited       |
| `MessageDeleted` | `SignalRMessageDeleted` | Message was deleted      |
| `UserOnline`     | `SignalRPresenceEvent`  | User came online         |
| `UserOffline`    | `SignalRPresenceEvent`  | User went offline        |
| `UserTyping`     | `SignalRTypingEvent`    | User typing indicator    |
| `OnlineUsers`    | `SignalROnlineUsers`    | List of online users     |
| `JoinApproved`   | `SignalRJoinApproved`   | Join request approved    |
| `JoinRejected`   | `SignalRJoinRejected`   | Join request rejected    |
| `RemovedFromHub` | `SignalRRemovedFromHub` | Removed from hub         |
| `JoinRequest`    | `SignalRJoinRequest`    | New join request (owner) |

---

**Last Updated:** December 3, 2025
