import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PaginatedResult } from '../../../core/models/feed.dto';
import {
  OfferDto,
  FeaturedOfferDto,
  TrendingOfferDto,
  OfferDetailsDto,
  CreateOfferRequest,
  UpdateOfferRequest,
  OfferFilterParams,
  MyOffersParams,
  OfferStatus,
} from '../../../core/models/offer.dto';
import { environment } from '../../../../environments/environment';

/**
 * OffersService - Handles authenticated offer operations
 *
 * Public Endpoints (no auth):
 * - GET /api/offers - Get paginated offers with filters
 * - GET /api/offers/featured - Get featured offer
 * - GET /api/offers/trending - Get trending offers
 * - GET /api/offers/search - Search offers
 * - GET /api/offers/{id} - Get offer details
 *
 * Authenticated Endpoints:
 * - GET /api/offers/my-offers - Get current user's offers
 * - POST /api/Offers - Create offer (JSON)
 * - POST /api/Offers/form-data - Create offer with images
 * - PUT /api/Offers/{id} - Update offer
 * - DELETE /api/Offers/{id} - Delete offer
 */
@Injectable({ providedIn: 'root' })
export class OffersService {
  private readonly http = inject(HttpClient);
  // Backend is case-sensitive: use capitalized "Offers" and hyphenated form-data endpoints
  private readonly apiUrl = `${environment.apiUrl}/Offers`;

  // ==================== PUBLIC ENDPOINTS ====================

  /**
   * Get paginated offers with optional filters
   * GET /api/offers
   */
  getOffers(params?: OfferFilterParams): Observable<PaginatedResult<OfferDto>> {
    let httpParams = new HttpParams();

    if (params) {
      if (params.pageNumber)
        httpParams = httpParams.set('pageNumber', params.pageNumber.toString());
      if (params.pageSize) httpParams = httpParams.set('pageSize', params.pageSize.toString());
      if (params.categoryId)
        httpParams = httpParams.set('categoryId', params.categoryId.toString());
      if (params.governorateId)
        httpParams = httpParams.set('governorateId', params.governorateId.toString());
      if (params.cityId) httpParams = httpParams.set('cityId', params.cityId.toString());
      if (params.isActive !== undefined)
        httpParams = httpParams.set('isActive', params.isActive.toString());
      if (params.status) httpParams = httpParams.set('status', params.status);
      if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
      if (params.sortDirection) httpParams = httpParams.set('sortDirection', params.sortDirection);
      if (params.minPrice !== undefined)
        httpParams = httpParams.set('minPrice', params.minPrice.toString());
      if (params.maxPrice !== undefined)
        httpParams = httpParams.set('maxPrice', params.maxPrice.toString());
    }

    return this.http.get<PaginatedResult<OfferDto>>(this.apiUrl, { params: httpParams });
  }

  /**
   * Get the featured offer for homepage hero card
   * GET /api/offers/featured
   */
  getFeaturedOffer(): Observable<FeaturedOfferDto> {
    return this.http.get<FeaturedOfferDto>(`${this.apiUrl}/featured`);
  }

  /**
   * Get trending offers with activity metrics
   * GET /api/offers/trending?limit=10
   */
  getTrendingOffers(limit: number = 10): Observable<TrendingOfferDto[]> {
    const params = new HttpParams().set('limit', limit.toString());
    return this.http.get<TrendingOfferDto[]>(`${this.apiUrl}/trending`, { params });
  }

  /**
   * Search offers with query
   * GET /api/offers/search
   */
  searchOffers(params: OfferFilterParams): Observable<PaginatedResult<OfferDto>> {
    let httpParams = new HttpParams();

    if (params.q) httpParams = httpParams.set('q', params.q);
    if (params.searchTerm) httpParams = httpParams.set('searchTerm', params.searchTerm);
    if (params.pageNumber) httpParams = httpParams.set('pageNumber', params.pageNumber.toString());
    if (params.pageSize) httpParams = httpParams.set('pageSize', params.pageSize.toString());
    if (params.categoryId) httpParams = httpParams.set('categoryId', params.categoryId.toString());
    if (params.governorateId)
      httpParams = httpParams.set('governorateId', params.governorateId.toString());
    if (params.minPrice !== undefined)
      httpParams = httpParams.set('minPrice', params.minPrice.toString());
    if (params.maxPrice !== undefined)
      httpParams = httpParams.set('maxPrice', params.maxPrice.toString());
    if (params.minParticipants !== undefined)
      httpParams = httpParams.set('minParticipants', params.minParticipants.toString());
    if (params.hasActiveHub !== undefined)
      httpParams = httpParams.set('hasActiveHub', params.hasActiveHub.toString());
    if (params.expiringWithinDays !== undefined)
      httpParams = httpParams.set('expiringWithinDays', params.expiringWithinDays.toString());
    if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
    if (params.sortDirection) httpParams = httpParams.set('sortDirection', params.sortDirection);

    return this.http.get<PaginatedResult<OfferDto>>(`${this.apiUrl}/search`, {
      params: httpParams,
    });
  }

  /**
   * Get single offer details by ID
   * GET /api/offers/{id}
   */
  getOfferById(id: number): Observable<OfferDetailsDto> {
    return this.http.get<OfferDetailsDto>(`${this.apiUrl}/${id}`);
  }

  // ==================== AUTHENTICATED ENDPOINTS ====================

  /**
   * Get current user's created offers
   * GET /api/offers/my-offers
   * Requires: Bearer token
   */
  getMyOffers(params?: MyOffersParams): Observable<PaginatedResult<OfferDto>> {
    let httpParams = new HttpParams();

    if (params) {
      if (params.pageNumber)
        httpParams = httpParams.set('pageNumber', params.pageNumber.toString());
      if (params.pageSize) httpParams = httpParams.set('pageSize', params.pageSize.toString());
      if (params.status) httpParams = httpParams.set('status', params.status);
      if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
      if (params.sortDirection) httpParams = httpParams.set('sortDirection', params.sortDirection);
    }

    return this.http.get<PaginatedResult<OfferDto>>(`${this.apiUrl}/my-offers`, {
      params: httpParams,
    });
  }

  /**
   * Create a new offer (JSON body, no images)
   * POST /api/offers
   * Requires: Bearer token
   */
  createOffer(offer: CreateOfferRequest): Observable<OfferDetailsDto> {
    return this.http.post<OfferDetailsDto>(this.apiUrl, offer);
  }

  /**
   * Create a new offer with images (multipart/form-data)
   * POST /api/offers/formdata (lowercase, no hyphen)
   * Requires: Bearer token
   *
   * FormData fields:
   * - Title, Description, OriginalPrice, DiscountedPrice
   * - CategoryId, MerchantName, MerchantContactInfo (optional)
   * - TermsAndConditions (optional), ValidFrom, ValidUntil
   * - GovernorateIds (array), MinParticipants (optional), MaxParticipants (optional)
   * - Files (images, max 5, each max 5MB, jpg/jpeg/png/gif/webp)
   */
  createOfferWithImages(formData: FormData): Observable<OfferDetailsDto> {
    // POST /api/offers/form-data (backend expects hyphen)
    return this.http.post<OfferDetailsDto>(`${this.apiUrl}/form-data`, formData);
  }

  /**
   * Update an existing offer
   * PUT /api/offers/{id}
   * Requires: Bearer token + ownership
   * Note: Editing resets status to PendingApproval
   */
  updateOffer(id: number, offer: UpdateOfferRequest): Observable<OfferDetailsDto> {
    return this.http.put<OfferDetailsDto>(`${this.apiUrl}/${id}`, offer);
  }

  /**
   * Delete an offer
   * DELETE /api/offers/{id}
   * Requires: Bearer token + ownership
   * Note: Cannot delete if offer has active hubs
   */
  deleteOffer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  // ==================== HELPER METHODS ====================

  /**
   * Build FormData for offer creation with images
   * Matches backend CreateOfferFormDto exactly:
   * - Title, Description, OriginalPrice, DiscountedPrice
   * - CategoryId, MerchantName, MerchantContactInfo, TermsAndConditions
   * - ValidFrom, ValidUntil, GovernorateIds[], CityIds[], Files[]
   */
  buildOfferFormData(offer: CreateOfferRequest, images: File[]): FormData {
    const formData = new FormData();

    // Required fields - PascalCase as backend expects
    formData.append('Title', offer.title);
    formData.append('Description', offer.description);
    formData.append('OriginalPrice', offer.originalPrice.toString());
    formData.append('DiscountedPrice', offer.discountedPrice.toString());
    formData.append('CategoryId', offer.categoryId.toString());
    formData.append('MerchantName', offer.merchantName);
    formData.append('ValidFrom', offer.validFrom);
    formData.append('ValidUntil', offer.validUntil);

    // Array of governorate IDs - backend expects GovernorateIds[]
    offer.governorateIds.forEach((id, index) => {
      formData.append(`GovernorateIds[${index}]`, id.toString());
    });

    // Array of city IDs - backend expects CityIds[]
    if (offer.cityIds && offer.cityIds.length > 0) {
      offer.cityIds.forEach((id, index) => {
        formData.append(`CityIds[${index}]`, id.toString());
      });
    }

    // Optional fields
    if (offer.merchantContactInfo) {
      formData.append('MerchantContactInfo', offer.merchantContactInfo);
    }
    if (offer.termsAndConditions) {
      formData.append('TermsAndConditions', offer.termsAndConditions);
    }
    if (offer.minParticipants !== undefined) {
      formData.append('MinParticipants', offer.minParticipants.toString());
    }
    if (offer.maxParticipants !== undefined) {
      formData.append('MaxParticipants', offer.maxParticipants.toString());
    }

    // Images - backend expects 'Files' field name
    images.slice(0, 5).forEach((image) => {
      formData.append('Files', image, image.name);
    });

    console.log('🖼️ FormData built with', images.length, 'image(s) using field name "Files"');

    return formData;
  }

  /**
   * Get status badge color for UI
   */
  getStatusColor(status: OfferStatus): string {
    const colors: Record<OfferStatus, string> = {
      PendingApproval: 'bg-yellow-100 text-yellow-800',
      Active: 'bg-green-100 text-green-800',
      Expired: 'bg-gray-100 text-gray-800',
      Rejected: 'bg-red-100 text-red-800',
      Inactive: 'bg-gray-100 text-gray-600',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  }

  /**
   * Calculate days left until expiration
   */
  calculateDaysLeft(validUntil: string): number {
    const expirationDate = new Date(validUntil);
    const today = new Date();
    const diffTime = expirationDate.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return Math.max(0, diffDays);
  }

  // ==================== LEGACY SUPPORT ====================
  // These methods maintain backward compatibility with existing components

  /**
   * @deprecated Use getOffers() instead
   */
  getAllOffers(
    page: number = 1,
    pageSize: number = 10,
    category?: string,
    city?: string,
    governorate?: string,
    sortBy?: string,
    minPrice?: number,
    maxPrice?: number
  ): Observable<PaginatedResult<OfferDto>> {
    const params: OfferFilterParams = {
      pageNumber: page,
      pageSize: pageSize,
      sortBy: sortBy,
      minPrice: minPrice,
      maxPrice: maxPrice,
    };
    // Note: Legacy used string names, new API uses IDs
    return this.getOffers(params);
  }
}
