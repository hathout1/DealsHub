export interface NotificationDto {
  id: number;
  type: 'HubRequest' | 'OfferUpdate' | 'System';
  title: string;
  message: string;
  isRead: boolean;
  relatedEntityId: number;
  relatedEntityType: 'HubRequest' | 'Offer' | 'Hub';
  actionUrl: string;
  createdAt: string;
  sender?: {
    id: number;
    fullName: string;
    profilePhotoUrl: string;
  };
}

export interface PendingHubRequestDto {
  id: number;
  userId: number;
  userName: string;
  userEmail: string;
  userAvatar: string;
  userProfileImageUrl?: string;
  hubId: number;
  hubCode: string;
  hubName: string;
  offerId: number;
  offerTitle: string;
  requestedAt: string;
  message?: string;
}

export interface NotificationListResponse {
  items: NotificationDto[];
  totalCount: number;
  unreadCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
