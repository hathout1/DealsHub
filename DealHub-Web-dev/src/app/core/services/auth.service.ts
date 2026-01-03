import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { map, tap, timeout, catchError, finalize } from 'rxjs/operators';
import { Observable, throwError, of } from 'rxjs';
import { TokenService, AppUser } from './token.service';
import { SignalRService } from './signalr.service';
import { SessionStore } from '../state/session.store';
import {
  RegisterDto,
  UserProfileDto,
  UpdateProfileDto,
  ChangePasswordRequest,
} from '../models/auth.dto';
import { environment } from '../../../environments/environment';

interface RegisterResponse {
  success: boolean;
  message?: string;
  userId?: string;
}
interface LoginRequest {
  email: string;
  password: string;
}
interface BackendUser {
  id: number | string;
  email: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  createdAt?: string;
  role?: string;
  roles?: string[];
}
interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: number | string;
  user: BackendUser;
  success?: boolean;
  message?: string;
}
interface RefreshRequest {
  refreshToken: string;
}
interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: number | string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private platformId = inject(PLATFORM_ID);
  private readonly authUrl = `${environment.apiUrl}/auth`;
  private readonly usersUrl = `${environment.apiUrl}/users`;

  constructor(
    private http: HttpClient,
    private tokens: TokenService,
    private signalR: SignalRService,
    private session: SessionStore
  ) {}

  private get isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  register(payload: RegisterDto): Observable<any> {
    return this.http.post<any>(`${this.authUrl}/register`, payload).pipe(
      timeout(10000),
      catchError((err) => {
        if (err.name === 'TimeoutError') {
          console.error('[AuthService] Register timeout');
          return throwError(() => new Error('Request timeout. Backend may be offline.'));
        }
        console.error('[AuthService] Register failed:', err.status);
        return throwError(() => err);
      })
    );
  }

  registerWithPhoto(formData: FormData): Observable<any> {
    return this.http.post<any>(`${this.authUrl}/register/formdata`, formData).pipe(
      timeout(10000),
      catchError((err) => {
        if (err.name === 'TimeoutError') {
          console.error('[AuthService] Register with photo timeout');
          return throwError(() => new Error('Request timeout. Backend may be offline.'));
        }
        console.error('[AuthService] Register with photo failed:', err.status);
        return throwError(() => err);
      })
    );
  }

  login(payload: LoginRequest): Observable<AppUser> {
    return this.http.post<LoginResponse>(`${this.authUrl}/login`, payload).pipe(
      timeout(10000),
      tap(async (res) => {
        this.tokens.setTokens({
          accessToken: res.accessToken,
          refreshToken: res.refreshToken,
          expiresAt: res.expiresAt,
        });
        // Map backend user to AppUser format
        // Handle role as either single 'role' string or 'roles' array from backend
        const userRoles = res.user.roles || (res.user.role ? [res.user.role] : ['User']);
        const appUser: AppUser = {
          id: String(res.user.id),
          email: res.user.email,
          name:
            res.user.fullName ||
            `${res.user.firstName || ''} ${res.user.lastName || ''}`.trim() ||
            res.user.email,
          roles: userRoles,
        };
        console.log('[AuthService] User logged in with roles:', userRoles);
        this.session.setUser(appUser);

        // Connect to SignalR hub
        try {
          await this.signalR.start(environment.signalRHubUrl);
          console.log('✅ [AuthService] SignalR connected');
        } catch (error) {
          console.error('❌ [AuthService] Failed to connect SignalR:', error);
        }
      }),
      map((res) => {
        const userRoles = res.user.roles || (res.user.role ? [res.user.role] : ['User']);
        const appUser: AppUser = {
          id: String(res.user.id),
          email: res.user.email,
          name:
            res.user.fullName ||
            `${res.user.firstName || ''} ${res.user.lastName || ''}`.trim() ||
            res.user.email,
          roles: userRoles,
        };
        return appUser;
      }),
      catchError((err) => {
        if (err.name === 'TimeoutError') {
          return throwError(() => ({
            error: {
              message: 'Request timeout. Backend may be offline. Check https://localhost:7068',
            },
          }));
        }
        return throwError(() => err);
      })
    );
  }

  me(): Observable<AppUser> {
    // Skip on server-side rendering - no token available
    if (!this.isBrowser) {
      return of(null);
    }
    return this.http.get<AppUser>(`${this.authUrl}/me`).pipe(
      tap((u) => {
        // Only update user if we got a valid response (not null)
        if (u && u.id) {
          this.session.setUser(u);
        }
      })
    );
  }

  refresh(): Observable<void> {
    const refreshToken = this.tokens.getRefreshToken();
    if (!refreshToken) {
      return new Observable<void>((sub) => {
        sub.complete();
      });
    }
    return this.http
      .post<RefreshResponse>(`${this.authUrl}/refresh`, {
        refreshToken,
      } as RefreshRequest)
      .pipe(
        tap((res) =>
          this.tokens.setTokens({
            accessToken: res.accessToken,
            refreshToken: res.refreshToken,
            expiresAt: res.expiresAt,
          })
        ),
        map(() => void 0)
      );
  }

  revoke(): Observable<void> {
    const refreshToken = this.tokens.getRefreshToken();

    // If no refresh token, just clear locally
    if (!refreshToken) {
      console.warn('⚠️ [AuthService] No refresh token to revoke');
      this.cleanupSession();
      return of(void 0);
    }

    return this.http
      .post(`${this.authUrl}/revoke`, { refreshToken }, { responseType: 'text' })
      .pipe(
        // Use finalize() to ALWAYS execute cleanup, even on error
        finalize(() => {
          this.cleanupSession();
        }),
        // Catch errors but still return success (we cleaned up locally)
        catchError((err) => {
          console.warn('⚠️ [AuthService] Revoke endpoint failed:', err.message);
          console.log('✅ [AuthService] Tokens cleared locally anyway');
          return of(void 0);
        }),
        map(() => void 0)
      );
  }

  /**
   * Private helper to clean up session
   */
  private async cleanupSession(): Promise<void> {
    console.log('🧹 [AuthService] Cleaning up session...');

    // Disconnect SignalR
    try {
      await this.signalR.stop();
      console.log('✅ [AuthService] SignalR disconnected');
    } catch (error) {
      console.error('❌ [AuthService] Failed to disconnect SignalR:', error);
    }

    // Clear session (also clears tokens)
    this.session.clear();
    console.log('✅ [AuthService] Session cleared');
  }

  /**
   * Redirects to Google OAuth login
   * Backend will handle OAuth flow and redirect back to /auth/callback?token=JWT_TOKEN
   */
  loginWithGoogle(): void {
    window.location.href = 'https://localhost:7068/api/Auth/google/login';
  }

  /**
   * Handles the callback from Google OAuth
   * Saves token and user info, then returns the user
   */
  handleGoogleCallback(token: string): Observable<AppUser> {
    console.log(
      '🔐 [Auth] Received Google token:',
      token ? `${token.substring(0, 20)}...` : 'NO TOKEN'
    );

    // Validate token format (JWT should have 3 parts separated by dots)
    const parts = token?.split('.');
    if (!parts || parts.length !== 3) {
      console.error('🔐 [Auth] Invalid JWT format - expected 3 parts, got:', parts?.length);
      return throwError(() => new Error('Invalid token format'));
    }

    // Save the token
    this.tokens.setTokens({
      accessToken: token,
      refreshToken: token, // Using same token for refresh (backend may provide separate refresh token)
      expiresAt: Date.now() + 3600000, // 1 hour default expiration
    });

    // Decode JWT payload to get user info
    try {
      const payload = JSON.parse(atob(parts[1]));
      console.log('🔐 [Auth] JWT payload:', payload);

      // Extract user info from JWT claims (common claim names)
      const appUser: AppUser = {
        id: payload.sub || payload.nameid || payload.id || payload.userId || '',
        email: payload.email || payload.unique_name || payload.preferred_username || '',
        name:
          payload.name ||
          payload.given_name ||
          payload.fullName ||
          payload.email?.split('@')[0] ||
          'User',
        roles: payload.role
          ? Array.isArray(payload.role)
            ? payload.role
            : [payload.role]
          : ['User'],
      };

      console.log('🔐 [Auth] User from JWT:', appUser);
      this.session.setUser(appUser);

      // Connect to SignalR hub after successful OAuth
      this.signalR
        .start(environment.signalRHubUrl)
        .then(() => console.log('✅ [AuthService] SignalR connected after Google OAuth'))
        .catch((error) => console.error('❌ [AuthService] Failed to connect SignalR:', error));

      return of(appUser);
    } catch (e) {
      console.error('🔐 [Auth] Failed to decode JWT:', e);
      // Fallback to calling /api/Auth/me
      console.log('🔐 [Auth] Falling back to /api/Auth/me...');
      return this.me().pipe(
        catchError((err) => {
          // If /me fails, create a basic user from token
          console.warn('🔐 [Auth] /me failed, using basic user');
          const basicUser: AppUser = {
            id: 'unknown',
            email: 'user@example.com',
            name: 'User',
            roles: ['User'],
          };
          this.session.setUser(basicUser);
          return of(basicUser);
        })
      );
    }
  }

  /**
   * Request password reset email
   * POST /api/auth/forgot-password
   */
  forgotPassword(email: string): Observable<{ success: boolean; message: string }> {
    return this.http.post<any>(`${this.authUrl}/forgot-password`, { email });
  }

  /**
   * Reset password with token from email
   * POST /api/auth/reset-password
   */
  resetPassword(
    email: string,
    token: string,
    newPassword: string,
    confirmPassword: string
  ): Observable<{ success: boolean; message: string }> {
    return this.http.post<any>(`${this.authUrl}/reset-password`, {
      email,
      token,
      newPassword,
      confirmPassword,
    });
  }

  /**
   * Get full user profile with extended information
   * GET /api/users/profile
   */
  getProfile(): Observable<UserProfileDto> {
    return this.http.get<UserProfileDto>(`${this.usersUrl}/profile`).pipe(
      timeout(10000),
      catchError((err) => {
        if (err.name === 'TimeoutError') {
          console.error('[AuthService] Get profile timeout');
          return throwError(() => new Error('Request timeout.'));
        }
        console.error('[AuthService] Get profile failed:', err.status);
        return throwError(() => err);
      })
    );
  }

  /**
   * Update user profile
   * PUT /api/users/profile
   */
  updateProfile(payload: UpdateProfileDto): Observable<UserProfileDto> {
    return this.http.put<UserProfileDto>(`${this.usersUrl}/profile`, payload).pipe(
      timeout(10000),
      catchError((err) => {
        if (err.name === 'TimeoutError') {
          console.error('[AuthService] Update profile timeout');
          return throwError(() => new Error('Request timeout.'));
        }
        console.error('[AuthService] Update profile failed:', err.status);
        return throwError(() => err);
      })
    );
  }

  /**
   * Upload profile photo
   * POST /api/users/profile/photo
   */
  uploadProfilePhoto(formData: FormData): Observable<{ photoUrl: string }> {
    return this.http.post<{ photoUrl: string }>(`${this.usersUrl}/profile/photo`, formData).pipe(
      timeout(30000),
      catchError((err) => {
        if (err.name === 'TimeoutError') {
          console.error('[AuthService] Upload photo timeout');
          return throwError(() => new Error('Upload timeout.'));
        }
        console.error('[AuthService] Upload photo failed:', err.status);
        return throwError(() => err);
      })
    );
  }

  /**
   * Change user password
   * PUT /api/auth/change-password
   */
  changePassword(
    payload: ChangePasswordRequest
  ): Observable<{ success: boolean; message: string }> {
    return this.http.put<any>(`${this.authUrl}/change-password`, payload).pipe(
      timeout(10000),
      catchError((err) => {
        if (err.name === 'TimeoutError') {
          console.error('[AuthService] Change password timeout');
          return throwError(() => new Error('Request timeout.'));
        }
        console.error('[AuthService] Change password failed:', err.status);
        return throwError(() => err);
      })
    );
  }
}
