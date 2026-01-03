export interface UserProfileDto {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  phoneNumber: string;
  governorateId: number;
  governorateName: string;
  cityId: number;
  cityName: string;
  profilePhotoUrl: string;
  role: string;
  emailConfirmed: boolean;
  bio?: string;
  hubsCount: number;
  offersCount: number;
  createdAt: string;
}

export interface UpdateProfileDto {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  governorateId?: number;
  cityId?: number;
  bio?: string;
}

export interface UserStatsDto {
  offersCount: number;
  hubsCount: number;
  joinDate: string;
}

export interface UserPreferencesDto {
  emailNotifications: boolean;
  pushNotifications: boolean;
  smsNotifications: boolean;
  newOffersAlert: boolean;
  hubActivityAlert: boolean;
  priceDropAlert: boolean;
  preferredCategoryIds: number[];
}

export interface UpdatePreferencesDto {
  emailNotifications?: boolean;
  pushNotifications?: boolean;
  smsNotifications?: boolean;
  newOffersAlert?: boolean;
  hubActivityAlert?: boolean;
  priceDropAlert?: boolean;
  preferredCategoryIds?: number[];
}

export interface UserSubscriptionDto {
  planType: 'Free' | 'Premium' | 'Enterprise';
  isActive: boolean;
  startDate: string;
  endDate: string;
  autoRenew: boolean;
  price: number;
}

export interface SubscriptionHistoryItemDto {
  id: number;
  planType: string;
  startDate: string;
  endDate: string;
  amount: number;
  status: 'Active' | 'Expired' | 'Cancelled';
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}
