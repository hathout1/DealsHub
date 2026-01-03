import { CommonModule } from '@angular/common';
import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ReportService } from '../../../../core/services/report.service';
import {
  ReportStatus,
  type ReportDetail,
  type ReportSummary,
} from '../../../../core/models/report.dto';
import { ToastService } from '../../../../shared/services/toast.service';
import { finalize } from 'rxjs/operators';
import { ReportDetailsDialogComponent } from '../report-details-dialog/report-details-dialog.component';

interface StatusTab {
  key: ReportStatus | 'all';
  label: string;
}

@Component({
  selector: 'dh-reports-management',
  standalone: true,
  imports: [CommonModule, FormsModule, ReportDetailsDialogComponent],
  template: `
    <div class="reports-wrapper">
      <header class="header">
        <div>
          <h1>User Reports</h1>
          <p>Review and resolve reports submitted by community members.</p>
        </div>
        <button type="button" class="refresh-btn" (click)="loadReports()" [disabled]="isLoading()">
          Refresh
        </button>
      </header>

      <nav class="tabs">
        @for (tab of statusTabs; track tab.key) {
        <button
          type="button"
          class="tab"
          [class.active]="currentStatus() === tab.key"
          (click)="changeStatus(tab.key)"
        >
          {{ tab.label }}
          <span class="count" *ngIf="tabCounts()[tab.key] !== undefined">
            {{ tabCounts()[tab.key] }}
          </span>
        </button>
        }
      </nav>

      <div class="toolbar">
        <input
          type="search"
          placeholder="Search reports by user or reason..."
          [(ngModel)]="searchTerm"
          class="search-input"
        />
        <span class="meta">Page {{ page() }} of {{ totalPages() || 1 }}</span>
      </div>

      @if (isLoading()) {
      <div class="loading-state">Loading reports…</div>
      } @else if (filteredReports().length === 0) {
      <div class="empty-state">
        <p>No reports found for this filter.</p>
      </div>
      } @else {
      <div class="table-container">
        <table class="reports-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Reporter</th>
              <th>Reported User</th>
              <th>Reason</th>
              <th>Status</th>
              <th>Created</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            @for (report of filteredReports(); track report.id) {
            <tr>
              <td>#{{ report.id }}</td>
              <td>
                <div class="user-cell">
                  <span class="name">
                    {{
                      report.reporter?.fullName ||
                        report.reporterName ||
                        report.reporter?.email ||
                        'Unknown'
                    }}
                  </span>
                  <span class="muted"
                    >ID {{ report.reporter?.id || report.reporterUserId || '—' }}</span
                  >
                </div>
              </td>
              <td>
                <div class="user-cell">
                  <span class="name">
                    {{
                      report.target?.fullName ||
                        report.reportedName ||
                        report.target?.email ||
                        'Unknown'
                    }}
                  </span>
                  <span class="muted"
                    >ID {{ report.target?.id || report.reportedUserId || '—' }}</span
                  >
                </div>
              </td>
              <td>
                <span class="reason-text">{{ report.reason }}</span>
              </td>
              <td>
                <span class="status" [class]="statusClass(report)">{{ statusLabel(report) }}</span>
              </td>
              <td>{{ report.createdAt | date : 'medium' }}</td>
              <td>
                <button
                  type="button"
                  class="link"
                  (click)="openDetails(report)"
                  [disabled]="detailLoadingId() === report.id"
                >
                  {{ detailLoadingId() === report.id ? 'Loading…' : 'View' }}
                </button>
              </td>
            </tr>
            }
          </tbody>
        </table>
      </div>

      <footer class="pagination">
        <button
          type="button"
          (click)="goToPage(page() - 1)"
          [disabled]="page() === 1 || isLoading()"
        >
          Previous
        </button>
        <button
          type="button"
          (click)="goToPage(page() + 1)"
          [disabled]="page() >= (totalPages() || 1) || isLoading()"
        >
          Next
        </button>
      </footer>
      }
    </div>

    @if (selectedReport()) {
    <dh-report-details-dialog
      [reportDetail]="selectedReport()"
      (closed)="handleDialogClosed()"
      (reportResolved)="handleReportResolved()"
    ></dh-report-details-dialog>
    }
  `,
  styleUrls: ['./reports-management.component.scss'],
})
export class ReportsManagementComponent implements OnInit {
  private readonly reportService = inject(ReportService);
  private readonly toast = inject(ToastService);

  readonly statusTabs: StatusTab[] = [
    { key: ReportStatus.Pending, label: 'Pending' },
    { key: ReportStatus.Resolved, label: 'Resolved' },
    { key: ReportStatus.Dismissed, label: 'Dismissed' },
    { key: 'all', label: 'All' },
  ];

  readonly isLoading = signal(false);
  readonly reports = signal<ReportSummary[]>([]);
  readonly page = signal(1);
  readonly totalPages = signal(1);
  readonly total = signal(0);
  readonly currentStatus = signal<StatusTab['key']>(ReportStatus.Pending);
  readonly detailLoadingId = signal<number | null>(null);
  readonly selectedReport = signal<ReportDetail | null>(null);

  tabCounts = signal<Record<StatusTab['key'], number>>({
    [ReportStatus.Pending]: 0,
    [ReportStatus.Resolved]: 0,
    [ReportStatus.Dismissed]: 0,
    all: 0,
  });

  searchTerm = '';

  readonly filteredReports = computed(() => {
    const term = this.searchTerm.trim().toLowerCase();
    if (!term) {
      return this.reports();
    }

    return this.reports().filter((report) => {
      return (
        report.target?.fullName?.toLowerCase().includes(term) ||
        report.reporter?.fullName?.toLowerCase().includes(term) ||
        report.reason?.toLowerCase().includes(term)
      );
    });
  });

  ngOnInit(): void {
    this.loadReports();
    this.refreshCounts();
  }

  changeStatus(status: StatusTab['key']): void {
    if (this.currentStatus() === status) {
      return;
    }
    this.currentStatus.set(status);
    this.page.set(1);
    this.loadReports();
  }

  loadReports(): void {
    const status = this.currentStatus();
    this.isLoading.set(true);

    this.reportService
      .getReports(status === 'all' ? undefined : status, this.page(), 20)
      .pipe(finalize(() => this.isLoading.set(false)))
      .subscribe({
        next: (response) => {
          const normalized = response.items.map((item) => this.normalizeSummary(item));
          this.reports.set(normalized);
          this.total.set(response.totalCount);
          this.totalPages.set(response.totalPages || 1);
        },
        error: (err) => {
          const message = err?.error?.message || 'Failed to load reports. Please try again later.';
          this.toast.error(message);
          this.reports.set([]);
        },
      });
  }

  refreshCounts(): void {
    // Fetch open/resolved/dismissed counts concurrently
    this.reportService.getReports(ReportStatus.Pending, 1, 1).subscribe({
      next: (response) =>
        this.tabCounts.update((counts) => ({
          ...counts,
          [ReportStatus.Pending]: response.totalCount,
        })),
    });
    this.reportService.getReports(ReportStatus.Resolved, 1, 1).subscribe({
      next: (response) =>
        this.tabCounts.update((counts) => ({
          ...counts,
          [ReportStatus.Resolved]: response.totalCount,
        })),
    });
    this.reportService.getReports(ReportStatus.Dismissed, 1, 1).subscribe({
      next: (response) =>
        this.tabCounts.update((counts) => ({
          ...counts,
          [ReportStatus.Dismissed]: response.totalCount,
        })),
    });
    this.reportService.getReports(undefined, 1, 1).subscribe({
      next: (response) =>
        this.tabCounts.update((counts) => ({ ...counts, all: response.totalCount })),
    });
  }

  goToPage(nextPage: number): void {
    if (nextPage < 1 || (this.totalPages() && nextPage > this.totalPages())) {
      return;
    }
    this.page.set(nextPage);
    this.loadReports();
  }

  statusLabel(report: ReportSummary): string {
    const status = typeof report.status === 'string' ? report.status.toLowerCase() : report.status;
    switch (status) {
      case ReportStatus.Pending:
        return 'Pending Review';
      case ReportStatus.Resolved:
        return 'Resolved';
      case ReportStatus.Dismissed:
        return 'Dismissed';
      default:
        return 'Unknown';
    }
  }

  statusClass(report: ReportSummary): string {
    const status = typeof report.status === 'string' ? report.status.toLowerCase() : report.status;
    switch (status) {
      case ReportStatus.Pending:
        return 'status-badge pending';
      case ReportStatus.Resolved:
        return 'status-badge resolved';
      case ReportStatus.Dismissed:
        return 'status-badge dismissed';
      default:
        return 'status-badge';
    }
  }

  openDetails(report: ReportSummary): void {
    if (this.detailLoadingId()) {
      return;
    }

    this.detailLoadingId.set(report.id);

    // Seed dialog with list data so basic fields never disappear if detail API omits them
    const baseDetail = { ...report } as ReportDetail;
    this.selectedReport.set(baseDetail);

    this.reportService
      .getReportById(report.id)
      .pipe(finalize(() => this.detailLoadingId.set(null)))
      .subscribe({
        next: (detail) => {
          this.selectedReport.set(this.normalizeDetail(detail, baseDetail));
        },
        error: (err) => {
          const message = err?.error?.message || 'Unable to load report details.';
          this.toast.error(message);
        },
      });
  }

  private normalizeDetail(detail: any, base: ReportDetail): ReportDetail {
    const statusRaw = detail?.status ?? base.status;
    const statusLower = typeof statusRaw === 'string' ? statusRaw.toLowerCase() : statusRaw;
    const normalizedStatus =
      statusLower === 'pending' || statusLower === 'open'
        ? ReportStatus.Pending
        : statusLower === 'resolved'
        ? ReportStatus.Resolved
        : statusLower === 'dismissed'
        ? ReportStatus.Dismissed
        : (statusLower as ReportStatus);

    const reporter =
      detail?.reporter ??
      (detail?.reporterUserId
        ? {
            id: detail.reporterUserId,
            fullName: detail.reporterName ?? base.reporter?.fullName,
            email: detail.reporter?.email ?? base.reporter?.email,
          }
        : base.reporter);

    const target =
      detail?.reported ??
      (detail?.reportedUserId
        ? {
            id: detail.reportedUserId,
            fullName: detail.reportedName ?? base.target?.fullName,
            email: detail.reported?.email ?? base.target?.email,
          }
        : base.target);

    const resolution =
      detail?.resolution ??
      (detail?.adminNotes || detail?.resolvedAt || detail?.resolvedByAdminId
        ? {
            outcomeMessage: detail.adminNotes ?? base.resolution?.outcomeMessage ?? '',
            resolvedAt:
              detail.resolvedAt ?? base.resolution?.resolvedAt ?? base.resolvedAt ?? undefined,
            adminId: detail.resolvedByAdminId ?? base.resolution?.adminId,
            adminName: detail.resolvedByAdminName ?? base.resolution?.adminName,
            suspensionReason: detail.suspensionReason ?? base.resolution?.suspensionReason,
          }
        : base.resolution);

    return {
      ...base,
      ...detail,
      status: normalizedStatus,
      reporter,
      target,
      hub:
        detail?.hub ?? base.hub ?? (detail?.hubCode ? { id: 0, name: detail.hubCode } : undefined),
      reason: detail?.reason ?? base.reason,
      resolution,
      createdAt: detail?.createdAt ?? base.createdAt,
      screenshotUrl: detail?.screenshotUrl ?? base.screenshotUrl,
      resolvedAt: detail?.resolvedAt ?? base.resolvedAt,
    } as ReportDetail;
  }

  private normalizeSummary(item: any): ReportSummary {
    const statusRaw = item?.status;
    const statusLower = typeof statusRaw === 'string' ? statusRaw.toLowerCase() : statusRaw;
    const status: ReportStatus =
      statusLower === 'pending' || statusLower === 'open'
        ? ReportStatus.Pending
        : statusLower === 'resolved'
        ? ReportStatus.Resolved
        : statusLower === 'dismissed'
        ? ReportStatus.Dismissed
        : ReportStatus.Pending;

    const reporter =
      item?.reporter ??
      (item?.reporterUserId
        ? {
            id: item.reporterUserId,
            fullName: item.reporterName ?? undefined,
            email: item.reporter?.email ?? undefined,
          }
        : undefined);

    const target =
      item?.target ??
      (item?.reportedUserId
        ? {
            id: item.reportedUserId,
            fullName: item.reportedName ?? undefined,
            email: item.reported?.email ?? undefined,
          }
        : undefined);

    return {
      id: item.id,
      createdAt: item.createdAt,
      status,
      reason: item.reason,
      reporter,
      target,
      hub: item.hub ?? (item.hubCode ? { id: 0, name: item.hubCode } : undefined),
      messageId: item.messageId,
      screenshotThumbnailUrl: item.screenshotThumbnailUrl,
    };
  }

  handleDialogClosed(): void {
    this.selectedReport.set(null);
  }

  handleReportResolved(): void {
    this.selectedReport.set(null);
    this.loadReports();
    this.refreshCounts();
  }
}
