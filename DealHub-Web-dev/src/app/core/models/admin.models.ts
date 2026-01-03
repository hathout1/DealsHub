// ==================== ADMIN DASHBOARD ====================
export interface AdminDashboard {
  totalUsers: number;
  activeUsers: number;
  suspendedUsers: number;
  newUsersToday: number;
  newUsersThisWeek: number;
  newUsersThisMonth: number;
  totalOffers: number;
  activeOffers: number;
  draftOffers: number; // PendingApproval count
  expiredOffers: number;
  totalHubs: number;
  activeHubs: number;
  completedHubs: number;
  cancelledHubs: number;
  totalCategories: number;
  activeCategories: number;
}

// ==================== ADMIN USER ====================
export type UserStatus = 'Active' | 'Suspended' | 'Deleted' | 'Inactive';
export type UserRole = 'Admin' | 'User';

export interface AdminUserDto {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role: UserRole;
  status: UserStatus;
  emailConfirmed: boolean;
  governorateId?: number;
  governorateName?: string;
  cityId?: number;
  cityName?: string;
  phoneNumber?: string;
  profileImageUrl?: string;
  subscriptionTier?: string;
  lastLoginAt?: string | null;
  lastOfferCreatedAt?: string | null;
  createdAt?: string;
  totalOffers?: number;
  totalHubs?: number;
  // Aliases for backward compatibility
  offersCount?: number;
  hubsCount?: number;
}

export interface AdminUserActivity {
  id: number;
  userId: number;
  action: string;
  description: string;
  timestamp: string;
  metadata?: Record<string, unknown>;
}

export interface ChangeUserStatusRequest {
  status: UserStatus;
  reason?: string;
}

export interface SuspendUserRequest {
  reason?: string;
}

// ==================== ADMIN OFFER ====================
export type OfferStatus = 'PendingApproval' | 'Active' | 'Inactive' | 'Expired' | 'Rejected';

export interface AdminOfferDto {
  id: number;
  title: string;
  description: string;
  status: OfferStatus;
  originalPrice: number;
  discountedPrice: number;
  discountPercentage: number;
  merchantName: string;
  merchantContactInfo: string;
  termsAndConditions?: string;
  categoryId: number;
  categoryName?: string;
  imageUrls: string; // comma-separated or single URL
  validFrom: string;
  validUntil: string;
  createdAt: string;
  createdByUserId: number;
  createdByName?: string;
  governorateIds?: number[];
  governorateNames?: string[];
  activeHubsCount?: number;
  rejectionReason?: string;
}

export interface RejectOfferRequest {
  Status?: string; // Required: 'Rejected'
  Reason?: string; // PascalCase for ASP.NET Core
  reason?: string; // Keep lowercase as fallback
}

export interface ChangeOfferStatusRequest {
  status: OfferStatus;
}

// ==================== ADMIN HUB ====================
export type HubStatus = 'Open' | 'InProgress' | 'Completed' | 'Cancelled';

export interface AdminHubDto {
  id: number;
  hubCode: string;
  name: string;
  title?: string; // duplicate for compatibility
  status: HubStatus;
  offerId: number;
  offerTitle: string;
  offerImageUrl?: string;
  ownerId: number;
  ownerName: string;
  ownerEmail?: string;
  participantsCount: number;
  pendingParticipantsCount?: number;
  messagesCount?: number;
  maxParticipants: number;
  currentParticipants?: number;
  meetupLocation?: string;
  meetupDate?: string;
  isPrivate?: boolean;
  createdAt: string;
  completedAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  // Legacy fields (kept for backward compatibility)
  description?: string;
  updatedAt?: string;
}

export interface AdminHubParticipant {
  userId: number;
  fullName: string;
  email: string;
  profileImageUrl?: string;
  role: 'Owner' | 'Member';
  joinedAt: string;
}

export interface AdminHubDetail extends AdminHubDto {
  participants: AdminHubParticipant[];
}

export interface ChangeHubStatusRequest {
  status: HubStatus;
  reason?: string;
}

export interface CancelHubRequest {
  reason?: string;
}

// ==================== ADMIN PENDING HUB REQUEST ====================
export interface AdminPendingRequestDto {
  id: number;
  userId: number;
  userName: string;
  userEmail: string;
  userAvatar: string;
  userProfileImageUrl?: string;
  hubId: number;
  hubCode: string;
  hubTitle: string;
  offerId: number;
  offerTitle: string;
  requestedAt: string;
}

// ==================== ADMIN CATEGORY ====================
export interface AdminCategoryDto {
  id: number;
  name: string;
  nameAr?: string;
  nameEn?: string;
  description?: string;
  icon?: string;
  iconUrl?: string;
  displayOrder: number;
  isActive: boolean;
  offersCount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateCategoryRequest {
  name: string;
  nameAr?: string;
  nameEn?: string;
  description?: string;
  icon?: string;
  iconUrl?: string;
  displayOrder?: number;
  isActive?: boolean;
}

export interface UpdateCategoryRequest {
  name?: string;
  nameAr?: string;
  nameEn?: string;
  description?: string;
  icon?: string;
  iconUrl?: string;
  displayOrder?: number;
  isActive?: boolean;
}

// ==================== PAGINATED RESPONSE ====================
export interface AdminPaginatedResult<T> {
  items: T[];
  total?: number; // Some endpoints use 'total'
  totalCount?: number; // Some endpoints use 'totalCount'
  page?: number; // Some endpoints use 'page'
  pageNumber?: number; // Some endpoints use 'pageNumber'
  pageSize: number;
  totalPages: number;
}

// ==================== API RESPONSE WRAPPERS ====================
export interface AdminApiResponse<T = void> {
  success: boolean;
  message: string;
  data?: T;
}

export interface ApproveOfferResponse {
  message: string;
  offerId: number;
  status: string;
}

export interface RejectOfferResponse {
  message: string;
  offerId: number;
  status: string;
  reason: string;
}

export interface ChangeStatusResponse {
  message: string;
  id?: number;
  userId?: number;
  status: string;
}
