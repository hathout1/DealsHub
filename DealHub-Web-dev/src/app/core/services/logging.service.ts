import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { catchError, of } from 'rxjs';

export interface ErrorLog {
  id?: string;
  timestamp: string;
  message: string;
  stackTrace?: string;
  statusCode: number;
  endpoint: string;
  userAgent?: string;
  url?: string;
  userId?: string;
  severity?: 'info' | 'warning' | 'error' | 'critical';
}

export interface HttpErrorLog extends ErrorLog {
  requestMethod?: string;
  requestHeaders?: any;
  responseBody?: any;
}

/**
 * Centralized logging service for error tracking and debugging.
 *
 * Features:
 * - Stores logs in localStorage for client-side debugging
 * - Can send logs to backend API for centralized monitoring
 * - Provides structured JSON logs for AI agent analysis
 * - SSR-safe (only accesses localStorage in browser)
 * - Automatic log retention (keeps last 100 logs)
 */
@Injectable({ providedIn: 'root' })
export class LoggingService {
  private readonly STORAGE_KEY = 'dh_error_logs';
  private readonly MAX_LOGS = 100;
  private readonly SEND_TO_BACKEND = false; // Set to true to enable backend logging

  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);

  /**
   * Log a general error
   */
  logError(log: ErrorLog): void {
    const enrichedLog: ErrorLog = {
      ...log,
      id: this.generateId(),
      severity: this.determineSeverity(log.statusCode),
    };

    this.saveLog(enrichedLog);

    if (this.SEND_TO_BACKEND) {
      this.sendToBackend(enrichedLog);
    }
  }

  /**
   * Log an HTTP error with additional request/response details
   */
  logHttpError(log: HttpErrorLog): void {
    const enrichedLog: HttpErrorLog = {
      ...log,
      id: this.generateId(),
      severity: this.determineSeverity(log.statusCode),
    };

    this.saveLog(enrichedLog);

    if (this.SEND_TO_BACKEND) {
      this.sendToBackend(enrichedLog);
    }
  }

  /**
   * Get all logs from localStorage
   */
  getLogs(): ErrorLog[] {
    if (!isPlatformBrowser(this.platformId)) {
      return [];
    }

    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('[LoggingService] Error reading logs:', error);
      return [];
    }
  }

  /**
   * Clear all logs from localStorage
   */
  clearLogs(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    try {
      localStorage.removeItem(this.STORAGE_KEY);
      console.log('[LoggingService] Logs cleared');
    } catch (error) {
      console.error('[LoggingService] Error clearing logs:', error);
    }
  }

  /**
   * Export logs as JSON
   */
  exportLogs(): string {
    const logs = this.getLogs();
    return JSON.stringify(logs, null, 2);
  }

  /**
   * Get logs filtered by severity
   */
  getLogsBySeverity(severity: ErrorLog['severity']): ErrorLog[] {
    return this.getLogs().filter((log) => log.severity === severity);
  }

  /**
   * Get logs filtered by status code
   */
  getLogsByStatusCode(statusCode: number): ErrorLog[] {
    return this.getLogs().filter((log) => log.statusCode === statusCode);
  }

  /**
   * Get logs filtered by endpoint
   */
  getLogsByEndpoint(endpoint: string): ErrorLog[] {
    return this.getLogs().filter((log) => log.endpoint.includes(endpoint));
  }

  /**
   * Get logs within a date range
   */
  getLogsByDateRange(startDate: Date, endDate: Date): ErrorLog[] {
    return this.getLogs().filter((log) => {
      const logDate = new Date(log.timestamp);
      return logDate >= startDate && logDate <= endDate;
    });
  }

  /**
   * Get error statistics
   */
  getStatistics(): {
    totalErrors: number;
    byStatusCode: Record<number, number>;
    bySeverity: Record<string, number>;
    topEndpoints: Array<{ endpoint: string; count: number }>;
  } {
    const logs = this.getLogs();

    const byStatusCode: Record<number, number> = {};
    const bySeverity: Record<string, number> = {};
    const endpointCounts: Record<string, number> = {};

    logs.forEach((log) => {
      // Count by status code
      byStatusCode[log.statusCode] = (byStatusCode[log.statusCode] || 0) + 1;

      // Count by severity
      if (log.severity) {
        bySeverity[log.severity] = (bySeverity[log.severity] || 0) + 1;
      }

      // Count by endpoint
      endpointCounts[log.endpoint] = (endpointCounts[log.endpoint] || 0) + 1;
    });

    // Get top 10 failing endpoints
    const topEndpoints = Object.entries(endpointCounts)
      .map(([endpoint, count]) => ({ endpoint, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    return {
      totalErrors: logs.length,
      byStatusCode,
      bySeverity,
      topEndpoints,
    };
  }

  /**
   * Save log to localStorage
   */
  private saveLog(log: ErrorLog): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    try {
      const logs = this.getLogs();
      logs.unshift(log); // Add to beginning

      // Keep only last MAX_LOGS entries
      const trimmedLogs = logs.slice(0, this.MAX_LOGS);

      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(trimmedLogs));
    } catch (error) {
      console.error('[LoggingService] Error saving log:', error);
    }
  }

  /**
   * Send log to backend API
   */
  private sendToBackend(log: ErrorLog): void {
    this.http
      .post('/api/logs', log)
      .pipe(
        catchError((error) => {
          console.error('[LoggingService] Failed to send log to backend:', error);
          return of(null);
        })
      )
      .subscribe();
  }

  /**
   * Generate unique ID for log entry
   */
  private generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Determine severity based on status code
   */
  private determineSeverity(statusCode: number): ErrorLog['severity'] {
    if (statusCode === 0) return 'critical'; // Network error
    if (statusCode >= 500) return 'critical'; // Server error
    if (statusCode === 401 || statusCode === 403) return 'warning'; // Auth errors
    if (statusCode === 404) return 'info'; // Not found
    if (statusCode >= 400) return 'error'; // Client errors
    return 'info';
  }
}
