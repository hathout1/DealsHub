// ==================== OFFER DTOs ====================
// These are for AUTHENTICATED users - full information

import { PaginatedResult } from './feed.dto';

// Re-export PaginatedResult for convenience
export type { PaginatedResult };

/**
 * Offer status enum
 */
export type OfferStatus = 'PendingApproval' | 'Active' | 'Expired' | 'Rejected' | 'Inactive';

/**
 * Base Offer DTO - full info for authenticated users
 * Used by: GET /api/offers, GET /api/offers/my-offers
 */
export interface OfferDto {
  id: number;
  title: string;
  description: string;
  originalPrice: number;
  discountedPrice: number;
  discountPercentage: number;
  imageUrls: string[];
  categoryId: number;
  categoryName: string;
  merchantName: string;
  hubCount: number;
  createdByUserId: number;
  createdByName: string;
  validFrom: string;
  validUntil: string;
  status: OfferStatus;
  createdAt: string;
  // Additional fields that may be returned
  governorateIds?: number[];
  governorateNames?: string[];
  daysLeft?: number;
  minParticipants?: number;
  maxParticipants?: number;
}

/**
 * Featured Offer (same as OfferDetailsDto)
 * Used by: GET /api/offers/featured
 */
export interface FeaturedOfferDto extends OfferDetailsDto {}

/**
 * Trending Offer with hub activity metrics
 * Used by: GET /api/offers/trending
 */
export interface TrendingOfferDto extends OfferDto {
  activeHubCount: number;
  totalParticipants: number;
  governorateIds: number[];
  governorateNames: string[];
  daysLeft: number;
  trendingScore?: number;
  // Backward-compatible properties for existing templates
  location?: string; // Computed from governorateNames[0]
  trend?: string; // e.g., '+12%' or 'New!'
  trendValue?: number; // numeric trend value
  price?: number; // Alias for discountedPrice
  imageUrl?: string; // First image from imageUrls
  spotsLeft?: number; // Computed from max - current participants
  totalSpots?: number; // Alias for maxParticipants
}

/**
 * Full Offer Details with creator info and terms
 * Used by: GET /api/offers/{id}
 */
export interface OfferDetailsDto extends OfferDto {
  merchantContactInfo: string;
  termsAndConditions: string;
  governorates: { id: number; name: string }[];
  cities?: { id: number; name: string; nameEn?: string }[];
  cityIds?: number[];
  createdBy: {
    id: number;
    fullName: string;
    profilePhotoUrl: string;
  };
  minParticipants: number;
  maxParticipants?: number;
  activeHubCount?: number;
  totalParticipants?: number;
}

// ==================== REQUEST DTOs ====================

/**
 * Create Offer Request - JSON body
 * Used by: POST /api/offers
 */
export interface CreateOfferRequest {
  title: string;
  description: string;
  originalPrice: number;
  discountedPrice: number;
  categoryId: number;
  merchantName: string;
  merchantContactInfo?: string;
  termsAndConditions?: string;
  validFrom: string;
  validUntil: string;
  governorateIds: number[];
  cityIds: number[];
  imageUrls?: string[];
  minParticipants?: number;
  maxParticipants?: number;
}

/**
 * Update Offer Request - partial update
 * Used by: PUT /api/offers/{id}
 */
export interface UpdateOfferRequest {
  title?: string;
  description?: string;
  originalPrice?: number;
  discountedPrice?: number;
  categoryId?: number;
  merchantName?: string;
  merchantContactInfo?: string;
  termsAndConditions?: string;
  validFrom?: string;
  validUntil?: string;
  governorateIds?: number[];
  cityIds?: number[];
  imageUrls?: string[];
  minParticipants?: number;
  maxParticipants?: number;
}

/**
 * Offer Search/Filter parameters
 * Used by: GET /api/offers, GET /api/offers/search
 */
export interface OfferFilterParams {
  pageNumber?: number;
  pageSize?: number;
  categoryId?: number;
  governorateId?: number;
  cityId?: number;
  isActive?: boolean;
  status?: OfferStatus;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
  // Search specific
  q?: string;
  searchTerm?: string;
  minPrice?: number;
  maxPrice?: number;
  minParticipants?: number;
  hasActiveHub?: boolean;
  expiringWithinDays?: number;
}

/**
 * My Offers filter parameters
 * Used by: GET /api/offers/my-offers
 */
export interface MyOffersParams {
  pageNumber?: number;
  pageSize?: number;
  status?: OfferStatus;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

// ==================== LEGACY SUPPORT ====================
// Keep these for backward compatibility with existing components

/**
 * @deprecated Use CreateOfferRequest with FormData instead
 */
export interface CreateOfferDto {
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  categoryId: number;
  governorateId: number;
  cityId: number;
  totalSpots: number;
  expirationDays: number;
  image: File;
  additionalImages?: File[];
}

/**
 * @deprecated Use OfferDetailsDto instead
 */
export interface CreateOfferResponse {
  success: boolean;
  message: string;
  offerId: number;
  offer: OfferDetailsDto;
}

/**
 * @deprecated Use OfferDto with status filter instead
 */
export interface MyOfferDto {
  id: number;
  title: string;
  imageUrl: string;
  price: number;
  spotsLeft: number;
  totalSpots: number;
  activeHubsCount: number;
  status: 'Active' | 'Expired' | 'Completed' | 'PendingApproval' | 'Rejected';
  expiresAt: string;
  createdAt: string;
}
