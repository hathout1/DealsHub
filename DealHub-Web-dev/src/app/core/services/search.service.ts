import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PaginatedResult } from '../models/pagination';
import { OfferDto } from '../models/offer.dto';
import { HubDto } from '../models/hub.dto';
import { SearchResultDto } from '../models/search.dto';

@Injectable({ providedIn: 'root' })
export class SearchService {
  constructor(private http: HttpClient) {}

  /**
   * Search offers with filters
   * GET /api/Search/offers?query={query}&category=&governorate=&city=&minPrice=&maxPrice=&page=1&pageSize=10
   */
  searchOffers(
    query: string,
    filters?: {
      category?: string;
      governorate?: string;
      city?: string;
      minPrice?: number;
      maxPrice?: number;
      page?: number;
      pageSize?: number;
    }
  ): Observable<PaginatedResult<OfferDto>> {
    let params = new HttpParams().set('query', query);

    if (filters) {
      if (filters.category) params = params.set('category', filters.category);
      if (filters.governorate) params = params.set('governorate', filters.governorate);
      if (filters.city) params = params.set('city', filters.city);
      if (filters.minPrice !== undefined)
        params = params.set('minPrice', filters.minPrice.toString());
      if (filters.maxPrice !== undefined)
        params = params.set('maxPrice', filters.maxPrice.toString());
      if (filters.page) params = params.set('page', filters.page.toString());
      if (filters.pageSize) params = params.set('pageSize', filters.pageSize.toString());
    }

    return this.http.get<PaginatedResult<OfferDto>>('/api/Search/offers', { params });
  }

  /**
   * Search hubs
   * GET /api/Search/hubs?query={query}&offerId=&status=&page=1&pageSize=10
   */
  searchHubs(
    query: string,
    offerId?: number,
    status?: string,
    page: number = 1,
    pageSize: number = 10
  ): Observable<PaginatedResult<HubDto>> {
    let params = new HttpParams()
      .set('query', query)
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    if (offerId) params = params.set('offerId', offerId.toString());
    if (status) params = params.set('status', status);

    return this.http.get<PaginatedResult<HubDto>>('/api/Search/hubs', { params });
  }

  /**
   * Global search across offers, hubs, and users
   * GET /api/Search/global?query={query}&type=All&page=1&pageSize=10
   */
  globalSearch(
    query: string,
    type: 'All' | 'Offers' | 'Hubs' | 'Users' = 'All',
    page: number = 1,
    pageSize: number = 10
  ): Observable<SearchResultDto> {
    const params = new HttpParams()
      .set('query', query)
      .set('type', type)
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    return this.http.get<SearchResultDto>('/api/Search/global', { params });
  }
}
