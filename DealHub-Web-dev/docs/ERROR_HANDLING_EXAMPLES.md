# Error Handling System - Example Use Cases

## Example 1: Custom Error Logging in a Service

```typescript
// src/app/core/services/offer.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { LoggingService } from './logging.service';

@Injectable({ providedIn: 'root' })
export class OfferService {
  private http = inject(HttpClient);
  private logger = inject(LoggingService);

  createOffer(data: any) {
    return this.http.post('/api/offers', data).pipe(
      catchError((error) => {
        // Log the error with additional context
        this.logger.logHttpError({
          timestamp: new Date().toISOString(),
          message: `Failed to create offer: ${error.message}`,
          statusCode: error.status,
          endpoint: '/api/offers',
          requestMethod: 'POST',
          responseBody: error.error,
          stackTrace: error.stack || '',
        });

        // Re-throw for component handling
        return throwError(() => error);
      })
    );
  }
}
```

## Example 2: Handling Errors in Components

```typescript
// src/app/components/my-component/component.ts
import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { OfferService } from '@app/core/services/offer.service';
import { ToastService } from '@app/shared/services/toast.service';

@Component({
  selector: 'app-my-component',
  template: `<button (click)="createOffer()">Create Offer</button>`,
})
export class MyComponent {
  private offerService = inject(OfferService);
  private router = inject(Router);
  private toast = inject(ToastService);

  createOffer(): void {
    this.offerService.createOffer({ title: 'Test' }).subscribe({
      next: (offer) => {
        this.toast.success('Offer created successfully!');
      },
      error: (error) => {
        // Handle specific error codes
        if (error.status === 401) {
          this.router.navigate(['/error/unauthorized']);
        } else if (error.status === 403) {
          this.router.navigate(['/error/forbidden']);
        } else if (error.status === 0) {
          this.router.navigate(['/error/no-connection']);
        } else {
          // Generic error - already logged by interceptor
          this.toast.error('Failed to create offer');
        }
      },
    });
  }
}
```

## Example 3: Admin Dashboard with Error Statistics

```typescript
// src/app/components/admin-dashboard/component.ts
import { Component, OnInit, inject, computed } from '@angular/core';
import { LoggingService } from '@app/core/services/logging.service';

@Component({
  selector: 'app-admin-dashboard',
  template: `
    <div class="dashboard">
      <h2>System Health</h2>

      <div class="stats">
        <div class="stat-card">
          <h3>{{ errorCount() }}</h3>
          <p>Total Errors (24h)</p>
        </div>

        <div class="stat-card critical">
          <h3>{{ criticalCount() }}</h3>
          <p>Critical Issues</p>
        </div>

        <div class="stat-card">
          <h3>{{ topEndpoint() }}</h3>
          <p>Most Failing Endpoint</p>
        </div>
      </div>

      <a routerLink="/admin/logs" class="btn">View All Logs</a>
    </div>
  `,
})
export class AdminDashboardComponent implements OnInit {
  private logger = inject(LoggingService);

  errorCount = computed(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return this.logger.getLogsByDateRange(today, new Date()).length;
  });

  criticalCount = computed(() => {
    return this.logger.getLogsBySeverity('critical').length;
  });

  topEndpoint = computed(() => {
    const stats = this.logger.getStatistics();
    return stats.topEndpoints[0]?.endpoint || 'None';
  });

  ngOnInit(): void {
    // Optional: Alert if too many critical errors
    if (this.criticalCount() > 10) {
      console.warn('⚠️ High number of critical errors detected!');
    }
  }
}
```

## Example 4: Network Status Monitor

```typescript
// src/app/shared/components/network-status/component.ts
import { Component, OnInit, OnDestroy, signal } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-network-status',
  imports: [CommonModule],
  template: `
    <div class="network-status" [class.offline]="!isOnline()">
      <span class="status-dot" [class.online]="isOnline()"></span>
      {{ isOnline() ? 'Online' : 'Offline' }}
    </div>
  `,
  styles: [
    `
      .network-status {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.5rem 1rem;
        border-radius: 0.375rem;
        font-size: 0.875rem;
        background: #48bb78;
        color: white;
      }

      .network-status.offline {
        background: #f56565;
      }

      .status-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: white;
      }

      .status-dot.online {
        animation: pulse 2s infinite;
      }

      @keyframes pulse {
        0%,
        100% {
          opacity: 1;
        }
        50% {
          opacity: 0.5;
        }
      }
    `,
  ],
})
export class NetworkStatusComponent implements OnInit, OnDestroy {
  isOnline = signal(true);

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.isOnline.set(navigator.onLine);

    window.addEventListener('online', this.handleOnline);
    window.addEventListener('offline', this.handleOffline);
  }

  ngOnDestroy(): void {
    window.removeEventListener('online', this.handleOnline);
    window.removeEventListener('offline', this.handleOffline);
  }

  private handleOnline = (): void => {
    this.isOnline.set(true);
  };

  private handleOffline = (): void => {
    this.isOnline.set(false);
    // Redirect to no connection page
    this.router.navigate(['/error/no-connection']);
  };
}
```

## Example 5: Error Boundary for Angular

```typescript
// src/app/shared/components/error-boundary/component.ts
import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-error-boundary',
  imports: [CommonModule, RouterLink],
  template: `
    <div class="error-boundary" *ngIf="hasError">
      <div class="error-content">
        <h2>Something went wrong</h2>
        <p>{{ errorMessage }}</p>
        <button (click)="retry()" class="btn">Try Again</button>
      </div>
    </div>

    <ng-content *ngIf="!hasError"></ng-content>
  `,
  styles: [
    `
      .error-boundary {
        min-height: 400px;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 2rem;
      }

      .error-content {
        text-align: center;
        max-width: 500px;
      }

      .btn {
        margin-top: 1rem;
        padding: 0.75rem 1.5rem;
        background: #667eea;
        color: white;
        border: none;
        border-radius: 0.375rem;
        cursor: pointer;
      }
    `,
  ],
})
export class ErrorBoundaryComponent {
  @Input() errorMessage = 'An unexpected error occurred';
  hasError = false;

  catchError(error: any): void {
    this.hasError = true;
    console.error('Error caught by boundary:', error);
  }

  retry(): void {
    this.hasError = false;
    window.location.reload();
  }
}
```

## Example 6: Real-time Error Monitoring Service

```typescript
// src/app/core/services/error-monitor.service.ts
import { Injectable, inject, signal } from '@angular/core';
import { LoggingService } from './logging.service';
import { interval } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ErrorMonitorService {
  private logger = inject(LoggingService);

  // Reactive error counts
  totalErrors = signal(0);
  criticalErrors = signal(0);
  recentErrors = signal<any[]>([]);

  constructor() {
    // Update counts every 5 seconds
    interval(5000).subscribe(() => {
      this.updateCounts();
    });

    // Initial update
    this.updateCounts();
  }

  private updateCounts(): void {
    const stats = this.logger.getStatistics();
    this.totalErrors.set(stats.totalErrors);
    this.criticalErrors.set(stats.bySeverity['critical'] || 0);

    // Get last 5 errors
    const logs = this.logger.getLogs();
    this.recentErrors.set(logs.slice(0, 5));
  }

  /**
   * Get alert level based on error count
   */
  getAlertLevel(): 'normal' | 'warning' | 'critical' {
    if (this.criticalErrors() > 10) return 'critical';
    if (this.criticalErrors() > 5) return 'warning';
    return 'normal';
  }

  /**
   * Check if specific endpoint is failing frequently
   */
  isEndpointFailing(endpoint: string, threshold = 3): boolean {
    const errors = this.logger.getLogsByEndpoint(endpoint);
    return errors.length >= threshold;
  }
}
```

## Example 7: User-Facing Error Handler

```typescript
// src/app/shared/utils/error-handler.util.ts

/**
 * Convert technical errors to user-friendly messages
 */
export class ErrorMessageHandler {
  static getUserFriendlyMessage(statusCode: number): string {
    const messages: Record<number, string> = {
      0: 'Cannot connect to the server. Please check your internet connection.',
      400: 'The request was invalid. Please check your input and try again.',
      401: 'You need to log in to access this resource.',
      403: 'You do not have permission to access this resource.',
      404: 'The requested resource was not found.',
      408: 'The request took too long. Please try again.',
      409: 'There was a conflict with your request. Please refresh and try again.',
      422: 'The data you provided is invalid. Please check and try again.',
      429: 'Too many requests. Please wait a moment and try again.',
      500: 'An unexpected server error occurred. Please try again later.',
      502: 'The server is temporarily unavailable. Please try again later.',
      503: 'The service is currently unavailable. Please try again later.',
      504: 'The server took too long to respond. Please try again.',
    };

    return messages[statusCode] || 'An unexpected error occurred. Please try again.';
  }

  static getActionMessage(statusCode: number): string {
    if (statusCode === 0) return 'Check your connection';
    if (statusCode === 401) return 'Please log in';
    if (statusCode === 403) return 'Contact support';
    if (statusCode === 404) return 'Go back';
    if (statusCode >= 500) return 'Try again later';
    return 'Try again';
  }
}

// Usage in component:
import { ErrorMessageHandler } from '@app/shared/utils/error-handler.util';

this.toast.error(ErrorMessageHandler.getUserFriendlyMessage(error.status));
```

## Example 8: Automated Error Reporting

```typescript
// src/app/core/services/error-reporter.service.ts
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { LoggingService } from './logging.service';
import { interval, switchMap, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class ErrorReporterService {
  private http = inject(HttpClient);
  private logger = inject(LoggingService);

  /**
   * Start automatic error reporting to backend
   * Sends critical errors every 5 minutes
   */
  startAutoReporting(): void {
    interval(5 * 60 * 1000) // Every 5 minutes
      .pipe(
        switchMap(() => {
          const criticalErrors = this.logger.getLogsBySeverity('critical');

          if (criticalErrors.length === 0) {
            return of(null);
          }

          return this.http.post('/api/logs/batch', criticalErrors).pipe(
            catchError(() => of(null)) // Silently fail
          );
        })
      )
      .subscribe();
  }

  /**
   * Send error report immediately
   */
  sendErrorReport(errorId: string): void {
    const logs = this.logger.getLogs();
    const error = logs.find((log) => log.id === errorId);

    if (error) {
      this.http.post('/api/logs/report', error).subscribe({
        next: () => console.log('Error reported successfully'),
        error: () => console.error('Failed to report error'),
      });
    }
  }
}
```

## Example 9: Error Recovery Strategy

```typescript
// src/app/core/services/retry.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { retry, catchError, throwError, timer } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class RetryService {
  constructor(private http: HttpClient) {}

  /**
   * Make HTTP request with automatic retry on failure
   */
  requestWithRetry<T>(url: string, maxRetries = 3, delayMs = 1000) {
    return this.http.get<T>(url).pipe(
      retry({
        count: maxRetries,
        delay: (error, retryCount) => {
          // Exponential backoff: 1s, 2s, 4s...
          const delay = delayMs * Math.pow(2, retryCount - 1);
          console.log(`Retry attempt ${retryCount} after ${delay}ms`);
          return timer(delay);
        },
      }),
      catchError((error) => {
        console.error(`Failed after ${maxRetries} retries`);
        return throwError(() => error);
      })
    );
  }
}
```

## Example 10: Integrating with Existing Components

```typescript
// In any existing component
import { Component, inject } from '@angular/core';
import { LoggingService } from '@app/core/services/logging.service';

@Component({
  selector: 'app-existing-component',
  template: `...`,
})
export class ExistingComponent {
  private logger = inject(LoggingService);

  someMethod(): void {
    try {
      // Your existing code
      this.riskyOperation();
    } catch (error: any) {
      // Log the error
      this.logger.logError({
        timestamp: new Date().toISOString(),
        message: error.message,
        statusCode: 500,
        endpoint: 'N/A',
        stackTrace: error.stack,
      });

      // Handle gracefully
      console.error('Operation failed:', error);
    }
  }

  riskyOperation(): void {
    // Code that might throw
  }
}
```

---

These examples demonstrate real-world usage patterns for the error handling system. You can copy and adapt them to your specific needs!
