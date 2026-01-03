import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PaginatedResult } from '../../../core/models/pagination';
import { OfferDto, TrendingOfferDto } from '../../../core/models/offer.dto';
import { environment } from '../../../../environments/environment';

export interface OffersQuery {
  searchTerm?: string;
  categoryId?: string;
  governorateId?: string;
  minDiscount?: number;
  maxDiscount?: number;
  minPrice?: number;
  maxPrice?: number;
  isActive?: boolean;
  pageNumber?: number;
  pageSize?: number;
  sortBy?: string;
  sortDirection?: 'asc' | 'desc';
}

@Injectable({ providedIn: 'root' })
export class OffersApi {
  private readonly baseUrl = `${environment.apiUrl}/offers`;

  constructor(private http: HttpClient) {}

  list(query: OffersQuery): Observable<PaginatedResult<OfferDto>> {
    let params = new HttpParams();
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') params = params.set(k, String(v));
    });
    return this.http.get<PaginatedResult<OfferDto>>(this.baseUrl, { params });
  }

  /**
   * Create new offer with multipart/form-data
   * POST /api/offers/formdata
   * Authorization: Bearer {token}
   */
  createOffer(dto: {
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
  }): Observable<any> {
    const formData = new FormData();

    // Append text fields
    formData.append('title', dto.title);
    formData.append('description', dto.description);
    formData.append('price', dto.price.toString());
    if (dto.originalPrice) {
      formData.append('originalPrice', dto.originalPrice.toString());
    }
    formData.append('categoryId', dto.categoryId.toString());
    formData.append('governorateId', dto.governorateId.toString());
    formData.append('cityId', dto.cityId.toString());
    formData.append('totalSpots', dto.totalSpots.toString());
    formData.append('expirationDays', dto.expirationDays.toString());

    // Append main image (required)
    formData.append('image', dto.image, dto.image.name);

    // Append additional images (optional, max 5)
    if (dto.additionalImages && dto.additionalImages.length > 0) {
      dto.additionalImages.slice(0, 5).forEach((file, index) => {
        formData.append('additionalImages', file, file.name);
      });
    }

    return this.http.post<any>(`${this.baseUrl}/formdata`, formData);
  }

  getById(id: string): Observable<OfferDto> {
    return this.http.get<OfferDto>(`${this.baseUrl}/${id}`);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  /**
   * Fetch trending offers with customizable limit
   * GET /api/offers/trending?limit={limit}
   *
   * @param limit - Maximum number of trending offers to return (default: 10, min: 1, max: 50)
   * @returns Observable<TrendingOfferDto[]> - Array of trending offers sorted by trend value
   *
   * @description
   * This endpoint retrieves the most trending offers based on activity, popularity, or growth metrics.
   * Each offer includes trend indicators (percentage and value) to show momentum.
   *
   * Response format:
   * [
   *   {
   *     id: 1,
   *     title: "iPhone 15 Pro Group Buy",
   *     location: "San Francisco, CA",
   *     trend: "+45%",
   *     trendValue: 45,
   *     price: 999,
   *     imageUrl: "https://example.com/offers/iphone15.jpg",
   *     spotsLeft: 3,
   *     totalSpots: 10
   *   }
   * ]
   *
   * Error scenarios:
   * - 400: Invalid limit parameter (not a number, out of range)
   * - 401: Unauthorized (if authentication required)
   * - 500: Server error (database unavailable, processing error)
   * - Network errors: No internet connection, timeout
   *
   * @example
   * // Basic usage with default limit (10)
   * this.offersApi.getTrendingOffers().subscribe({
   *   next: (offers) => console.log('Trending offers:', offers),
   *   error: (error) => console.error('Failed to load trending offers:', error)
   * });
   *
   * @example
   * // Custom limit with error handling
   * this.offersApi.getTrendingOffers(5).subscribe({
   *   next: (offers) => {
   *     this.trendingOffers = offers;
   *     this.showTrendIndicators(offers);
   *   },
   *   error: (error) => {
   *     this.errorMessage = 'Unable to load trending offers. Please try again.';
   *     this.logError(error);
   *   }
   * });
   */
  getTrendingOffers(limit: number = 10): Observable<TrendingOfferDto[]> {
    // Validate limit parameter (1-50 range)
    const validatedLimit = Math.max(1, Math.min(50, Math.floor(limit)));

    // Build query parameters
    const params = new HttpParams().set('limit', validatedLimit.toString());

    // Make HTTP GET request
    // Note: 404 errors are handled gracefully by the global error interceptor
    // which returns an empty array for pending backend endpoints
    return this.http.get<TrendingOfferDto[]>(`${this.baseUrl}/trending`, { params });
  }
}
