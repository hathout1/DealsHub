export interface HubDto {
  id: number;
  name: string;
  description: string;
  offerId: number;
  offerTitle: string;
  offerImageUrl?: string;
  status: 'Open' | 'InProgress' | 'Completed' | 'Cancelled';
  members: number;
  maxMembers: number;
  spotsLeft: number;
  createdBy: {
    id: number;
    fullName: string;
    profilePhotoUrl?: string;
  };
  memberAvatars?: string[];
  membersList?: HubMember[];
  isUserMember: boolean;
  isUserOwner: boolean;
  messageCount?: number;
  createdAt: string;
}

export interface HubMember {
  id: number;
  fullName: string;
  email?: string;
  profilePhotoUrl?: string;
  role: 'Owner' | 'Member';
  joinedAt: string;
}

export interface MyHubDto {
  id: number;
  name: string;
  description: string;
  offerId: number;
  offerTitle: string;
  offerImageUrl: string;
  lastMessage: string;
  lastMessageSender: string;
  lastActivityTime: string;
  unreadCount: number;
  members: number;
  maxMembers: number;
  status: string;
  isOwner: boolean;
}

export interface CreateHubDto {
  name: string;
  description: string;
  offerId: number;
  maxMembers: number;
}

export interface HubMessageDto {
  id: number;
  hubId: number;
  senderId: number;
  senderName: string;
  senderAvatar: string;
  message: string;
  sentAt: string;
  isRead: boolean;
}
