import { CanActivateFn, Router } from '@angular/router';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { TokenService } from '../services/token.service';

export const authGuard: CanActivateFn = () => {
  const platformId = inject(PLATFORM_ID);

  // During SSR, allow navigation (will be re-checked on browser)
  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  const router = inject(Router);
  const tokens = inject(TokenService);
  const token = tokens.getAccessToken();

  console.log('🛡️ [AuthGuard] Token check:', !!token);

  if (token) return true;

  console.log('🛡️ [AuthGuard] No token, redirecting to login');
  router.navigate(['/auth/login']);
  return false;
};
