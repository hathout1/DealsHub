import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError, of } from 'rxjs';
import { catchError, map, switchMap } from 'rxjs/operators';
import {
  UserProfileDto,
  UpdateProfileDto,
  UserStatsDto,
  UserPreferencesDto,
  UpdatePreferencesDto,
  UserSubscriptionDto,
  SubscriptionHistoryItemDto,
} from '../models/user.dto';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly baseUrl = `${environment.apiUrl}/users`;
  private readonly fallbackBaseUrl = `${environment.apiUrl}/User`;
  constructor(private http: HttpClient) {}

  /**
   * Get current user's full profile
   * GET /api/auth/me (returns authenticated user from JWT)
   */
  getProfile(): Observable<UserProfileDto> {
    const authMeUrl = `${environment.apiUrl}/auth/me`;

    const loadExtendedProfile = (): Observable<UserProfileDto> =>
      this.http.get<UserProfileDto>(`${this.baseUrl}/profile`).pipe(
        catchError((err) => {
          if (err.status === 404 || err.status === 405) {
            return this.http.get<UserProfileDto>(`${this.fallbackBaseUrl}/profile`);
          }
          return throwError(() => err);
        })
      );

    return this.http.get<UserProfileDto>(authMeUrl).pipe(
      switchMap((authProfile) =>
        loadExtendedProfile().pipe(
          map((extended) => ({ ...authProfile, ...extended } as UserProfileDto)),
          catchError((extendedErr) => {
            console.warn(
              '[UserService] Extended profile failed, using auth profile only',
              extendedErr
            );
            return of(authProfile);
          })
        )
      ),
      catchError((err) => {
        if (err.status === 404 || err.status === 405) {
          return loadExtendedProfile();
        }
        return throwError(() => err);
      })
    );
  }

  /**
   * Get public profile of any user by ID
   * GET /api/Users/{id}
   */
  getUserById(id: number): Observable<UserProfileDto> {
    return this.http.get<UserProfileDto>(`${this.baseUrl}/${id}`).pipe(
      catchError((err) => {
        if (err.status === 404 || err.status === 405) {
          return this.http.get<UserProfileDto>(`${this.fallbackBaseUrl}/${id}`);
        }
        return throwError(() => err);
      })
    );
  }

  /**
   * Update current user's profile
   * PUT /api/Users/profile
   */
  updateProfile(profile: UpdateProfileDto): Observable<UserProfileDto> {
    return this.http.put<UserProfileDto>(`${this.baseUrl}/profile`, profile).pipe(
      catchError((err) => {
        if (err.status === 404 || err.status === 405) {
          return this.http.put<UserProfileDto>(`${this.fallbackBaseUrl}/profile`, profile);
        }
        return throwError(() => err);
      })
    );
  }

  /**
   * Update current user's profile photo
   * PUT /api/Users/profile/photo
   */
  updateProfilePhoto(photo: File): Observable<{ profilePhotoUrl: string }> {
    const upload = (baseUrl: string) => {
      const formData = new FormData();
      formData.append('photo', photo);
      return this.http.post<{ profilePhotoUrl: string }>(`${baseUrl}/profile/photo`, formData);
    };

    return upload(this.baseUrl).pipe(
      catchError((err) => {
        if (err.status === 404 || err.status === 405) {
          return upload(this.fallbackBaseUrl);
        }
        return throwError(() => err);
      })
    );
  }

  /**
   * Delete current user's profile photo
   * DELETE /api/Users/profile/photo
   */
  deleteProfilePhoto(): Observable<void> {
    const remove = (baseUrl: string) => this.http.delete<void>(`${baseUrl}/profile/photo`);

    return remove(this.baseUrl).pipe(
      catchError((err) => {
        if (err.status === 404 || err.status === 405) {
          return remove(this.fallbackBaseUrl).pipe(
            catchError((innerErr) => {
              if (innerErr.status === 404) {
                // No photo present or both routes not available
                return of(void 0);
              }
              return throwError(() => innerErr);
            })
          );
        }
        return throwError(() => err);
      })
    );
  }

  /**
   * Get user statistics
   * GET /api/Users/{id}/stats
   */
  getUserStats(id: number): Observable<UserStatsDto> {
    return this.http.get<UserStatsDto>(`${this.baseUrl}/${id}/stats`).pipe(
      catchError((err) => {
        if (err.status === 404 || err.status === 405) {
          return this.http.get<UserStatsDto>(`${this.fallbackBaseUrl}/${id}/stats`);
        }
        return throwError(() => err);
      })
    );
  }

  /**
   * Get current user's preferences
   * GET /api/Users/profile/preferences
   */
  getPreferences(): Observable<UserPreferencesDto> {
    return this.http.get<UserPreferencesDto>(`${this.baseUrl}/profile/preferences`).pipe(
      catchError((err) => {
        if (err.status === 404 || err.status === 405) {
          return this.http.get<UserPreferencesDto>(`${this.fallbackBaseUrl}/profile/preferences`);
        }
        return throwError(() => err);
      })
    );
  }

  /**
   * Update current user's preferences
   * PUT /api/Users/profile/preferences
   */
  updatePreferences(preferences: UpdatePreferencesDto): Observable<UserPreferencesDto> {
    return this.http
      .put<UserPreferencesDto>(`${this.baseUrl}/profile/preferences`, preferences)
      .pipe(
        catchError((err) => {
          if (err.status === 404 || err.status === 405) {
            return this.http.put<UserPreferencesDto>(
              `${this.fallbackBaseUrl}/profile/preferences`,
              preferences
            );
          }
          return throwError(() => err);
        })
      );
  }

  /**
   * Get current user's subscription status (PLACEHOLDER)
   * GET /api/Users/profile/subscription
   * Note: Subscription feature not implemented in this phase
   */
  getSubscription(): Observable<UserSubscriptionDto> {
    return this.http.get<UserSubscriptionDto>(`${this.baseUrl}/profile/subscription`).pipe(
      catchError((err) => {
        if (err.status === 404 || err.status === 405) {
          return this.http.get<UserSubscriptionDto>(`${this.fallbackBaseUrl}/profile/subscription`);
        }
        return throwError(() => err);
      })
    );
  }

  /**
   * Get current user's subscription history (PLACEHOLDER)
   * GET /api/Users/profile/subscription/history
   * Note: Subscription feature not implemented in this phase
   */
  getSubscriptionHistory(): Observable<SubscriptionHistoryItemDto[]> {
    return this.http
      .get<SubscriptionHistoryItemDto[]>(`${this.baseUrl}/profile/subscription/history`)
      .pipe(
        catchError((err) => {
          if (err.status === 404 || err.status === 405) {
            return this.http.get<SubscriptionHistoryItemDto[]>(
              `${this.fallbackBaseUrl}/profile/subscription/history`
            );
          }
          return throwError(() => err);
        })
      );
  }

  /**
   * Legacy endpoint - use AuthService.me() instead
   * @deprecated Use GET /api/Auth/me instead
   */
  me() {
    return this.http.get(`${this.baseUrl}/me`);
  }
}
