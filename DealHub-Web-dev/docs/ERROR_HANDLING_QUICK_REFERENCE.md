# Error Handling System - Quick Reference

## 🚀 Quick Start

### View Error Pages

```
http://localhost:4200/error/not-found
http://localhost:4200/error/server-error
http://localhost:4200/error/unauthorized
http://localhost:4200/error/forbidden
http://localhost:4200/error/no-connection
```

### View Error Logs (Admin Only)

```
http://localhost:4200/admin/logs
```

## 📋 Common Usage Examples

### 1. Log Custom Errors

```typescript
import { LoggingService } from '@app/core/services/logging.service';

constructor(private logger: LoggingService) {}

// Simple error log
this.logger.logError({
  timestamp: new Date().toISOString(),
  message: 'Something went wrong',
  statusCode: 500,
  endpoint: '/api/my-endpoint',
});
```

### 2. Navigate to Error Pages

```typescript
import { Router } from '@angular/router';

constructor(private router: Router) {}

// Navigate to specific error page
this.router.navigate(['/error/not-found']);
this.router.navigate(['/error/unauthorized']);
```

### 3. Get Error Statistics

```typescript
const stats = this.logger.getStatistics();
console.log(stats.totalErrors); // Total number of errors
console.log(stats.bySeverity); // { critical: 5, error: 10, ... }
console.log(stats.byStatusCode); // { 404: 3, 500: 2, ... }
console.log(stats.topEndpoints); // Most failing endpoints
```

### 4. Filter Logs

```typescript
// Get critical errors only
const critical = this.logger.getLogsBySeverity('critical');

// Get 404 errors
const notFound = this.logger.getLogsByStatusCode(404);

// Get errors from specific endpoint
const offerErrors = this.logger.getLogsByEndpoint('/api/offers');
```

### 5. Export Logs

```typescript
// Get JSON string of all logs
const json = this.logger.exportLogs();

// Download as file (in component)
exportLogs(): void {
  const json = this.logger.exportLogs();
  const blob = new Blob([json], { type: 'application/json' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `logs-${Date.now()}.json`;
  link.click();
}
```

## 🎯 Error Status Code Mapping

| Status Code | Error Type    | Error Page             | Severity |
| ----------- | ------------- | ---------------------- | -------- |
| 0           | Network Error | `/error/no-connection` | Critical |
| 401         | Unauthorized  | `/error/unauthorized`  | Warning  |
| 403         | Forbidden     | `/error/forbidden`     | Warning  |
| 404         | Not Found     | `/error/not-found`     | Info     |
| 500+        | Server Error  | `/error/server-error`  | Critical |

## 🔔 Automatic Error Handling

The system automatically handles:

- ✅ All HTTP errors (via error interceptor)
- ✅ All unhandled JavaScript errors (via global error handler)
- ✅ Network connection issues
- ✅ Authentication errors (401, 403)
- ✅ Server errors (500+)

## 🎨 Log Dashboard Features

### Statistics Cards

- Total Errors
- Critical Count
- Error Count
- Info Count

### Filters

- **Severity**: All, Critical, Error, Warning, Info
- **Status Code**: All, 0, 401, 403, 404, 500
- **Search**: Search by endpoint or message

### Sorting

- By Timestamp (newest/oldest)
- By Status Code
- By Severity

### Actions

- **Export JSON**: Download all logs
- **Clear Logs**: Delete all stored logs

## 🤖 AI Agent Analysis

Logs are stored in machine-readable JSON format:

```json
{
  "id": "unique-id",
  "timestamp": "ISO-8601-date",
  "message": "Error message",
  "statusCode": 404,
  "endpoint": "/api/endpoint",
  "severity": "critical|error|warning|info",
  "stackTrace": "Error stack...",
  "userAgent": "Browser info",
  "url": "Page URL"
}
```

AI agents can:

1. Read logs from localStorage key: `dh_error_logs`
2. Detect patterns and repeated failures
3. Suggest fixes based on error types
4. Highlight problematic endpoints

## 🔧 Configuration

### Enable Backend Logging

```typescript
// In src/app/core/services/logging.service.ts
private readonly SEND_TO_BACKEND = true;
```

### Change Max Logs

```typescript
// In src/app/core/services/logging.service.ts
private readonly MAX_LOGS = 200; // Default is 100
```

### Customize Error Pages

Edit components in:

- `src/app/components/error-pages/*.component.ts`

### Customize Log Dashboard

Edit:

- `src/app/components/error-logs/error-logs.component.ts`
- `src/app/components/error-logs/error-logs.component.scss`

## 📱 Mobile Responsive

All error pages and the log dashboard are fully responsive and mobile-friendly.

## 🔐 Access Control

- Error pages: Public (anyone can view)
- Log dashboard (`/admin/logs`): Admin only (protected by `authGuard` + `roleGuard`)

## 💡 Tips

1. **Monitor Critical Errors**: Focus on `severity: 'critical'` logs
2. **Check Top Endpoints**: Identify which APIs fail most often
3. **Export Regularly**: Download logs before clearing for historical analysis
4. **Network Errors**: Status code `0` indicates connection issues
5. **Auth Issues**: Status codes `401`/`403` indicate authentication problems

## 🎯 Testing

### Trigger Errors Manually

```typescript
// In any component

// 1. Throw unhandled error
throw new Error('Test error');

// 2. Trigger HTTP error
this.http.get('/api/nonexistent-endpoint').subscribe();

// 3. Navigate to error page
this.router.navigate(['/error/not-found']);
```

### View Generated Logs

1. Open DevTools Console
2. Type: `JSON.parse(localStorage.getItem('dh_error_logs'))`
3. View all stored logs

## 📊 Example Log Entry

```json
{
  "id": "1733272800000-abc123xyz",
  "timestamp": "2025-12-03T10:30:00.000Z",
  "message": "Network connection failed",
  "stackTrace": "Error: fetch failed...",
  "statusCode": 0,
  "endpoint": "/api/offers/trending",
  "userAgent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)...",
  "url": "http://localhost:4200/home",
  "severity": "critical",
  "requestMethod": "GET",
  "responseBody": null
}
```

---

**Need Help?** Check the full documentation at `docs/ERROR_HANDLING_SYSTEM.md`
