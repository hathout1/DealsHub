import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  FeedOfferDto,
  FeedOfferDetailDto,
  FeedCategoryDto,
  FeedGovernorateDto,
  FeedParams,
  PaginatedResult,
} from '../models/feed.dto';

/**
 * FeedService - For GUEST/Public browsing
 * No authentication required for these endpoints
 *
 * Endpoints:
 * - GET /api/feed - Paginated offers for guests
 * - GET /api/feed/categories - Categories with offer counts
 * - GET /api/feed/governorates - Governorates with offer counts
 * - GET /api/feed/offers/{id} - Single offer preview
 */
@Injectable({ providedIn: 'root' })
export class FeedService {
  private readonly API_URL = `${environment.apiUrl}/feed`;
  private readonly http = inject(HttpClient);

  /**
   * GET /api/feed
   * Get paginated trending offers for guest users
   *
   * @param params - Filter and pagination params
   * @returns Paginated list of feed offers
   */
  getFeed(params?: FeedParams): Observable<PaginatedResult<FeedOfferDto>> {
    let httpParams = new HttpParams();

    if (params) {
      if (params.pageNumber)
        httpParams = httpParams.set('pageNumber', params.pageNumber.toString());
      if (params.pageSize) httpParams = httpParams.set('pageSize', params.pageSize.toString());
      if (params.categoryId)
        httpParams = httpParams.set('categoryId', params.categoryId.toString());
      if (params.governorateId)
        httpParams = httpParams.set('governorateId', params.governorateId.toString());
      if (params.searchTerm) httpParams = httpParams.set('searchTerm', params.searchTerm);
      if (params.sortBy) httpParams = httpParams.set('sortBy', params.sortBy);
      if (params.minPrice !== undefined)
        httpParams = httpParams.set('minPrice', params.minPrice.toString());
      if (params.maxPrice !== undefined)
        httpParams = httpParams.set('maxPrice', params.maxPrice.toString());
    }

    return this.http.get<PaginatedResult<FeedOfferDto>>(this.API_URL, { params: httpParams });
  }

  /**
   * GET /api/feed/categories
   * Get all categories with active offer counts
   * Used for category filter chips
   *
   * @returns List of categories with offer counts
   */
  getCategories(): Observable<FeedCategoryDto[]> {
    return this.http.get<FeedCategoryDto[]>(`${this.API_URL}/categories`);
  }

  /**
   * GET /api/feed/governorates
   * Get all governorates with offer counts
   * Used for location filter dropdown
   *
   * @returns List of governorates with offer counts
   */
  getGovernorates(): Observable<FeedGovernorateDto[]> {
    return this.http.get<FeedGovernorateDto[]>(`${this.API_URL}/governorates`);
  }

  /**
   * GET /api/feed/offers/{id}
   * Get single offer preview for guests (limited info, no creator details)
   *
   * @param id - Offer ID
   * @returns Feed offer detail with CTA for login
   */
  getOfferPreview(id: number): Observable<FeedOfferDetailDto> {
    return this.http.get<FeedOfferDetailDto>(`${this.API_URL}/offers/${id}`);
  }
}
