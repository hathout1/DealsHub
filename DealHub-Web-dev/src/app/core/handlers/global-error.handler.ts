import { ErrorHandler, Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { LoggingService } from '../services/logging.service';

/**
 * Global error handler that captures all unhandled errors in the Angular application.
 *
 * Features:
 * - Captures all unhandled JavaScript errors
 * - Logs errors to LoggingService for debugging
 * - Redirects to appropriate error pages based on error type
 * - SSR-safe (only redirects in browser context)
 */
@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  private router = inject(Router);
  private logger!: LoggingService;
  private platformId = inject(PLATFORM_ID);

  constructor() {
    this.logger = inject(LoggingService);
  }

  handleError(error: any): void {
    const isBrowser = isPlatformBrowser(this.platformId);

    // Extract error details
    const errorMessage = this.extractErrorMessage(error);
    const stackTrace = error?.stack || '';
    const statusCode = this.extractStatusCode(error);

    // Log the error
    this.logger.logError({
      message: errorMessage,
      stackTrace: stackTrace,
      statusCode: statusCode,
      endpoint: error?.url || 'N/A',
      timestamp: new Date().toISOString(),
      userAgent: isBrowser ? navigator.userAgent : 'SSR',
      url: isBrowser ? window.location.href : 'SSR',
    });

    // Console log for development
    console.error('🚨 [GlobalErrorHandler] Unhandled Error:', {
      message: errorMessage,
      statusCode: statusCode,
      error: error,
    });

    // Redirect to appropriate error page (only in browser)
    if (isBrowser) {
      this.redirectToErrorPage(statusCode);
    }
  }

  /**
   * Extract human-readable error message
   */
  private extractErrorMessage(error: any): string {
    if (typeof error === 'string') {
      return error;
    }

    if (error?.error?.message) {
      return error.error.message;
    }

    if (error?.message) {
      return error.message;
    }

    if (error?.statusText) {
      return error.statusText;
    }

    return 'An unexpected error occurred';
  }

  /**
   * Extract HTTP status code from error
   */
  private extractStatusCode(error: any): number {
    if (error?.status) {
      return error.status;
    }

    if (error?.error?.status) {
      return error.error.status;
    }

    // Check if it's a network error
    if (error?.name === 'HttpErrorResponse' && error?.status === 0) {
      return 0;
    }

    return 500; // Default to internal server error
  }

  /**
   * Redirect to appropriate error page based on status code
   * Only redirects for critical navigation errors, not API errors
   */
  private redirectToErrorPage(statusCode: number): void {
    const currentUrl = this.router.url;

    // Don't redirect if already on an error page
    if (currentUrl.startsWith('/error')) {
      return;
    }

    // Only redirect for critical navigation errors, not API/HTTP errors
    // API errors (401, 403, 500, etc.) should be handled by interceptors and components
    // Only redirect if this is a JavaScript error or navigation failure
    switch (statusCode) {
      case 404:
        // Only redirect for 404 if it's a navigation error, not an API call
        // Check if error is related to route resolution
        if (currentUrl === '/') {
          this.router.navigate(['/error/not-found']);
        }
        break;
      default:
        // For other errors, don't redirect (let interceptor and components handle it)
        break;
    }
  }
}
