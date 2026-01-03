import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  CreateReportDto,
  PaginatedReportsResponse,
  ReportDetail,
  ReportStatus,
  ResolveReportDto,
} from '../models/report.dto';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private readonly http = inject(HttpClient);
  private readonly reportsUrl = `${environment.apiUrl}/reports`;
  private readonly adminReportsUrl = `${environment.apiUrl}/admin/reports`;
  private readonly screenshotUploadUrl = `${environment.apiUrl}/reports/screenshot`;

  submitReport(payload: CreateReportDto): Observable<ReportDetail> {
    return this.http.post<ReportDetail>(this.reportsUrl, payload);
  }

  getReports(
    status?: ReportStatus | 'all',
    page = 1,
    pageSize = 20
  ): Observable<PaginatedReportsResponse> {
    let params = new HttpParams().set('page', page.toString()).set('pageSize', pageSize.toString());

    if (status && status !== 'all') {
      params = params.set('status', status);
    }

    return this.http.get<PaginatedReportsResponse>(this.adminReportsUrl, { params });
  }

  getReportById(id: number): Observable<ReportDetail> {
    return this.http.get<ReportDetail>(`${this.adminReportsUrl}/${id}`);
  }

  resolveReport(id: number, payload: ResolveReportDto): Observable<ReportDetail> {
    return this.http.post<ReportDetail>(`${this.adminReportsUrl}/${id}/resolve`, payload);
  }

  uploadScreenshot(file: File): Observable<{ screenshotUrl: string }> {
    const formData = new FormData();
    formData.append('screenshot', file);

    return this.http.post<{ screenshotUrl: string }>(this.screenshotUploadUrl, formData);
  }
}
