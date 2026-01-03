import {
  HttpContextToken,
  HttpErrorResponse,
  HttpInterceptorFn,
  HttpResponse,
} from '@angular/common/http';
import { catchError, of, throwError } from 'rxjs';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { LoggingService } from '../services/logging.service';
import { ToastService } from '../../shared/services/toast.service';
import { SuspensionNoticeService } from '../../shared/services/suspension-notice.service';
import { FriendlyErrorService } from '../../shared/services/friendly-error.service';
import { TokenService } from '../services/token.service';
import { SessionStore } from '../state/session.store';
import { SignalRService } from '../services/signalr.service';

/**
 * List of API endpoints that may not be implemented yet in the backend.
 * For these endpoints, 404 errors will return empty data instead of throwing.
 * Remove endpoints from this list once they are implemented in the backend.
 *
 * NOTE: Most endpoints have been implemented. Only keep truly pending ones here.
 */
const PENDING_BACKEND_ENDPOINTS: string[] = [
  // All main endpoints are now implemented
  // Keep this array for any future pending endpoints
];

export const SHOW_GLOBAL_ERROR_TOAST = new HttpContextToken<boolean>(() => false);

/**
 * Returns appropriate empty response based on the endpoint pattern
 */
function getEmptyResponseForEndpoint(url: string): any {
  // Paginated endpoints return empty paginated result
  if (
    url.includes('pending-requests') ||
    url.includes('list') ||
    url.includes('my-hubs') ||
    url.includes('my-offers')
  ) {
    return {
      items: [],
      totalCount: 0,
      pageNumber: 1,
      pageSize: 10,
      totalPages: 0,
      hasNextPage: false,
      hasPreviousPage: false,
    };
  }

  // Trending/featured offers return empty array
  if (url.includes('/trending') || url.includes('/featured')) {
    return [];
  }

  // Single entity endpoints return null
  if (url.includes('/profile') || url.includes('/me')) {
    return null;
  }

  // Default: empty array
  return [];
}

/**
 * Check if this is a pending backend endpoint
 */
function isPendingBackendEndpoint(url: string): boolean {
  return PENDING_BACKEND_ENDPOINTS.some((endpoint) => url.includes(endpoint));
}

/**
 * Global error interceptor with graceful handling for:
 * 1. Pending backend endpoints (404s and network errors return empty data)
 * 2. SSL/Network errors during SSR (self-signed certificate issues)
 * 3. Authentication errors (401/403)
 * 4. Server errors (500+)
 *
 * Enhanced with:
 * - Structured logging to LoggingService
 * - User-friendly error messages via ToastService
 * - Detailed error tracking for debugging
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  // Inject all services at the top level - this is the injection context
  const logger = inject(LoggingService);
  const toast = inject(ToastService);
  const suspensionNotice = inject(SuspensionNoticeService);
  const friendlyErrors = inject(FriendlyErrorService);
  const router = inject(Router);
  const tokenService = inject(TokenService);
  const sessionStore = inject(SessionStore);
  const signalRService = inject(SignalRService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const isPending = isPendingBackendEndpoint(req.url);

      // Log the error with detailed information
      logger.logHttpError({
        timestamp: new Date().toISOString(),
        message: error.message || 'HTTP Error',
        stackTrace: error.error?.stack || '',
        statusCode: error.status,
        endpoint: req.url,
        requestMethod: req.method,
        responseBody: error.error,
      });

      // Handle 404 errors for pending backend endpoints
      if (error.status === 404 && isPending) {
        console.debug(
          `⏳ [Pending Backend] ${req.url.split('/api')[1] || req.url} - returning empty data`
        );
        return of(getEmptyResponseForEndpoint(req.url));
      }

      // Handle network/SSL errors (status 0) - common during SSR with self-signed certs
      if (error.status === 0 && isPending) {
        // Check if this is an SSL certificate error (common in SSR with self-signed certs)
        const errorMessage = error.error?.cause?.code || error.message || '';
        if (
          errorMessage.includes('SELF_SIGNED') ||
          errorMessage.includes('certificate') ||
          errorMessage.includes('fetch failed')
        ) {
          console.debug(
            `⏳ [SSR/SSL] ${
              req.url.split('/api')[1] || req.url
            } - backend unavailable, returning empty data`
          );
          return of(getEmptyResponseForEndpoint(req.url));
        }

        // Generic network error for pending endpoints
        console.debug(`⏳ [Network] ${req.url.split('/api')[1] || req.url} - returning empty data`);
        return of(getEmptyResponseForEndpoint(req.url));
      }

      const suspensionHandled = suspensionNotice.handleError(error, { showToast: false });
      const isReadRequest = req.method === 'GET' || req.method === 'HEAD';
      const showGlobalToast = req.context.get(SHOW_GLOBAL_ERROR_TOAST);
      const isSuspension = !!suspensionHandled;

      // Handle authentication errors
      if (error.status === 401) {
        console.warn('🔐 [Auth] Session expired or invalid token (401)');

        // Check if we have a token (avoid logout loop for unauthenticated requests)
        const hasToken = tokenService.getAccessToken();

        if (hasToken) {
          // Clear all session data
          try {
            // Stop SignalR connection
            signalRService.stop().catch((err) => console.error('❌ SignalR stop failed:', err));

            // Clear tokens from localStorage
            tokenService.clear();

            // Clear user session
            sessionStore.clear();

            console.log('✅ [Auth] Session cleared on 401');
          } catch (cleanupError) {
            console.error('❌ [Auth] Failed to clear session:', cleanupError);
          }

          // Show toast notification
          toast.warning('Your session has expired. Please login again.');

          // Redirect to login with return URL
          const currentUrl = router.url;
          const isAuthPage = currentUrl.startsWith('/auth/');

          if (!isAuthPage) {
            router.navigate(['/auth/login'], {
              queryParams: { returnUrl: currentUrl },
              replaceUrl: true,
            });
          }
        }
      }

      // Handle forbidden errors
      if (error.status === 403) {
        console.warn('🚫 [Auth] Access denied:', req.url);
        if (!isSuspension && showGlobalToast) {
          friendlyErrors.present(error, {
            action: 'perform this action',
            fallbackMessage: "You don't have permission to do that yet.",
          });
        }
      }

      // Handle server errors
      if (error.status >= 500) {
        console.error('💥 [Server Error]', error.status, req.url);
        if (showGlobalToast) {
          friendlyErrors.present(error, {
            fallbackMessage: "We're having trouble on our side. Please try again later.",
          });
        }
      }

      // Handle network errors (only log for non-pending endpoints)
      if (error.status === 0 && !isPending) {
        console.error('🌐 [Network] Connection failed:', req.url);
        if (showGlobalToast) {
          friendlyErrors.present(error, {
            fallbackMessage:
              "We're having trouble reaching the server. Check your connection and try again.",
          });
        }
      }

      // Handle client errors (400-499)
      if (
        error.status >= 400 &&
        error.status < 500 &&
        error.status !== 401 &&
        error.status !== 403 &&
        error.status !== 404
      ) {
        if (!isSuspension) {
          if (isReadRequest && showGlobalToast) {
            friendlyErrors.present(error, {
              action: 'complete that request',
              fallbackMessage: "We couldn't complete that request. Please try again.",
            });
          }
        }
      }

      // Re-throw the error for component-level handling
      return throwError(() => error);
    })
  );
};
