import { Component, OnInit, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LoggingService, ErrorLog } from '../../core/services/logging.service';

@Component({
  selector: 'app-error-logs',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="logs-container">
      <div class="logs-header">
        <h1>Error Logs Dashboard</h1>
        <p class="subtitle">Monitor and analyze application errors</p>
      </div>

      <!-- Statistics Cards -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon error">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ statistics().totalErrors }}</div>
            <div class="stat-label">Total Errors</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon critical">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path
                d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"
              ></path>
              <line x1="12" y1="9" x2="12" y2="13"></line>
              <line x1="12" y1="17" x2="12.01" y2="17"></line>
            </svg>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ statistics().bySeverity['critical'] || 0 }}</div>
            <div class="stat-label">Critical</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon warning">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="8" x2="12" y2="12"></line>
              <line x1="12" y1="16" x2="12.01" y2="16"></line>
            </svg>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ statistics().bySeverity['error'] || 0 }}</div>
            <div class="stat-label">Errors</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon info">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <circle cx="12" cy="12" r="10"></circle>
              <line x1="12" y1="16" x2="12" y2="12"></line>
              <line x1="12" y1="8" x2="12.01" y2="8"></line>
            </svg>
          </div>
          <div class="stat-content">
            <div class="stat-value">{{ statistics().bySeverity['info'] || 0 }}</div>
            <div class="stat-label">Info</div>
          </div>
        </div>
      </div>

      <!-- Filters and Actions -->
      <div class="controls-bar">
        <div class="filters">
          <div class="filter-group">
            <label>Severity</label>
            <select [(ngModel)]="severityFilter" (change)="applyFilters()">
              <option value="all">All</option>
              <option value="critical">Critical</option>
              <option value="error">Error</option>
              <option value="warning">Warning</option>
              <option value="info">Info</option>
            </select>
          </div>

          <div class="filter-group">
            <label>Status Code</label>
            <select [(ngModel)]="statusCodeFilter" (change)="applyFilters()">
              <option value="all">All</option>
              <option value="0">0 - Network Error</option>
              <option value="401">401 - Unauthorized</option>
              <option value="403">403 - Forbidden</option>
              <option value="404">404 - Not Found</option>
              <option value="500">500 - Server Error</option>
            </select>
          </div>

          <div class="filter-group search">
            <label>Search</label>
            <input
              type="text"
              [(ngModel)]="searchQuery"
              (input)="applyFilters()"
              placeholder="Search endpoint or message..."
            />
          </div>
        </div>

        <div class="actions">
          <button class="btn btn-primary" (click)="exportLogs()">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
              <polyline points="7 10 12 15 17 10"></polyline>
              <line x1="12" y1="15" x2="12" y2="3"></line>
            </svg>
            Export JSON
          </button>
          <button class="btn btn-danger" (click)="clearAllLogs()">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <polyline points="3 6 5 6 21 6"></polyline>
              <path
                d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"
              ></path>
            </svg>
            Clear Logs
          </button>
        </div>
      </div>

      <!-- Top Failing Endpoints -->
      <div class="section" *ngIf="statistics().topEndpoints.length > 0">
        <h2>Top Failing Endpoints</h2>
        <div class="endpoints-list">
          <div class="endpoint-item" *ngFor="let endpoint of statistics().topEndpoints">
            <div class="endpoint-path">{{ endpoint.endpoint }}</div>
            <div class="endpoint-count">{{ endpoint.count }} errors</div>
          </div>
        </div>
      </div>

      <!-- Logs Table -->
      <div class="logs-table-container">
        <div class="table-header">
          <h2>Error Logs ({{ filteredLogs().length }})</h2>
          <div class="sort-controls">
            <label>Sort by:</label>
            <select [(ngModel)]="sortField" (change)="applyFilters()">
              <option value="timestamp">Time</option>
              <option value="statusCode">Status Code</option>
              <option value="severity">Severity</option>
            </select>
            <button class="btn-icon" (click)="toggleSortOrder()">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
              >
                <line
                  x1="12"
                  y1="5"
                  x2="12"
                  y2="19"
                  [attr.y1]="sortOrder === 'asc' ? 19 : 5"
                  [attr.y2]="sortOrder === 'asc' ? 5 : 19"
                ></line>
                <polyline points="19 12 12 19 5 12" *ngIf="sortOrder === 'desc'"></polyline>
                <polyline points="19 12 12 5 5 12" *ngIf="sortOrder === 'asc'"></polyline>
              </svg>
            </button>
          </div>
        </div>

        <div class="logs-table" *ngIf="filteredLogs().length > 0">
          <div class="log-row" *ngFor="let log of filteredLogs()" (click)="toggleLogDetails(log)">
            <div class="log-main">
              <div class="log-severity" [class]="log.severity">
                {{ log.severity?.toUpperCase() }}
              </div>
              <div class="log-info">
                <div class="log-message">{{ log.message }}</div>
                <div class="log-meta">
                  <span class="log-time">{{ formatTime(log.timestamp) }}</span>
                  <span class="log-status">{{ log.statusCode }}</span>
                  <span class="log-endpoint">{{ log.endpoint }}</span>
                </div>
              </div>
              <div class="log-toggle">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  stroke-width="2"
                >
                  <polyline points="6 9 12 15 18 9"></polyline>
                </svg>
              </div>
            </div>
            <div class="log-details" *ngIf="expandedLogId === log.id">
              <div class="detail-row" *ngIf="log.url"><strong>URL:</strong> {{ log.url }}</div>
              <div class="detail-row" *ngIf="log.userAgent">
                <strong>User Agent:</strong> {{ log.userAgent }}
              </div>
              <div class="detail-row" *ngIf="log.stackTrace">
                <strong>Stack Trace:</strong>
                <pre>{{ log.stackTrace }}</pre>
              </div>
              <div class="detail-row"><strong>Log ID:</strong> {{ log.id }}</div>
            </div>
          </div>
        </div>

        <div class="empty-state" *ngIf="filteredLogs().length === 0">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
            <polyline points="14 2 14 8 20 8"></polyline>
            <line x1="16" y1="13" x2="8" y2="13"></line>
            <line x1="16" y1="17" x2="8" y2="17"></line>
            <polyline points="10 9 9 9 8 9"></polyline>
          </svg>
          <h3>No error logs found</h3>
          <p>
            {{
              searchQuery || severityFilter !== 'all' || statusCodeFilter !== 'all'
                ? 'Try adjusting your filters'
                : 'Your application is running smoothly!'
            }}
          </p>
        </div>
      </div>
    </div>
  `,
  styleUrl: './error-logs.component.scss',
})
export class ErrorLogsComponent implements OnInit {
  logs = signal<ErrorLog[]>([]);
  filteredLogs = signal<ErrorLog[]>([]);
  statistics = signal<ReturnType<LoggingService['getStatistics']>>({
    totalErrors: 0,
    byStatusCode: {},
    bySeverity: {},
    topEndpoints: [],
  });

  severityFilter = 'all';
  statusCodeFilter = 'all';
  searchQuery = '';
  sortField: 'timestamp' | 'statusCode' | 'severity' = 'timestamp';
  sortOrder: 'asc' | 'desc' = 'desc';
  expandedLogId: string | null = null;

  constructor(private loggingService: LoggingService) {}

  ngOnInit(): void {
    this.loadLogs();
  }

  loadLogs(): void {
    const allLogs = this.loggingService.getLogs();
    this.logs.set(allLogs);
    this.statistics.set(this.loggingService.getStatistics());
    this.applyFilters();
  }

  applyFilters(): void {
    let filtered = [...this.logs()];

    // Filter by severity
    if (this.severityFilter !== 'all') {
      filtered = filtered.filter((log) => log.severity === this.severityFilter);
    }

    // Filter by status code
    if (this.statusCodeFilter !== 'all') {
      const statusCode = parseInt(this.statusCodeFilter);
      filtered = filtered.filter((log) => log.statusCode === statusCode);
    }

    // Filter by search query
    if (this.searchQuery) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(
        (log) =>
          log.message.toLowerCase().includes(query) || log.endpoint.toLowerCase().includes(query)
      );
    }

    // Sort
    filtered.sort((a, b) => {
      let comparison = 0;

      if (this.sortField === 'timestamp') {
        comparison = new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
      } else if (this.sortField === 'statusCode') {
        comparison = a.statusCode - b.statusCode;
      } else if (this.sortField === 'severity') {
        const severityOrder = { critical: 4, error: 3, warning: 2, info: 1 };
        comparison =
          (severityOrder[a.severity || 'info'] || 0) - (severityOrder[b.severity || 'info'] || 0);
      }

      return this.sortOrder === 'asc' ? comparison : -comparison;
    });

    this.filteredLogs.set(filtered);
  }

  toggleSortOrder(): void {
    this.sortOrder = this.sortOrder === 'asc' ? 'desc' : 'asc';
    this.applyFilters();
  }

  toggleLogDetails(log: ErrorLog): void {
    this.expandedLogId = this.expandedLogId === log.id ? null : log.id || null;
  }

  exportLogs(): void {
    const json = this.loggingService.exportLogs();
    const blob = new Blob([json], { type: 'application/json' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `error-logs-${new Date().toISOString()}.json`;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  clearAllLogs(): void {
    if (confirm('Are you sure you want to clear all error logs? This action cannot be undone.')) {
      this.loggingService.clearLogs();
      this.loadLogs();
    }
  }

  formatTime(timestamp: string): string {
    const date = new Date(timestamp);
    return date.toLocaleString();
  }
}
