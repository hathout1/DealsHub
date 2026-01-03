import { Injectable, inject } from '@angular/core';
import { AuthService } from './auth.service';
import { MockAuthService } from './mock-auth.service';

/**
 * Factory to switch between real and mock auth services
 *
 * Set USE_MOCK_AUTH = true to test without backend
 * Set USE_MOCK_AUTH = false to use real backend
 */

const USE_MOCK_AUTH = false; // ✅ Now using real AuthService with integrated endpoints

@Injectable({ providedIn: 'root' })
export class AuthFactory {
  private realAuth = inject(AuthService);
  private mockAuth = inject(MockAuthService);

  getAuthService() {
    return USE_MOCK_AUTH ? this.mockAuth : this.realAuth;
  }
}

// Export the active auth service
export function provideAuth() {
  return {
    provide: 'AUTH_SERVICE',
    useFactory: (factory: AuthFactory) => factory.getAuthService(),
    deps: [AuthFactory],
  };
}
