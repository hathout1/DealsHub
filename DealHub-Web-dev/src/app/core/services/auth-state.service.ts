import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TokenService } from './token.service';
import { SessionStore } from '../state/session.store';
import { SignalRService } from './signalr.service';

@Injectable({ providedIn: 'root' })
export class AuthStateService {
  private router = inject(Router);
  private tokens = inject(TokenService);
  private session = inject(SessionStore);
  private signalR = inject(SignalRService);

  private isLoggingOut = false;

  /**
   * Force logout - clears all local state and redirects to login.
   * Use for: 401 errors, token expiry, manual logout
   * @param reason - Reason for logout (for logging)
   * @param showReturnUrl - Whether to include return URL in redirect
   */
  async forceLogout(reason: string = 'Session expired', showReturnUrl = true): Promise<void> {
    // Prevent multiple simultaneous logout attempts
    if (this.isLoggingOut) {
      console.log('🔐 [AuthState] Already logging out, skipping...');
      return;
    }

    this.isLoggingOut = true;
    console.log(`🚪 [AuthState] Force logout: ${reason}`);

    // 1. Disconnect SignalR first (before clearing tokens)
    try {
      await this.signalR.stop();
      console.log('✅ [AuthState] SignalR disconnected');
    } catch (error) {
      console.error('❌ [AuthState] SignalR disconnect failed:', error);
    }

    // 2. Clear tokens from localStorage
    try {
      this.tokens.clear();
      console.log('✅ [AuthState] Tokens cleared');
    } catch (error) {
      console.error('❌ [AuthState] Token clear failed:', error);
    }

    // 3. Clear session store (user data)
    try {
      this.session.clear();
      console.log('✅ [AuthState] Session cleared');
    } catch (error) {
      console.error('❌ [AuthState] Session clear failed:', error);
    }

    // 4. Redirect to login
    const currentUrl = this.router.url;
    const isAlreadyOnLogin = currentUrl.startsWith('/auth/login');

    if (!isAlreadyOnLogin) {
      const queryParams = showReturnUrl && currentUrl !== '/' ? { returnUrl: currentUrl } : {};

      await this.router.navigate(['/auth/login'], {
        queryParams,
        replaceUrl: true, // Don't add to browser history
      });
      console.log('✅ [AuthState] Redirected to login');
    }

    this.isLoggingOut = false;
  }

  /**
   * Check if user is currently authenticated
   */
  isAuthenticated(): boolean {
    const token = this.tokens.getAccessToken();
    return !!token;
  }
}
