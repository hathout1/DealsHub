import { CanActivateFn, Router } from '@angular/router';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { TokenService } from '../services/token.service';

/**
 * Guard that blocks Admin users from accessing user-only routes.
 * Redirects admins to admin dashboard.
 */
export const userOnlyGuard: CanActivateFn = () => {
  const platformId = inject(PLATFORM_ID);

  // During SSR, allow navigation (will be re-checked on browser)
  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  const router = inject(Router);
  const tokens = inject(TokenService);
  const user = tokens.getUser();
  const isAdmin = user?.roles?.includes('Admin');

  if (isAdmin) {
    // Admins should use admin dashboard, not home
    router.navigate(['/admin/dashboard']);
    return false;
  }

  return true;
};
