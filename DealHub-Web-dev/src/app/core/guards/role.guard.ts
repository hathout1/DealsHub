import { ActivatedRouteSnapshot, CanActivateFn, Router } from '@angular/router';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { TokenService } from '../services/token.service';

export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const platformId = inject(PLATFORM_ID);

  // During SSR, allow navigation (will be re-checked on browser)
  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  const router = inject(Router);
  const tokens = inject(TokenService);
  const user = tokens.getUser();
  const required = (route.data?.['roles'] as string[]) || [];

  // Debug logging
  console.log('🛡️ Role Guard Debug:');
  console.log('- Required roles:', required);
  console.log('- User data:', user);
  console.log('- User roles:', user?.roles);
  console.log('- Has Admin role?', user?.roles?.includes('Admin'));

  if (!required.length) return true;
  const roles = user?.roles || [];
  const ok = required.some((r) => roles.includes(r));

  console.log('- Can access?', ok);

  if (ok) return true;
  console.log('- Access denied, redirecting to /welcome');
  router.navigate(['/welcome']);
  return false;
};
