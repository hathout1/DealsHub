export interface MeDto {
  id: string;
  email: string;
  name?: string;
}
export interface LoginResponseDto {
  accessToken: string;
  refreshToken: string;
  expiresAt: number | string;
  user: { id: string; email: string; name?: string; roles?: string[] };
}

export interface RegisterDto {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
  phoneNumber?: string;
  governorateId?: number;
  cityId?: number;
}

export interface UserProfileDto {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  phoneNumber: string;
  governorateId: number;
  governorateName: string;
  cityId: number;
  cityName: string;
  profilePhotoUrl: string | null;
  hubsCount: number;
  offersCount: number;
  createdAt: string;
}

export interface UpdateProfileDto {
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  governorateId: number;
  cityId: number;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}
