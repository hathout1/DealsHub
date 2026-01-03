# Complete Error Handling Documentation

This document provides a comprehensive overview of all error handling mechanisms in the DealHub-Web application.

## Table of Contents

- [Overview](#overview)
- [Core Error Handlers](#core-error-handlers)
- [HTTP Error Interceptor](#http-error-interceptor)
- [Service-Level Error Handlers](#service-level-error-handlers)
- [Error Services](#error-services)
- [Component Error Handling Patterns](#component-error-handling-patterns)
- [Best Practices](#best-practices)

---

## Overview

The application uses a multi-layered error handling approach:

1. **Global Error Handler** - Catches all unhandled Angular errors
2. **HTTP Interceptor** - Handles HTTP errors globally with smart defaults
3. **Service-Level Handlers** - Specific error handling in services
4. **Component-Level Handlers** - UI-specific error handling
5. **User-Friendly Error Services** - Transform technical errors to user messages
6. **Suspension Notice Service** - Handle account suspension errors
7. **Toast Service** - Display error messages to users

---

## Core Error Handlers

### 1. Global Error Handler

**Location:** `src/app/core/handlers/global-error.handler.ts`

**Purpose:** Captures all unhandled JavaScript errors in the Angular application.

**Features:**

- Logs errors to LoggingService
- Redirects to error pages based on error type
- SSR-safe (only redirects in browser context)

**Implementation:**

```typescript
@Injectable()
export class GlobalErrorHandler implements ErrorHandler {
  handleError(error: any): void {
    const isBrowser = isPlatformBrowser(this.platformId);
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

    // Redirect to appropriate error page (only in browser)
    if (isBrowser) {
      this.redirectToErrorPage(statusCode);
    }
  }
}
```

**Error Message Extraction:**

```typescript
private extractErrorMessage(error: any): string {
  if (typeof error === 'string') return error;
  if (error?.error?.message) return error.error.message;
  if (error?.message) return error.message;
  if (error?.statusText) return error.statusText;
  return 'An unexpected error occurred';
}
```

**Status Code Extraction:**

```typescript
private extractStatusCode(error: any): number {
  if (error?.status) return error.status;
  if (error?.error?.status) return error.error.status;
  if (error?.name === 'HttpErrorResponse' && error?.status === 0) return 0;
  return 500; // Default to internal server error
}
```

**Configuration:**

```typescript
// app.config.ts
providers: [{ provide: ErrorHandler, useClass: GlobalErrorHandler }];
```

---

## HTTP Error Interceptor

**Location:** `src/app/core/interceptors/error.interceptor.ts`

**Purpose:** Intercepts all HTTP errors and provides smart defaults for different error types.

### Features

#### 1. Pending Backend Endpoint Handling

```typescript
const PENDING_BACKEND_ENDPOINTS: string[] = [
  // List of endpoints not yet implemented
];

// Returns empty data instead of throwing errors
function getEmptyResponseForEndpoint(url: string): any {
  // Paginated endpoints
  if (url.includes('pending-requests') || url.includes('list')) {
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

  // Array endpoints
  if (url.includes('/trending') || url.includes('/featured')) {
    return [];
  }

  // Single entity endpoints
  if (url.includes('/profile') || url.includes('/me')) {
    return null;
  }

  return [];
}
```

#### 2. 401 Unauthorized Handling

```typescript
if (error.status === 401) {
  console.warn('🔐 [Auth] Session expired or invalid token (401)');

  const hasToken = tokenService.getAccessToken();

  if (hasToken) {
    // Stop SignalR connection
    signalRService.stop().catch((err) => console.error('❌ SignalR stop failed:', err));

    // Clear tokens from localStorage
    tokenService.clear();

    // Clear user session
    sessionStore.clear();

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
```

#### 3. 403 Forbidden Handling

```typescript
if (error.status === 403) {
  console.warn('🚫 [Auth] Access denied:', req.url);

  if (!isSuspension && showGlobalToast) {
    friendlyErrors.present(error, {
      action: 'perform this action',
      fallbackMessage: "You don't have permission to do that yet.",
    });
  }
}
```

#### 4. 500+ Server Error Handling

```typescript
if (error.status >= 500) {
  console.error('💥 [Server Error]', error.status, req.url);

  if (showGlobalToast) {
    friendlyErrors.present(error, {
      fallbackMessage: "We're having trouble on our side. Please try again later.",
    });
  }
}
```

#### 5. Network Error Handling (Status 0)

```typescript
if (error.status === 0 && !isPending) {
  console.error('🌐 [Network] Connection failed:', req.url);

  if (showGlobalToast) {
    friendlyErrors.present(error, {
      fallbackMessage:
        "We're having trouble reaching the server. Check your connection and try again.",
    });
  }
}
```

#### 6. SSL/Certificate Error Handling (SSR)

```typescript
if (error.status === 0 && isPending) {
  const errorMessage = error.error?.cause?.code || error.message || '';

  if (
    errorMessage.includes('SELF_SIGNED') ||
    errorMessage.includes('certificate') ||
    errorMessage.includes('fetch failed')
  ) {
    console.debug(`⏳ [SSR/SSL] ${req.url} - backend unavailable, returning empty data`);
    return of(getEmptyResponseForEndpoint(req.url));
  }
}
```

#### 7. Suspension Detection

```typescript
const suspensionHandled = suspensionNotice.handleError(error, { showToast: false });
const isSuspension = !!suspensionHandled;

// Skip generic error messages for suspension errors
if (!isSuspension && showGlobalToast) {
  friendlyErrors.present(error, {
    /* ... */
  });
}
```

#### 8. Logging

```typescript
logger.logHttpError({
  timestamp: new Date().toISOString(),
  message: error.message || 'HTTP Error',
  stackTrace: error.error?.stack || '',
  statusCode: error.status,
  endpoint: req.url,
  requestMethod: req.method,
  responseBody: error.error,
});
```

### Context Token for Global Toast Control

```typescript
// Enable global error toast for specific requests
export const SHOW_GLOBAL_ERROR_TOAST = new HttpContextToken<boolean>(() => false);

// Usage in service
this.http.get<Data>('/api/endpoint', {
  context: new HttpContext().set(SHOW_GLOBAL_ERROR_TOAST, true),
});
```

---

## Service-Level Error Handlers

### 1. GovernorateService

**Location:** `src/app/core/services/governorate.service.ts`

```typescript
private handleError(error: HttpErrorResponse): Observable<never> {
  let errorMessage = 'An error occurred';

  if (error.error instanceof ErrorEvent) {
    errorMessage = `Network error: ${error.error.message}`;
  } else {
    switch (error.status) {
      case 400:
        errorMessage = 'Bad request. Please check your input.';
        break;
      case 404:
        errorMessage = 'Resource not found.';
        break;
      case 500:
        errorMessage = 'Server error. Please try again later.';
        break;
      default:
        errorMessage = `Error ${error.status}`;
    }
  }

  console.error('[GovernorateService]', errorMessage, error.status);
  return throwError(() => new Error(errorMessage));
}
```

**Usage:**

```typescript
getGovernorates(): Observable<Governorate[]> {
  return this.http.get<Governorate[]>(this.baseUrl)
    .pipe(
      retry(1),
      catchError(this.handleError)
    );
}
```

### 2. AuthService

**Location:** `src/app/core/services/auth.service.ts`

```typescript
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

login(payload: LoginRequest): Observable<AppUser> {
  return this.http.post<LoginResponse>(`${this.authUrl}/login`, payload).pipe(
    timeout(10000),
    catchError((err) => {
      if (err.name === 'TimeoutError') {
        console.error('[AuthService] Login timeout');
        return throwError(() => new Error('Request timeout. Backend may be offline.'));
      }
      console.error('[AuthService] Login failed:', err.status);
      return throwError(() => err);
    })
  );
}
```

### 3. UserService

**Location:** `src/app/core/services/user.service.ts`

```typescript
getProfile(): Observable<UserProfileDto> {
  return this.http.get<UserProfileDto>(`${this.apiUrl}/me`).pipe(
    catchError((err) => {
      console.error('[UserService] Failed to fetch profile:', err.status);
      this.profileLoading$.next(false);
      return throwError(() => err);
    })
  );
}

updateProfile(payload: UpdateProfileDto): Observable<UserProfileDto> {
  return this.http.put<UserProfileDto>(`${this.apiUrl}/me`, payload).pipe(
    catchError((err) => {
      console.error('[UserService] Profile update failed:', err.status);
      return throwError(() => err);
    })
  );
}

changePassword(request: ChangePasswordRequest): Observable<any> {
  return this.http.post(`${this.apiUrl}/me/change-password`, request).pipe(
    catchError((err) => {
      console.error('[UserService] Password change failed:', err.status);
      return throwError(() => err);
    })
  );
}
```

---

## Error Services

### 1. FriendlyErrorService

**Location:** `src/app/shared/services/friendly-error.service.ts`

**Purpose:** Transforms technical HTTP errors into user-friendly messages.

**Interface:**

```typescript
export interface ErrorNoticeContext {
  action?: string; // e.g., "save your changes"
  entity?: string; // e.g., "offer", "hub"
  fallbackMessage?: string; // Custom fallback message
  toastDuration?: number; // Toast display duration
  showToast?: boolean; // Whether to show toast
}

export interface ErrorNotice {
  status?: number;
  message: string;
  type: ToastType;
  sourceMessage: string | null;
  isValidation: boolean;
  validationMessages: string[];
  isRateLimited: boolean;
  nextAvailableAt: Date | null;
}
```

**Main Method:**

```typescript
present(error: any, context?: ErrorNoticeContext): ErrorNotice
```

**Error Type Handling:**

| Status Code | Message Template                                                                 | Toast Type |
| ----------- | -------------------------------------------------------------------------------- | ---------- |
| 0           | "We're having trouble reaching the server. Check your connection and try again." | error      |
| 401         | "Please sign in to {action}."                                                    | warning    |
| 403         | "You don't have permission to {action} yet."                                     | warning    |
| 404         | "We couldn't find that {entity}."                                                | info       |
| 409         | "Another update happened while you were working. Refresh and try again."         | warning    |
| 422/400     | "We need a quick update before we can finish that."                              | warning    |
| 429         | "You're doing that a bit too often. Please wait a moment and try again."         | warning    |
| 500+        | "We're having trouble on our side. Please try again later."                      | error      |

**Validation Error Handling:**

```typescript
private extractValidationMessages(error: any): string[] {
  const bag = error?.error?.errors;
  if (!bag) return [];

  const messages: string[] = [];

  // Array format
  if (Array.isArray(bag)) {
    bag.forEach((value) => {
      if (typeof value === 'string' && value.trim()) {
        messages.push(this.cleanMessage(value));
      }
    });
    return messages;
  }

  // Object format { field: ["error1", "error2"] }
  if (typeof bag === 'object') {
    Object.entries(bag).forEach(([field, raw]) => {
      const items = Array.isArray(raw) ? raw : [raw];
      const fieldLabel = this.humanizeFieldName(field);
      const text = items
        .filter((value) => typeof value === 'string' && value.trim())
        .map((value) => `${fieldLabel}: ${this.cleanMessage(value)}`);
      messages.push(...text);
    });
  }

  return messages;
}
```

**Usage Examples:**

```typescript
// Basic usage
friendlyErrors.present(error);

// With context
friendlyErrors.present(error, {
  action: 'save your changes',
  entity: 'offer',
  fallbackMessage: 'Unable to save offer',
});

// No toast, just return notice
const notice = friendlyErrors.present(error, { showToast: false });
```

### 2. SuspensionNoticeService

**Location:** `src/app/shared/services/suspension-notice.service.ts`

**Purpose:** Detects and handles account suspension errors specifically.

**Interface:**

```typescript
export interface SuspensionNoticeContext {
  action?: string;
  fallbackMessage?: string;
  toastDuration?: number;
  showToast?: boolean;
}

export interface SuspensionNotice {
  reason: string | null;
  message: string;
}
```

**Main Method:**

```typescript
handleError(err: any, context?: SuspensionNoticeContext): SuspensionNotice | null
```

**Detection Logic:**

```typescript
const status = Number(err?.status ?? err?.statusCode ?? err?.error?.status ?? NaN);
const code = String(err?.error?.code ?? err?.error?.errorCode ?? '').toLowerCase();
const message = String(err?.error?.message ?? err?.message ?? '').toLowerCase();
const reasonRaw = String(err?.error?.reason ?? '').toLowerCase();

const textForMatch = `${message} ${reasonRaw} ${code}`;
const statusSuggestsSuspension = status === 403 || status === 423;
const textSuggestsSuspension = textForMatch.includes('suspend') || textForMatch.includes('locked');

if (!statusSuggestsSuspension && !textSuggestsSuspension) {
  return null; // Not a suspension error
}

if (!textSuggestsSuspension) {
  return null; // Status suggests suspension but text doesn't confirm
}

// Extract reason and build notice
const reason = this.resolveReason(err);
const notice = this.buildNotice(reason, context);
```

**Message Building:**

```typescript
private buildNotice(
  reason: string | null | undefined,
  context?: SuspensionNoticeContext
): SuspensionNotice {
  const trimmedReason = typeof reason === 'string' ? reason.trim() : '';
  const fallback = context?.fallbackMessage ??
    'Your account is temporarily suspended. Please contact support if you believe this is a mistake.';
  const prefix = context?.action
    ? `You can't ${context.action} right now.`
    : 'Your account access is limited at the moment.';
  const message = `${prefix} ${trimmedReason || fallback}`
    .replace(/\s+/g, ' ')
    .trim();

  return {
    reason: trimmedReason || null,
    message,
  };
}
```

**Usage Examples:**

```typescript
// In error handler
const notice = suspensionNotice.handleError(err, {
  action: 'create offers',
  showToast: true,
});

if (notice) {
  // Update UI to show suspension state
  this.isSuspended = true;
  this.suspensionReason = notice.reason;
}

// Explicit notification
suspensionNotice.notify('Violation of community guidelines', {
  action: 'send messages',
});
```

### 3. ToastService

**Location:** `src/app/shared/services/toast.service.ts`

**Purpose:** Displays toast notifications to users.

**Toast Types:**

```typescript
export type ToastType = 'info' | 'success' | 'warning' | 'error';
```

**Methods:**

```typescript
success(message: string, duration?: number): void
error(message: string, duration?: number): void
warning(message: string, duration?: number): void
info(message: string, duration?: number): void
```

**Integration:**

```typescript
// Automatic integration via FriendlyErrorService
friendlyErrors.present(error); // Shows toast automatically

// Manual usage
toast.error('Failed to save changes');
toast.warning('Session expired', 6000);
toast.success('Offer created successfully');
```

---

## Component Error Handling Patterns

### Pattern 1: Subscribe with Error Handler

```typescript
this.offersService.createOffer(data).subscribe({
  next: (offer) => {
    this.toast.success('Offer created successfully!');
    this.router.navigate(['/offers', offer.id]);
  },
  error: (err) => {
    console.error('[CreateOffer] Failed:', err);

    // Check for suspension
    const notice = this.suspensionNotice.handleError(err, {
      action: 'create offers',
    });

    if (notice) {
      this.isSuspended = true;
      return;
    }

    // Show friendly error
    this.friendlyErrors.present(err, {
      action: 'create your offer',
      fallbackMessage: 'Unable to create offer at this time',
    });
  },
});
```

### Pattern 2: catchError with UI State Management

```typescript
loadOffers(): void {
  this.loading = true;
  this.error = null;

  this.offersService.getOffers({ pageNumber: 1, pageSize: 10 }).pipe(
    catchError((err) => {
      console.error('[Offers] Load failed:', err);
      this.error = 'Failed to load offers';
      this.friendlyErrors.present(err, { showToast: true });
      return of({ items: [], totalCount: 0 } as PaginatedResult<OfferDto>);
    }),
    finalize(() => {
      this.loading = false;
    })
  ).subscribe((result) => {
    this.offers = result.items;
    this.totalCount = result.totalCount;
  });
}
```

### Pattern 3: Multiple Error Checks

```typescript
createHub(data: CreateHubDto): void {
  this.loading = true;

  this.hubsService.createHub(data).subscribe({
    next: (hub) => {
      this.toast.success('Hub created successfully!');
      this.router.navigate(['/hubs', hub.hubCode]);
    },
    error: (err) => {
      this.loading = false;

      // 1. Check for suspension
      const suspensionNotice = this.suspensionNotice.handleError(err, {
        action: 'create hubs',
        showToast: false
      });

      if (suspensionNotice) {
        this.isSuspended = true;
        this.suspensionReason = suspensionNotice.reason;
        this.toast.warning(suspensionNotice.message, 8000);
        return;
      }

      // 2. Check for specific error codes
      if (err.status === 409) {
        this.toast.error('A hub with similar details already exists');
        return;
      }

      // 3. Show generic friendly error
      this.friendlyErrors.present(err, {
        action: 'create your hub',
        fallbackMessage: 'Unable to create hub at this time'
      });
    }
  });
}
```

### Pattern 4: Silent Error Handling (Background Operations)

```typescript
refreshData(): void {
  this.dataService.getData().pipe(
    catchError((err) => {
      console.error('[Background] Refresh failed:', err);
      // Don't show toast for background operations
      return of([]);
    })
  ).subscribe((data) => {
    this.data = data;
  });
}
```

### Pattern 5: Retry with Exponential Backoff

```typescript
loadCriticalData(): void {
  this.dataService.getData().pipe(
    retryWhen(errors =>
      errors.pipe(
        scan((retryCount, err) => {
          if (retryCount >= 3) {
            throw err;
          }
          console.log(`Retry ${retryCount + 1}/3`);
          return retryCount + 1;
        }, 0),
        delay(1000)
      )
    ),
    catchError((err) => {
      this.friendlyErrors.present(err, {
        fallbackMessage: 'Unable to load data after multiple attempts'
      });
      return of(null);
    })
  ).subscribe((data) => {
    this.data = data;
  });
}
```

---

## Best Practices

### 1. **Always Handle Errors at Component Level**

```typescript
// ✅ Good - Handle errors explicitly
this.service.getData().subscribe({
  next: (data) => {
    /* ... */
  },
  error: (err) => {
    this.friendlyErrors.present(err);
  },
});

// ❌ Bad - Unhandled errors
this.service.getData().subscribe((data) => {
  // No error handler
});
```

### 2. **Use Context for Better Error Messages**

```typescript
// ✅ Good - Context provides better UX
this.friendlyErrors.present(error, {
  action: 'save your changes',
  entity: 'offer',
  fallbackMessage: 'Unable to save offer',
});

// ❌ Bad - Generic message
this.friendlyErrors.present(error);
```

### 3. **Check for Suspension Before Generic Errors**

```typescript
// ✅ Good - Check suspension first
error: (err) => {
  const notice = this.suspensionNotice.handleError(err);
  if (notice) {
    this.isSuspended = true;
    return; // Don't show generic error
  }
  this.friendlyErrors.present(err);
};

// ❌ Bad - Show both suspension and generic error
error: (err) => {
  this.suspensionNotice.handleError(err);
  this.friendlyErrors.present(err); // Shows duplicate messages
};
```

### 4. **Log Errors for Debugging**

```typescript
// ✅ Good - Log before presenting
error: (err) => {
  console.error('[ComponentName] Operation failed:', err);
  this.friendlyErrors.present(err, {
    /* ... */
  });
};

// ❌ Bad - No logging
error: (err) => {
  this.friendlyErrors.present(err);
};
```

### 5. **Use finalize() for Loading States**

```typescript
// ✅ Good - Loading state cleared in both success and error
this.loading = true;
this.service
  .getData()
  .pipe(finalize(() => (this.loading = false)))
  .subscribe({
    next: (data) => {
      /* ... */
    },
    error: (err) => {
      /* ... */
    },
  });

// ❌ Bad - Loading state not cleared on error
this.loading = true;
this.service.getData().subscribe({
  next: (data) => {
    this.loading = false;
    // ...
  },
  error: (err) => {
    // Loading state stuck at true!
  },
});
```

### 6. **Return Empty Data for Graceful Degradation**

```typescript
// ✅ Good - Return empty data on error
loadOffers(): void {
  this.service.getOffers().pipe(
    catchError((err) => {
      this.friendlyErrors.present(err);
      return of({ items: [], totalCount: 0 });
    })
  ).subscribe((result) => {
    this.offers = result.items;
  });
}

// ❌ Bad - Leave data undefined on error
loadOffers(): void {
  this.service.getOffers().subscribe({
    next: (result) => this.offers = result.items,
    error: (err) => {
      this.friendlyErrors.present(err);
      // this.offers is undefined, causing template errors
    }
  });
}
```

### 7. **Use showToast: false for Component-Level Handling**

```typescript
// ✅ Good - Get notice without showing toast
const notice = this.friendlyErrors.present(error, {
  showToast: false,
});

if (notice.isValidation) {
  // Show validation errors in form
  this.validationErrors = notice.validationMessages;
} else {
  // Show generic error message
  this.errorMessage = notice.message;
}

// ❌ Bad - Toast shown when you want custom UI
this.friendlyErrors.present(error); // Toast appears
this.errorMessage = 'Custom error'; // Shows duplicate message
```

### 8. **Don't Show Toasts for Background Operations**

```typescript
// ✅ Good - Silent background refresh
refreshData(): void {
  this.service.getData().pipe(
    catchError((err) => {
      console.error('[Background] Refresh failed:', err);
      return of(this.cachedData);
    })
  ).subscribe((data) => this.data = data);
}

// ❌ Bad - Annoying toasts during auto-refresh
refreshData(): void {
  this.service.getData().subscribe({
    error: (err) => {
      this.friendlyErrors.present(err); // Toast every 5 seconds!
    }
  });
}
```

### 9. **Use HTTP Context for Global Toast Control**

```typescript
// ✅ Good - Opt-in to global error toast
this.http
  .get<Data>('/api/critical-data', {
    context: new HttpContext().set(SHOW_GLOBAL_ERROR_TOAST, true),
  })
  .subscribe();

// ❌ Bad - Every 404 shows a toast
this.http.get<Data>('/api/optional-data').subscribe();
```

### 10. **Handle Timeouts Appropriately**

```typescript
// ✅ Good - Handle timeout separately
this.service
  .getData()
  .pipe(
    timeout(5000),
    catchError((err) => {
      if (err.name === 'TimeoutError') {
        this.toast.warning('Request is taking longer than usual...');
        return of(null);
      }
      this.friendlyErrors.present(err);
      return of(null);
    })
  )
  .subscribe();

// ❌ Bad - Generic error for timeout
this.service
  .getData()
  .pipe(timeout(5000))
  .subscribe({
    error: (err) => {
      // Timeout shown as generic error
      this.friendlyErrors.present(err);
    },
  });
```

---

## Error Flow Summary

```
User Action
    ↓
Component makes HTTP request
    ↓
HTTP Interceptor intercepts request
    ↓
Backend returns error
    ↓
┌─────────────────────────────────┐
│   HTTP Error Interceptor        │
├─────────────────────────────────┤
│ 1. Log error to LoggingService  │
│ 2. Check if pending endpoint    │
│    → Return empty data           │
│ 3. Check status code             │
│    → 401: Clear session & logout │
│    → 403: Check suspension       │
│    → 500+: Log server error      │
│ 4. Re-throw error                │
└─────────────────────────────────┘
    ↓
Component error handler
    ↓
┌─────────────────────────────────┐
│   Component Error Handling      │
├─────────────────────────────────┤
│ 1. Check SuspensionNotice       │
│    → Update UI if suspended      │
│ 2. Check FriendlyErrorService   │
│    → Show user-friendly message  │
│ 3. Update loading states        │
│ 4. Log error for debugging      │
└─────────────────────────────────┘
    ↓
Toast notification shown to user
    ↓
UI updated with error state
```

---

## Summary

The DealHub-Web application implements a comprehensive, multi-layered error handling system that:

1. **Catches all errors** - Global handler ensures no error goes unnoticed
2. **Provides smart defaults** - HTTP interceptor handles common cases automatically
3. **User-friendly messages** - FriendlyErrorService transforms technical errors
4. **Account suspension detection** - SuspensionNoticeService handles special cases
5. **Flexible component handling** - Components can override default behavior
6. **Comprehensive logging** - All errors logged for debugging
7. **Graceful degradation** - Empty data returned instead of crashes
8. **SSR-safe** - Handles server-side rendering scenarios

All error handlers work together to provide a seamless, user-friendly error experience while maintaining detailed logs for developers.
