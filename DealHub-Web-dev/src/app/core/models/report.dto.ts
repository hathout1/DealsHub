export enum ReportStatus {
  Pending = 'pending',
  Resolved = 'resolved',
  Dismissed = 'dismissed',
}

export interface CreateReportDto {
  reportedUserId: number;
  reason: string;
  screenshotUrl?: string;
  hubCode?: string;
  messageId?: number;
}

export interface ResolveReportDto {
  action: 'suspend' | 'dismiss';
  adminNotes: string;
  suspensionReason: string;
}

export interface ReportActor {
  id: number;
  fullName: string;
  email?: string;
  avatarUrl?: string;
}

export interface ReportHubSummary {
  id: number;
  name: string;
}

export interface ReportSummary {
  id: number;
  createdAt: string;
  status: ReportStatus;
  reason: string;
  reporter?: ReportActor;
  // Admin list API may return reporter info as separate fields
  reporterUserId?: number;
  reporterName?: string;
  target?: ReportActor;
  // Admin list API may return target info as separate fields
  reportedUserId?: number;
  reportedName?: string;
  hub?: ReportHubSummary;
  messageId?: number;
  screenshotThumbnailUrl?: string;
}

export interface ReportResolution {
  resolvedAt: string;
  adminId: number;
  adminName: string;
  outcomeMessage: string;
  suspensionReason?: string;
  dismissalReason?: string;
}

export interface ReportDetail extends ReportSummary {
  screenshotUrl?: string;
  resolution?: ReportResolution;
  // Backend may return these top-level fields instead of a nested resolution object
  resolvedAt?: string;
  resolvedByAdminId?: number;
  resolvedByAdminName?: string;
  adminNotes?: string;
  // Additional optional metadata from admin endpoints
  hubCode?: string;
  reporterUserId?: number;
  reporterName?: string;
  reportedUserId?: number;
  reportedName?: string;
}

export interface PaginatedReportsResponse {
  items: ReportSummary[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}
