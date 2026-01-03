import { Injectable, inject } from '@angular/core';
import { Observable, of, throwError, tap, delay, map } from 'rxjs';
import { TokenService, AppUser } from './token.service';
import { SignalRService } from './signalr.service';
import { RegisterDto } from '../models/auth.dto';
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
interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  user: AppUser;
}

/**
 * Mock Auth Service - Use this for testing without backend
 *
 * Test credentials:
 * Email: test@example.com
 * Password: password123
 */
@Injectable({ providedIn: 'root' })
export class MockAuthService {
  private mockUsers = new Map<string, { password: string; user: AppUser }>([
    [
      'test@example.com',
      {
        password: 'password123',
        user: {
          id: '1',
          email: 'test@example.com',
          name: 'Test User',
          roles: ['User'],
        },
      },
    ],
    [
      'admin@example.com',
      {
        password: 'admin123',
        user: {
          id: '2',
          email: 'admin@example.com',
          name: 'Admin User',
          roles: ['Admin'],
        },
      },
    ],
  ]);

  constructor(private tokens: TokenService, private signalR: SignalRService) {}

  register(payload: RegisterDto): Observable<RegisterResponse> {
    // Simulate network delay
    return of(null).pipe(
      delay(1500),
      tap(() => {
        // Store new user
        if (this.mockUsers.has(payload.email)) {
          throw new Error('Email already registered');
        }
        const name =
          payload.firstName && payload.lastName
            ? `${payload.firstName} ${payload.lastName}`
            : payload.email.split('@')[0];
        this.mockUsers.set(payload.email, {
          password: payload.password,
          user: {
            id: Math.random().toString(36).substr(2, 9),
            email: payload.email,
            name: name,
            roles: ['User'],
          },
        });
      }),
      () =>
        of({
          success: true,
          message: 'Registration successful',
          userId: '123',
        })
    );
  }

  registerWithPhoto(formData: FormData): Observable<any> {
    // Extract form data fields
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const firstName = formData.get('firstName') as string;
    const lastName = formData.get('lastName') as string;

    // Simulate network delay
    return of(null).pipe(
      delay(1500),
      tap(() => {
        // Store new user
        if (this.mockUsers.has(email)) {
          throw new Error('Email already registered');
        }
        const name = firstName && lastName ? `${firstName} ${lastName}` : email.split('@')[0];
        this.mockUsers.set(email, {
          password: password,
          user: {
            id: Math.random().toString(36).substr(2, 9),
            email: email,
            name: name,
            roles: ['User'],
          },
        });
      }),
      () =>
        of({
          success: true,
          message: 'Registration with photo successful',
          userId: '123',
        })
    );
  }

  login(payload: LoginRequest): Observable<AppUser> {
    const user = this.mockUsers.get(payload.email);

    // Validate credentials
    if (!user || user.password !== payload.password) {
      return throwError(() => ({ error: { message: 'Invalid email or password' } })).pipe(
        delay(1000)
      );
    }

    // Simulate network delay and successful login
    return of(user.user).pipe(
      delay(1500),
      tap(async () => {
        const mockResponse: LoginResponse = {
          accessToken: 'mock_access_token_' + Date.now(),
          refreshToken: 'mock_refresh_token_' + Date.now(),
          expiresAt: Date.now() + 3600000, // 1 hour
          user: user.user,
        };
        this.tokens.setTokens({
          accessToken: mockResponse.accessToken,
          refreshToken: mockResponse.refreshToken,
          expiresAt: mockResponse.expiresAt,
        });
        this.tokens.setUser(user.user);

        // Connect to SignalR hub
        try {
          await this.signalR.start(environment.signalRHubUrl);
          console.log('✅ [MockAuth] SignalR connected');
        } catch (error) {
          console.error('❌ [MockAuth] Failed to connect SignalR:', error);
        }
      })
    );
  }

  me(): Observable<AppUser> {
    const token = this.tokens.getAccessToken();
    if (!token) {
      return throwError(() => new Error('No token'));
    }

    // Return the user from token service if already set
    const existingUser = this.tokens.getUser();
    if (existingUser) {
      return of(existingUser).pipe(delay(100));
    }

    // Otherwise return the first user as a fallback (mock behavior)
    const firstUser = Array.from(this.mockUsers.values())[0];
    if (firstUser) {
      return of(firstUser.user).pipe(
        delay(100),
        tap((u) => this.tokens.setUser(u))
      );
    }

    return throwError(() => new Error('User not found'));
  }

  refresh(): Observable<void> {
    return of(void 0).pipe(delay(500));
  }

  revoke(): Observable<void> {
    return of(void 0).pipe(
      delay(500),
      tap(async () => {
        // Disconnect SignalR before clearing tokens
        try {
          await this.signalR.stop();
          console.log('✅ [MockAuth] SignalR disconnected');
        } catch (error) {
          console.error('❌ [MockAuth] Failed to disconnect SignalR:', error);
        }
        this.tokens.clear();
      })
    );
  }
}
