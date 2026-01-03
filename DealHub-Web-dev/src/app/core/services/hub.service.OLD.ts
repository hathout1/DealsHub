import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import type {
  HubDto,
  HubDetailsDto,
  MyHubDto,
  HubParticipantDto,
  HubMessageDto,
  CreateHubRequest,
  UpdateHubRequest,
  SendMessageRequest,
  EditMessageRequest,
  InviteUserRequest,
  RejectParticipantRequest,
  RemoveParticipantRequest,
  PaginatedResult,
} from '../models/hub.models';

@Injectable({ providedIn: 'root' })
export class HubService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/hubs`;

  // ============ Hub CRUD ============

  getAll(params?: {
    pageNumber?: number;
    pageSize?: number;
    sortBy?: string;
    sortDirection?: string;
    governorateId?: number;
    offerId?: number;
    status?: number;
  }): Observable<PaginatedResult<HubDto>> {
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

  search(
    query: string,
    filters?: {
      governorateId?: number;
      offerId?: number;
      page?: number;
      pageSize?: number;
    }
  ): Observable<PaginatedResult<HubDto>> {
    let params = new HttpParams().set('q', query);
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          params = params.set(key, value.toString());
        }
      });
    }
    return this.http.get<PaginatedResult<HubDto>>(`${this.baseUrl}/search`, { params });
  }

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
    if (filters?.governorateId) params = params.set('governorateId', filters.governorateId.toString());
    if (filters?.cityId) params = params.set('cityId', filters.cityId.toString());
    
    return this.http.get<PaginatedResult<MyHubDto>>(`${this.baseUrl}/my-hubs`, { params });
  }

  getByCode(hubCode: string): Observable<HubDetailsDto> {
    return this.http.get<HubDetailsDto>(`${this.baseUrl}/${hubCode}`);
  }

  create(data: CreateHubRequest): Observable<HubDetailsDto> {
    return this.http.post<HubDetailsDto>(this.baseUrl, data);
  }

  update(hubCode: string, data: UpdateHubRequest): Observable<HubDetailsDto> {
    return this.http.put<HubDetailsDto>(`${this.baseUrl}/${hubCode}`, data);
  }

  delete(hubCode: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${hubCode}`);
  }

  // ============ Participation ============

  join(hubCode: string): Observable<HubDetailsDto | { message: string; status: string }> {
    return this.http.post<HubDetailsDto | { message: string; status: string }>(
      `${this.baseUrl}/${hubCode}/join`,
      {}
    );
  }

  leave(hubCode: string): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/${hubCode}/leave`, {});
  }

  getParticipants(hubCode: string): Observable<HubParticipantDto[]> {
    return this.http.get<HubParticipantDto[]>(`${this.baseUrl}/${hubCode}/participants`);
  }

  inviteUser(hubCode: string, data: InviteUserRequest): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(`${this.baseUrl}/${hubCode}/invite`, data);
  }

  // ============ Participant Management (Owner) ============

  getPendingRequests(hubCode: string): Observable<HubParticipantDto[]> {
    return this.http.get<HubParticipantDto[]>(`${this.baseUrl}/${hubCode}/participants/pending`);
  }

  approveParticipant(hubCode: string, userId: number): Observable<HubParticipantDto> {
    return this.http.post<HubParticipantDto>(
      `${this.baseUrl}/${hubCode}/participants/${userId}/approve`,
      {}
    );
  }

  rejectParticipant(
    hubCode: string,
    userId: number,
    data?: RejectParticipantRequest
  ): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.baseUrl}/${hubCode}/participants/${userId}/reject`,
      data || {}
    );
  }

  removeParticipant(
    hubCode: string,
    userId: number,
    data?: RemoveParticipantRequest
  ): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.baseUrl}/${hubCode}/participants/${userId}/remove`,
      data || {}
    );
  }

  // ============ Messaging ============

  getMessages(
    hubCode: string,
    page = 1,
    pageSize = 50,
    before?: Date
  ): Observable<PaginatedResult<HubMessageDto>> {
    let params = new HttpParams().set('page', page.toString()).set('pageSize', pageSize.toString());

    if (before) {
      params = params.set('before', before.toISOString());
    }

    return this.http.get<PaginatedResult<HubMessageDto>>(`${this.baseUrl}/${hubCode}/messages`, {
      params,
    });
  }

  sendMessage(hubCode: string, data: SendMessageRequest): Observable<HubMessageDto> {
    return this.http.post<HubMessageDto>(`${this.baseUrl}/${hubCode}/messages`, data);
  }

  editMessage(
    hubCode: string,
    messageId: number,
    data: EditMessageRequest
  ): Observable<HubMessageDto> {
    return this.http.put<HubMessageDto>(`${this.baseUrl}/${hubCode}/messages/${messageId}`, data);
  }

  deleteMessage(hubCode: string, messageId: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${hubCode}/messages/${messageId}`);
  }
}
