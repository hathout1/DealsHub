// ============ Type Aliases ============

export type HubStatus = 'Open' | 'Full' | 'Completed' | 'Cancelled';
export type ParticipantStatus =
  | 'Pending'
  | 'Active'
  | 'Left'
  | 'Kicked'
  | 'Suspended'
  | 0
  | 1
  | 2
  | 3
  | 4;
export type MessageType = 'Text' | 'Image' | 'File' | 'System';

// ============ Hub DTOs ============

export interface HubDto {
  id: number;
  offerId: number;
  offerTitle: string;
  hubCode: string;
  title: string;
  governorateId: number;
  cityId: number | null;
  maxParticipants: number;
  currentParticipants: number;
  status: HubStatus;
  isPrivate: boolean;
  governorateName: string;
  cityName: string | null;
  meetupDate: string | null;
  createdAt: string;
  createdByUserId: number;
  createdByName?: string;
  ownerName?: string; // Alternative field name from backend
  // Optional - available when user is authenticated
  isUserParticipant?: boolean;
  userParticipantStatus?: ParticipantStatus;
}

export interface HubDetailsDto extends HubDto {
  meetupLocation: string | null;
  notes: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
  isUserParticipant: boolean;
  messageCount: number;
  participants: HubParticipantDto[];
  recentMessages: HubMessageDto[];
}

export interface MyHubDto {
  id: number;
  hubCode: string; // Added - needed for navigation
  name: string;
  description: string | null;
  offerId: number;
  offerTitle: string;
  offerImageUrl: string | null;
  lastMessage: string | null;
  lastMessageSender: string | null;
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
  profileImageUrl: string | null;
  joinedAt: string | null;
  isOwner: boolean;
  status: ParticipantStatus;
}

// ============ Message DTOs ============

export interface HubMessageDto {
  id: number;
  userId: number;
  userName: string;
  profileImageUrl: string | null;
  content: string;
  attachmentUrl: string | null;
  sentAt: string;
  editedAt: string | null;
  isEdited: boolean;
  type: MessageType;
  isOwnMessage: boolean;
}

// ============ Request DTOs ============

export interface CreateHubDto {
  offerId: number;
  title: string;
  maxParticipants: number;
  isPrivate: boolean;
  meetupLocation?: string;
  meetupDate?: string;
  notes?: string;
  governorateId: number;
  cityId?: number;
}

export interface UpdateHubDto {
  title?: string;
  maxParticipants?: number;
  isPrivate?: boolean;
  meetupLocation?: string;
  meetupDate?: string;
  notes?: string;
  governorateId?: number;
  cityId?: number;
}

export interface SendMessageDto {
  messageText: string;
  messageType: MessageType;
  attachmentUrl?: string;
}

export interface InviteUserDto {
  invitedUserId: number;
  invitationMessage?: string;
}

// ============ Join Result ============

export interface HubJoinResultDto {
  success: boolean;
  message: string;
  status: 'Active' | 'Pending';
  hubDetails?: HubDetailsDto;
}

// ============ Paginated Response ============

export interface PaginatedResult<T> {
  items: T[];
  pageNumber: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasNextPage?: boolean;
  hasPreviousPage?: boolean;
}

// ============ Query Params ============

export interface HubQueryParams {
  searchTerm?: string;
  governorateId?: number;
  cityId?: number;
  offerId?: number;
  status?: HubStatus;
  isPrivate?: boolean;
  pageNumber?: number;
  pageSize?: number;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

export interface MyHubsQueryParams {
  page?: number;
  pageSize?: number;
  offerId?: number;
  governorateId?: number;
  cityId?: number;
}

// ============ Legacy Types (for backward compatibility) ============

export type CreateHubRequest = CreateHubDto;
export type UpdateHubRequest = UpdateHubDto;
export type SendMessageRequest = SendMessageDto;
export type EditMessageRequest = { messageText: string };
export type InviteUserRequest = InviteUserDto;
export type RejectParticipantRequest = { reason?: string };
export type RemoveParticipantRequest = { reason?: string };

// ============ SignalR Events ============

export interface SignalRMessage {
  id: number;
  hubCode: string;
  userId: number;
  userName: string;
  profileImageUrl?: string;
  content: string;
  attachmentUrl?: string;
  sentAt: string;
  type: string;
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

// UserJoined event - sent when a participant is approved
export interface SignalRUserJoined {
  hubCode: string;
  userId: number;
  userName: string;
  profileImageUrl?: string;
  status: string; // 'Active'
  timestamp: string;
}

// Notification SignalR events
export interface SignalRNotification {
  id: number;
  type: string; // 'HubRequest', 'OfferUpdate', 'System', etc.
  title: string;
  message: string;
  isRead: boolean;
  relatedEntityId?: number;
  relatedEntityType?: string;
  actionUrl?: string;
  createdAt: string;
  sender?: {
    id: number;
    fullName: string;
    profilePhotoUrl?: string;
  };
}

export interface SignalRUnreadCount {
  count: number;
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
