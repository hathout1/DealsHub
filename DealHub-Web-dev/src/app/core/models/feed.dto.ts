// ==================== FEED DTOs ====================
// These are for GUEST users - limited information (no auth required)

/**
 * Feed offer for guest browsing - limited info
 * Used by: GET /api/feed
 */
export interface FeedOfferDto {
  id: number;
  title: string;
  description: string;
  thumbnailUrl: string;
  imageUrls?: string[];
  originalPrice: number;
  discountedPrice: number;
  discountPercentage: number;
  categoryId: number;
  categoryName: string;
  location: string;
  merchantName: string;
  expiresAt: string;
  daysLeft: number;
  isExpiringSoon: boolean;
  hubCount: number;
  totalParticipants: number;
  trendingScore: number;
  createdAt: string;
}

/**
 * Feed offer detail for guest preview - no creator info
 * Used by: GET /api/feed/offers/{id}
 */
export interface FeedOfferDetailDto {
  id: number;
  title: string;
  description: string;
  imageUrls: string[];
  originalPrice: number;
  discountedPrice: number;
  discountPercentage: number;
  categoryId: number;
  categoryName: string;
  governorateIds: number[];
  governorateNames: string[];
  merchantName: string;
  termsAndConditions?: string;
  validFrom: string;
  validUntil: string;
  daysLeft: number;
  activeHubCount: number;
  totalParticipants: number;
  minParticipants: number;
  maxParticipants?: number;
  callToAction: string;
}

/**
 * Category for filter chips
 * Used by: GET /api/feed/categories
 */
export interface FeedCategoryDto {
  id: number;
  name: string;
  nameAr?: string;
  iconUrl?: string;
  offerCount: number;
}

/**
 * Governorate for location filter
 * Used by: GET /api/feed/governorates
 */
export interface FeedGovernorateDto {
  id: number;
  name: string;
  nameAr?: string;
  offerCount: number;
}

/**
 * Feed query parameters
 */
export interface FeedParams {
  pageNumber?: number;
  pageSize?: number;
  categoryId?: number;
  governorateId?: number;
  searchTerm?: string;
  sortBy?: string;
  minPrice?: number;
  maxPrice?: number;
}

/**
 * Paginated result wrapper
 */
export interface PaginatedResult<T> {
  items: T[];
  totalCount: number;
  pageNumber: number;
  pageSize: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}
