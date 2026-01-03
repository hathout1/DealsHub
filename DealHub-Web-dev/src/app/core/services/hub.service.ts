import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  HubDto,
  HubDetailsDto,
  MyHubDto,
  HubParticipantDto,
  HubMessageDto,
  CreateHubDto,
  UpdateHubDto,
  SendMessageDto,
  InviteUserDto,
  HubJoinResultDto,
  PaginatedResult,
  HubQueryParams,
  MyHubsQueryParams,
} from '../models/hub.models';

/**
 * Hub Service - Complete API Integration
 * All 19 endpoints from Hubs API documentation
 * Base URL: https://localhost:7068/api/hubs
 */
@Injectable({ providedIn: 'root' })
export class HubService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/hubs`;

  // ==================== BROWSE HUBS ====================

  /**
   * GET /api/Hubs
   * Browse all available hubs with filters and pagination
   */
  getHubs(params?: HubQueryParams): Observable<PaginatedResult<HubDto>> {
    let httpParams = new HttpParams();

    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          httpParams = httpParams.set(key, value.toString());
        }
      });
    }

    return this.http.get<PaginatedResult<HubDto>>(this.baseUrl, { params: httpParams });
  }

  /**
   * GET /api/Hubs/search?q={query}
   * Quick search hubs by title or hub code
   */
  searchHubs(
    query: string,
    filters?: {
      offerId?: number;
      governorateId?: number;
      page?: number;
      pageSize?: number;
    }
  ): Observable<PaginatedResult<HubDto>> {
    let params = new HttpParams().set('q', query);

    if (filters) {
      if (filters.offerId) params = params.set('offerId', filters.offerId.toString());
      if (filters.governorateId)
        params = params.set('governorateId', filters.governorateId.toString());
      if (filters.page) params = params.set('page', filters.page.toString());
      if (filters.pageSize) params = params.set('pageSize', filters.pageSize.toString());
    }

    return this.http.get<PaginatedResult<HubDto>>(`${this.baseUrl}/search`, { params });
  }

  /**
   * GET /api/Hubs/my-hubs
   * Get current user's hubs (created or joined) with optional filters
   */
  getMyHubs(filters?: MyHubsQueryParams): Observable<PaginatedResult<MyHubDto>> {
    let params = new HttpParams()
      .set('page', (filters?.page || 1).toString())
      .set('pageSize', (filters?.pageSize || 20).toString());

    if (filters?.offerId) params = params.set('offerId', filters.offerId.toString());
    if (filters?.governorateId)
      params = params.set('governorateId', filters.governorateId.toString());
    if (filters?.cityId) params = params.set('cityId', filters.cityId.toString());

    return this.http.get<PaginatedResult<MyHubDto>>(`${this.baseUrl}/my-hubs`, { params });
  }

  /**
   * GET /api/Hubs/{hubCodeOrId}
   * Get full hub details with participants and recent messages
   * Works with either hubCode (string) or id (number)
   */
  getHubByCode(hubCodeOrId: string | number): Observable<HubDetailsDto> {
    return this.http.get<HubDetailsDto>(`${this.baseUrl}/${hubCodeOrId}`);
  }

  /**
   * GET /api/Hubs/{id}
   * Get full hub details by numeric ID
   */
  getHubById(id: number): Observable<HubDetailsDto> {
    return this.http.get<HubDetailsDto>(`${this.baseUrl}/${id}`);
  }

  // ==================== HUB CRUD ====================

  /**
   * POST /api/Hubs
   * Create a new hub (rate limited: 1 per 24 hours for free users)
   */
  createHub(dto: CreateHubDto): Observable<HubDetailsDto> {
    return this.http.post<HubDetailsDto>(this.baseUrl, dto);
  }

  /**
   * PUT /api/Hubs/{hubCode}
   * Update hub details (owner only)
   */
  updateHub(hubCode: string, dto: UpdateHubDto): Observable<HubDetailsDto> {
    return this.http.put<HubDetailsDto>(`${this.baseUrl}/${hubCode}`, dto);
  }

  /**
   * DELETE /api/Hubs/{hubCode}
   * Delete hub (owner only)
   */
  deleteHub(hubCode: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${hubCode}`);
  }

  // ==================== MEMBERSHIP ====================

  /**
   * POST /api/hubs/{hubCode}/join
   * Join a hub - returns status (Active or Pending for private hubs)
   */
  joinHub(hubCode: string): Observable<HubJoinResultDto> {
    return this.http.post<HubJoinResultDto>(`${this.baseUrl}/${hubCode}/join`, {});
  }

  /**
   * POST /api/Hubs/{hubCode}/leave
   * Leave a hub
   */
  leaveHub(hubCode: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${hubCode}/leave`, {});
  }

  // ==================== PARTICIPANTS ====================

  /**
   * GET /api/Hubs/{hubCode}/participants
   * Get all participants in a hub
   */
  getParticipants(hubCode: string): Observable<HubParticipantDto[]> {
    return this.http.get<HubParticipantDto[]>(`${this.baseUrl}/${hubCode}/participants`);
  }

  /**
   * GET /api/Hubs/{hubCode}/participants/pending
   * Get pending join requests (owner only)
   */
  getPendingParticipants(hubCode: string): Observable<HubParticipantDto[]> {
    return this.http.get<HubParticipantDto[]>(`${this.baseUrl}/${hubCode}/participants/pending`);
  }

  /**
   * POST /api/Hubs/{hubCode}/invite
   * Invite a user to the hub
   */
  inviteUser(hubCode: string, dto: InviteUserDto): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/${hubCode}/invite`, dto);
  }

  /**
   * POST /api/Hubs/{hubCode}/participants/{userId}/approve
   * Approve a pending join request (owner only)
   */
  approveParticipant(hubCode: string, userId: number): Observable<HubParticipantDto> {
    return this.http.post<HubParticipantDto>(
      `${this.baseUrl}/${hubCode}/participants/${userId}/approve`,
      {}
    );
  }

  /**
   * POST /api/Hubs/{hubCode}/participants/{userId}/reject
   * Reject a pending join request (owner only)
   */
  rejectParticipant(
    hubCode: string,
    userId: number,
    reason?: string
  ): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.baseUrl}/${hubCode}/participants/${userId}/reject`,
      reason ? { reason } : {}
    );
  }

  /**
   * POST /api/Hubs/{hubCode}/participants/{userId}/remove
   * Remove a participant from hub (owner only)
   */
  removeParticipant(
    hubCode: string,
    userId: number,
    reason?: string
  ): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.baseUrl}/${hubCode}/participants/${userId}/remove`,
      reason ? { reason } : {}
    );
  }

  // ==================== MESSAGES ====================

  /**
   * GET /api/Hubs/{hubCode}/messages
   * Get hub messages with pagination
   */
  getMessages(
    hubCode: string,
    options?: {
      page?: number;
      pageSize?: number;
      before?: Date;
    }
  ): Observable<PaginatedResult<HubMessageDto>> {
    let params = new HttpParams();

    if (options) {
      if (options.page) params = params.set('page', options.page.toString());
      if (options.pageSize) params = params.set('pageSize', options.pageSize.toString());
      if (options.before) params = params.set('before', options.before.toISOString());
    }

    return this.http.get<PaginatedResult<HubMessageDto>>(`${this.baseUrl}/${hubCode}/messages`, {
      params,
    });
  }

  /**
   * POST /api/Hubs/{hubCode}/messages
   * Send a message in the hub
   */
  sendMessage(hubCode: string, dto: SendMessageDto): Observable<HubMessageDto> {
    return this.http.post<HubMessageDto>(`${this.baseUrl}/${hubCode}/messages`, dto);
  }

  /**
   * PUT /api/Hubs/{hubCode}/messages/{messageId}
   * Edit your own message
   */
  editMessage(hubCode: string, messageId: number, messageText: string): Observable<HubMessageDto> {
    return this.http.put<HubMessageDto>(`${this.baseUrl}/${hubCode}/messages/${messageId}`, {
      messageText,
    });
  }

  /**
   * DELETE /api/Hubs/{hubCode}/messages/{messageId}
   * Delete a message (own or owner)
   */
  deleteMessage(hubCode: string, messageId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${hubCode}/messages/${messageId}`);
  }

  // ==================== LEGACY METHODS (for backward compatibility) ====================

  /**
   * @deprecated Use getHubs() instead
   */
  getAll(params?: any): Observable<PaginatedResult<HubDto>> {
    return this.getHubs(params);
  }

  /**
   * @deprecated Use searchHubs() instead
   */
  search(query: string, filters?: any): Observable<PaginatedResult<HubDto>> {
    return this.searchHubs(query, filters);
  }

  /**
   * @deprecated Use createHub() instead
   */
  create(data: CreateHubDto): Observable<HubDetailsDto> {
    return this.createHub(data);
  }

  /**
   * @deprecated Use updateHub() instead
   */
  update(hubCode: string, data: UpdateHubDto): Observable<HubDetailsDto> {
    return this.updateHub(hubCode, data);
  }

  /**
   * @deprecated Use deleteHub() instead
   */
  delete(hubCode: string): Observable<void> {
    return this.deleteHub(hubCode);
  }

  /**
   * @deprecated Use joinHub() instead
   */
  join(hubCode: string): Observable<HubJoinResultDto> {
    return this.joinHub(hubCode);
  }

  /**
   * @deprecated Use leaveHub() instead
   */
  leave(hubCode: string): Observable<void> {
    return this.leaveHub(hubCode);
  }
}
