import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { PaginatedResult } from '../models/pagination';
import {
  NotificationDto,
  PendingHubRequestDto,
  NotificationListResponse,
} from '../models/notification.dto';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly baseUrl = `${environment.apiUrl}/notifications`;
  constructor(private http: HttpClient) {}

  /**
   * Get count of unread notifications
   * GET /api/Notifications/unread-count
   */
  getUnreadCount(): Observable<{ count: number }> {
    return this.http.get<{ count: number }>(`${this.baseUrl}/unread-count`);
  }

  /**
   * Get all notifications for current user
   * GET /api/Notifications?unreadOnly=false&page=1&pageSize=20
   */
  getNotifications(
    page: number = 1,
    pageSize: number = 20,
    unreadOnly: boolean = false
  ): Observable<NotificationListResponse> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString())
      .set('unreadOnly', unreadOnly.toString());
    return this.http.get<NotificationListResponse>(this.baseUrl, {
      params,
    });
  }

  /**
   * Get ALL pending hub join requests across ALL hubs owned by current user
   * GET /api/notifications/pending-requests?page=1&pageSize=20
   */
  getPendingRequests(
    page: number = 1,
    pageSize: number = 20
  ): Observable<PaginatedResult<PendingHubRequestDto>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());
    return this.http.get<PaginatedResult<PendingHubRequestDto>>(
      `${this.baseUrl}/pending-requests`,
      { params }
    );
  }

  /**
   * Mark a single notification as read
   * POST /api/Notifications/{id}/read
   */
  markAsRead(id: number): Observable<{ success: boolean; message: string }> {
    return this.http.post<any>(`${this.baseUrl}/${id}/read`, {});
  }

  /**
   * Mark all notifications as read
   * POST /api/Notifications/read-all
   */
  markAllAsRead(): Observable<{ success: boolean; message: string; count: number }> {
    return this.http.post<any>(`${this.baseUrl}/read-all`, {});
  }

  /**
   * Delete a notification
   * DELETE /api/Notifications/{id}
   */
  deleteNotification(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
