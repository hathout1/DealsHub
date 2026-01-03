import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AdminDashboard,
  AdminUserDto,
  AdminUserActivity,
  ChangeUserStatusRequest,
  SuspendUserRequest,
  AdminOfferDto,
  RejectOfferRequest,
  ChangeOfferStatusRequest,
  AdminHubDto,
  AdminHubDetail,
  ChangeHubStatusRequest,
  CancelHubRequest,
  AdminCategoryDto,
  CreateCategoryRequest,
  UpdateCategoryRequest,
  AdminPaginatedResult,
  ApproveOfferResponse,
  RejectOfferResponse,
  ChangeStatusResponse,
  AdminPendingRequestDto,
} from '../models/admin.models';

@Injectable({ providedIn: 'root' })
export class AdminService {
  private readonly API_URL = `${environment.apiUrl}/admin`;
  private readonly http = inject(HttpClient);

  // ==================== DASHBOARD (1 endpoint) ====================

  /**
   * GET /api/Admin/dashboard
   * Get dashboard statistics
   */
  getDashboard(): Observable<AdminDashboard> {
    return this.http.get<AdminDashboard>(`${this.API_URL}/dashboard`);
  }

  // ==================== USER MANAGEMENT (7 endpoints) ====================

  /**
   * GET /api/Admin/users
   * List all users with pagination and filters
   */
  getUsers(
    page = 1,
    pageSize = 20,
    search?: string,
    status?: string
  ): Observable<AdminPaginatedResult<AdminUserDto>> {
    let params = new HttpParams().set('page', page.toString()).set('pageSize', pageSize.toString());

    if (search) params = params.set('search', search);
    if (status) params = params.set('status', status);

    return this.http.get<AdminPaginatedResult<AdminUserDto>>(`${this.API_URL}/users`, { params });
  }

  /**
   * GET /api/Admin/users/{id}
   * Get user details by ID
   */
  getUserById(userId: number): Observable<AdminUserDto> {
    return this.http.get<AdminUserDto>(`${this.API_URL}/users/${userId}`);
  }

  /**
   * PUT /api/Admin/users/{id}/status
   * Change user status (Active, Suspended, Deleted)
   */
  changeUserStatus(
    userId: number,
    request: ChangeUserStatusRequest
  ): Observable<ChangeStatusResponse> {
    return this.http.put<ChangeStatusResponse>(`${this.API_URL}/users/${userId}/status`, request);
  }

  /**
   * PUT /api/Admin/users/{id}/suspend
   * Suspend a user with optional reason
   */
  suspendUser(userId: number, request?: SuspendUserRequest): Observable<ChangeStatusResponse> {
    return this.http.put<ChangeStatusResponse>(
      `${this.API_URL}/users/${userId}/suspend`,
      request || {}
    );
  }

  /**
   * PUT /api/Admin/users/{id}/activate
   * Activate a suspended user
   */
  activateUser(userId: number): Observable<ChangeStatusResponse> {
    return this.http.put<ChangeStatusResponse>(`${this.API_URL}/users/${userId}/activate`, {});
  }

  /**
   * GET /api/Admin/users/{id}/activity
   * Get user activity log
   */
  getUserActivity(userId: number): Observable<AdminUserActivity[]> {
    return this.http.get<AdminUserActivity[]>(`${this.API_URL}/users/${userId}/activity`);
  }

  /**
   * POST /api/Admin/users/{id}/reset-offer-cooldown
   * Clear offer creation cooldown for a user (admin only)
   */
  resetOfferCooldown(userId: number): Observable<{ success?: boolean; message?: string }> {
    return this.http.post<{ success?: boolean; message?: string }>(
      `${this.API_URL}/users/${userId}/reset-offer-cooldown`,
      {}
    );
  }

  /**
   * POST /api/Admin/users/{id}/reset-hub-cooldown
   * Clear hub creation cooldown for a user (admin only)
   */
  resetHubCooldown(userId: number): Observable<{ message?: string; userId?: number }> {
    return this.http.post<{ message?: string; userId?: number }>(
      `${this.API_URL}/users/${userId}/reset-hub-cooldown`,
      {}
    );
  }

  /**
   * DELETE /api/Admin/users/{id}
   * Delete a user
   */
  deleteUser(userId: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.API_URL}/users/${userId}`);
  }

  // ==================== OFFER MANAGEMENT (6 endpoints) ====================

  /**
   * GET /api/Admin/offers
   * List all offers with pagination and filters
   */
  getOffers(
    page = 1,
    pageSize = 20,
    status?: string,
    categoryId?: number
  ): Observable<AdminPaginatedResult<AdminOfferDto>> {
    let params = new HttpParams().set('page', page.toString()).set('pageSize', pageSize.toString());

    if (status) params = params.set('status', status);
    if (categoryId) params = params.set('categoryId', categoryId.toString());

    return this.http.get<AdminPaginatedResult<AdminOfferDto>>(`${this.API_URL}/offers`, { params });
  }

  /**
   * GET /api/Admin/offers/pending
   * Get pending offers awaiting approval
   */
  getPendingOffers(page = 1, pageSize = 20): Observable<AdminPaginatedResult<AdminOfferDto>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());

    return this.http.get<AdminPaginatedResult<AdminOfferDto>>(`${this.API_URL}/offers/pending`, {
      params,
    });
  }

  /**
   * PUT /api/Admin/offers/{id}/approve
   * Approve a pending offer
   */
  approveOffer(offerId: number): Observable<ApproveOfferResponse> {
    return this.http.put<ApproveOfferResponse>(`${this.API_URL}/offers/${offerId}/approve`, {});
  }

  /**
   * PUT /api/Admin/offers/{id}/reject
   * Reject an offer with reason
   */
  rejectOffer(offerId: number, request: RejectOfferRequest): Observable<RejectOfferResponse> {
    return this.http.put<RejectOfferResponse>(`${this.API_URL}/offers/${offerId}/reject`, request);
  }

  /**
   * PUT /api/Admin/offers/{id}/status
   * Change offer status
   */
  changeOfferStatus(
    offerId: number,
    request: ChangeOfferStatusRequest
  ): Observable<ChangeStatusResponse> {
    return this.http.put<ChangeStatusResponse>(`${this.API_URL}/offers/${offerId}/status`, request);
  }

  /**
   * GET /api/Admin/offers/{id}
   * Get offer details by ID
   */
  getOfferById(offerId: number): Observable<AdminOfferDto> {
    return this.http.get<AdminOfferDto>(`${this.API_URL}/offers/${offerId}`);
  }

  /**
   * DELETE /api/Admin/offers/{id}
   * Delete an offer
   */
  deleteOffer(offerId: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.API_URL}/offers/${offerId}`);
  }

  // ==================== HUB MANAGEMENT (7 endpoints) ====================

  /**
   * GET /api/Admin/hubs
   * List all hubs with pagination and filters
   */
  getHubs(page = 1, pageSize = 20, status?: string): Observable<AdminPaginatedResult<AdminHubDto>> {
    let params = new HttpParams().set('page', page.toString()).set('pageSize', pageSize.toString());

    if (status) params = params.set('status', status);

    return this.http.get<AdminPaginatedResult<AdminHubDto>>(`${this.API_URL}/hubs`, { params });
  }

  /**
   * GET /api/Admin/hubs/{hubCode}
   * Get hub details by code
   */
  getHubByCode(hubCode: string): Observable<AdminHubDetail> {
    return this.http.get<AdminHubDetail>(`${this.API_URL}/hubs/${hubCode}`);
  }

  /**
   * PUT /api/Admin/hubs/{hubCode}/status
   * Change hub status
   */
  changeHubStatus(
    hubCode: string,
    request: ChangeHubStatusRequest
  ): Observable<ChangeStatusResponse> {
    return this.http.put<ChangeStatusResponse>(`${this.API_URL}/hubs/${hubCode}/status`, request);
  }

  /**
   * PUT /api/Admin/hubs/{hubCode}/complete
   * Mark hub as completed
   */
  completeHub(hubCode: string): Observable<ChangeStatusResponse> {
    return this.http.put<ChangeStatusResponse>(`${this.API_URL}/hubs/${hubCode}/complete`, {});
  }

  /**
   * PUT /api/Admin/hubs/{hubCode}/cancel
   * Cancel a hub with optional reason
   */
  cancelHub(hubCode: string, request?: CancelHubRequest): Observable<ChangeStatusResponse> {
    return this.http.put<ChangeStatusResponse>(
      `${this.API_URL}/hubs/${hubCode}/cancel`,
      request || {}
    );
  }

  /**
   * DELETE /api/Admin/hubs/{hubCode}
   * Delete a hub
   */
  deleteHub(hubCode: string): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.API_URL}/hubs/${hubCode}`);
  }

  /**
   * DELETE /api/Admin/hubs/{hubCode}/participants/{userId}
   * Remove a participant from a hub
   */
  removeParticipant(hubCode: string, userId: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(
      `${this.API_URL}/hubs/${hubCode}/participants/${userId}`
    );
  }

  // ==================== HUB PARTICIPANT MANAGEMENT (4 endpoints) ====================

  /**
   * GET /api/admin/hubs/pending-requests
   * Get all pending hub join requests across all private hubs (Admin only)
   */
  getPendingHubRequests(
    page = 1,
    pageSize = 20
  ): Observable<AdminPaginatedResult<AdminPendingRequestDto>> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());
    return this.http.get<AdminPaginatedResult<AdminPendingRequestDto>>(
      `${this.API_URL}/hubs/pending-requests`,
      { params }
    );
  }

  /**
   * POST /api/admin/hubs/{hubCode}/participants/{userId}/approve
   * Admin override to approve a pending participant
   */
  approveHubParticipant(
    hubCode: string,
    userId: number
  ): Observable<{ message: string; participant: any }> {
    return this.http.post<{ message: string; participant: any }>(
      `${this.API_URL}/hubs/${hubCode}/participants/${userId}/approve`,
      {}
    );
  }

  /**
   * POST /api/admin/hubs/{hubCode}/participants/{userId}/reject
   * Admin override to reject a pending participant
   */
  rejectHubParticipant(
    hubCode: string,
    userId: number,
    reason?: string
  ): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.API_URL}/hubs/${hubCode}/participants/${userId}/reject`,
      reason ? { reason } : {}
    );
  }

  /**
   * POST /api/admin/hubs/{hubCode}/participants/{userId}/remove
   * Admin override to remove (kick) an active participant
   */
  removeHubParticipant(
    hubCode: string,
    userId: number,
    reason?: string
  ): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.API_URL}/hubs/${hubCode}/participants/${userId}/remove`,
      reason ? { reason } : {}
    );
  }

  // ==================== CATEGORY MANAGEMENT (5 endpoints) ====================

  /**
   * GET /api/categories/list
   * Get all categories
   */
  getCategories(): Observable<AdminCategoryDto[]> {
    return this.http.get<AdminCategoryDto[]>(`${environment.apiUrl}/categories/list`);
  }

  /**
   * POST /api/admin/categories
   * Create a new category
   */
  createCategory(request: CreateCategoryRequest): Observable<AdminCategoryDto> {
    return this.http.post<AdminCategoryDto>(`${this.API_URL}/categories`, request);
  }

  /**
   * GET /api/admin/categories/{id}
   * Get category by ID
   */
  getCategoryById(categoryId: number): Observable<AdminCategoryDto> {
    return this.http.get<AdminCategoryDto>(`${this.API_URL}/categories/${categoryId}`);
  }

  /**
   * PUT /api/categories/{id}
   * Update a category
   */
  updateCategory(categoryId: number, request: UpdateCategoryRequest): Observable<AdminCategoryDto> {
    return this.http.put<AdminCategoryDto>(
      `${environment.apiUrl}/categories/${categoryId}`,
      request
    );
  }

  /**
   * DELETE /api/categories/{id}
   * Delete a category
   */
  deleteCategory(categoryId: number): Observable<void> {
    return this.http.delete<void>(`${environment.apiUrl}/categories/${categoryId}`);
  }
}
