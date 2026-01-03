import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PaginatedResult } from '../../../core/models/pagination';
import {
  HubDto,
  MyHubDto,
  CreateHubDto,
  HubMember,
  HubMessageDto,
} from '../../../core/models/hub.dto';
import { environment } from '../../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class HubsService {
  private readonly baseUrl = `${environment.apiUrl}/hubs`;

  constructor(private http: HttpClient) {}

  /**
   * Get all hubs with filters and pagination
   * GET /api/Hubs?pageNumber=1&pageSize=10&offerId={offerId}&status={status}
   */
  getHubs(
    page: number = 1,
    pageSize: number = 10,
    offerId?: number,
    status?: string
  ): Observable<PaginatedResult<HubDto>> {
    let params = new HttpParams()
      .set('pageNumber', page.toString())
      .set('pageSize', pageSize.toString());

    if (offerId) params = params.set('offerId', offerId.toString());
    if (status) params = params.set('status', status);

    return this.http.get<PaginatedResult<HubDto>>(this.baseUrl, { params });
  }

  /**
   * Get single hub details by hubCode
   * GET /api/hubs/{hubCode}
   */
  getHubById(hubCode: string | number): Observable<HubDto> {
    return this.http.get<HubDto>(`${this.baseUrl}/${hubCode}`);
  }

  /**
   * Get all hubs for a specific offer
   * GET /api/hubs?offerId={offerId}
   */
  getHubsByOffer(offerId: number): Observable<PaginatedResult<HubDto>> {
    const params = new HttpParams().set('offerId', offerId.toString());
    return this.http.get<PaginatedResult<HubDto>>(this.baseUrl, { params });
  }

  /**
   * Get current user's hubs (for sidebar navigation and My Hubs page)
   * GET /api/hubs/my-hubs?page=1&pageSize=20&offerId={offerId}&governorateId={governorateId}&cityId={cityId}
   */
  getMyHubs(filters?: {
    page?: number;
    pageSize?: number;
    offerId?: number;
    governorateId?: number;
    cityId?: number;
  }): Observable<PaginatedResult<MyHubDto>> {
    let params = new HttpParams()
      .set('page', (filters?.page || 1).toString())
      .set('pageSize', (filters?.pageSize || 20).toString());

    if (filters?.offerId) params = params.set('offerId', filters.offerId.toString());
    if (filters?.governorateId)
      params = params.set('governorateId', filters.governorateId.toString());
    if (filters?.cityId) params = params.set('cityId', filters.cityId.toString());

    return this.http.get<PaginatedResult<MyHubDto>>(`${this.baseUrl}/my-hubs`, {
      params,
    });
  }

  /**
   * Create a new hub
   * POST /api/hubs
   */
  createHub(hub: CreateHubDto): Observable<HubDto> {
    return this.http.post<HubDto>(this.baseUrl, hub);
  }

  /**
   * Update an existing hub (owner only)
   * PUT /api/hubs/{hubCode}
   */
  updateHub(hubCode: string, hub: Partial<CreateHubDto>): Observable<HubDto> {
    return this.http.put<HubDto>(`${this.baseUrl}/${hubCode}`, hub);
  }

  /**
   * Delete a hub (owner only)
   * DELETE /api/hubs/{hubCode}
   */
  deleteHub(hubCode: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${hubCode}`);
  }

  /**
   * Join a hub (sends join request if approval required)
   * POST /api/hubs/{hubCode}/join
   */
  joinHub(
    hubCode: string
  ): Observable<{ success: boolean; message: string; requiresApproval: boolean }> {
    return this.http.post<any>(`${this.baseUrl}/${hubCode}/join`, {});
  }

  /**
   * Leave a hub
   * POST /api/hubs/{hubCode}/leave
   */
  leaveHub(hubCode: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${hubCode}/leave`, {});
  }

  /**
   * Get all participants of a hub
   * GET /api/hubs/{hubCode}/participants
   */
  getHubMembers(hubCode: string): Observable<HubMember[]> {
    return this.http.get<HubMember[]>(`${this.baseUrl}/${hubCode}/participants`);
  }

  /**
   * Get chat message history for a hub
   * GET /api/hubs/{hubCode}/messages?page=1&pageSize=50
   */
  getHubMessages(
    hubCode: string,
    page: number = 1,
    pageSize: number = 50
  ): Observable<PaginatedResult<HubMessageDto>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());
    return this.http.get<PaginatedResult<HubMessageDto>>(`${this.baseUrl}/${hubCode}/messages`, {
      params,
    });
  }

  /**
   * Send a message to a hub (REST fallback for SignalR)
   * POST /api/hubs/{hubCode}/messages
   */
  sendMessage(hubCode: string, message: string): Observable<HubMessageDto> {
    return this.http.post<HubMessageDto>(`${this.baseUrl}/${hubCode}/messages`, {
      messageText: message,
      messageType: 'Text',
    });
  }
}
