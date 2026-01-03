import { CommonModule } from '@angular/common';
import {
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  computed,
  inject,
  signal,
} from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { finalize, switchMap } from 'rxjs/operators';
import { ReportService } from '../../../core/services/report.service';
import { ToastService } from '../../services/toast.service';
import { CreateReportDto, ReportDetail } from '../../../core/models/report.dto';

@Component({
  selector: 'dh-report-user-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    @if (isOpen) {
    <div class="modal-overlay" (click)="onBackdropClick($event)">
      <div class="modal-container" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h2 class="modal-title">Report User</h2>
          <button type="button" class="close-btn" (click)="handleClose()" aria-label="Close">
            ×
          </button>
        </div>

        <div class="modal-body">
          <p class="info-text"><strong>Reporting:</strong> {{ reportedUserName }}</p>
          @if (hubCode) {
          <p class="context-text">Hub context: {{ hubCode }}</p>
          }
          <form [formGroup]="form" novalidate>
            <label class="field-label" for="report-reason">Reason *</label>
            <textarea
              id="report-reason"
              formControlName="reason"
              rows="4"
              class="text-input"
              placeholder="Describe the issue. Minimum 20 characters."
              [class.invalid]="showReasonError()"
            ></textarea>
            @if (showReasonError()) {
            <p class="error-text">Reason must be at least 20 characters.</p>
            }

            <div class="upload-field">
              <label for="report-screenshot" class="field-label">Screenshot (optional)</label>
              <input
                id="report-screenshot"
                type="file"
                accept="image/jpeg,image/png,image/gif,image/webp"
                (change)="onFileSelected($event)"
              />
              <p class="helper-text">Accepted: JPG, PNG, GIF, WEBP. Max size 5MB.</p>
            </div>

            @if (screenshotPreview()) {
            <div class="preview-card">
              <img [src]="screenshotPreview()" alt="Screenshot preview" />
              <button type="button" class="remove-btn" (click)="removeScreenshot()">Remove</button>
            </div>
            }

            <div class="warning-box">
              <span class="warning-icon">⚠️</span>
              <span>False reports may result in your account suspension.</span>
            </div>
          </form>
        </div>

        <div class="modal-footer">
          <button
            type="button"
            class="secondary-btn"
            (click)="handleClose()"
            [disabled]="isSubmitting()"
          >
            Cancel
          </button>
          <button
            type="button"
            class="primary-btn"
            (click)="submitReport()"
            [disabled]="form.invalid || isSubmitting()"
          >
            @if (isSubmitting()) {
            <span class="loader"></span>
            Submitting... } @else { Submit Report }
          </button>
        </div>
      </div>
    </div>
    }
  `,
  styleUrls: ['./report-user-dialog.component.scss'],
})
export class ReportUserDialogComponent implements OnChanges {
  private readonly fb = inject(FormBuilder);
  private readonly reportService = inject(ReportService);
  private readonly toast = inject(ToastService);

  @Input({ required: true }) isOpen = false;
  @Input({ required: true }) reportedUserId!: number;
  @Input() reportedUserName = '';
  @Input() hubCode?: string;
  @Input() messageId?: number;

  @Output() close = new EventEmitter<void>();
  @Output() submitted = new EventEmitter<ReportDetail>();

  readonly form = this.fb.group({
    reason: ['', [Validators.required, Validators.minLength(20)]],
  });

  readonly isSubmitting = signal(false);
  private selectedFile: File | null = null;
  private readonly maxSize = 5 * 1024 * 1024;
  private readonly allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
  private readonly preview = signal<string | null>(null);

  readonly screenshotPreview = computed(() => this.preview());

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['isOpen'] && !this.isOpen) {
      // Reset form when modal closes
      this.form.reset();
      this.selectedFile = null;
      this.preview.set(null);
      this.isSubmitting.set(false);
    }
  }

  showReasonError(): boolean {
    const control = this.form.get('reason');
    return !!control && control.touched && control.invalid;
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget && !this.isSubmitting()) {
      this.handleClose();
    }
  }

  handleClose(): void {
    if (this.isSubmitting()) {
      return;
    }
    this.close.emit();
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) {
      return;
    }

    if (!this.allowedTypes.includes(file.type)) {
      this.toast.error('Unsupported file type. Please upload JPG, PNG, GIF, or WEBP.');
      input.value = '';
      return;
    }

    if (file.size > this.maxSize) {
      this.toast.error('File too large. Maximum size is 5MB.');
      input.value = '';
      return;
    }

    this.selectedFile = file;
    const reader = new FileReader();
    reader.onload = () => {
      this.preview.set(reader.result as string);
    };
    reader.readAsDataURL(file);
  }

  removeScreenshot(): void {
    this.selectedFile = null;
    this.preview.set(null);
  }

  submitReport(): void {
    if (this.form.invalid || this.isSubmitting()) {
      this.form.markAllAsTouched();
      return;
    }

    const payload: CreateReportDto = {
      reportedUserId: this.reportedUserId,
      reason: this.form.value.reason?.trim() || '',
      hubCode: this.hubCode,
      messageId: this.messageId,
    };

    const submit$ = this.selectedFile
      ? this.reportService
          .uploadScreenshot(this.selectedFile)
          .pipe(
            switchMap((response) =>
              this.reportService.submitReport({ ...payload, screenshotUrl: response.screenshotUrl })
            )
          )
      : this.reportService.submitReport(payload);

    this.isSubmitting.set(true);

    submit$.pipe(finalize(() => this.isSubmitting.set(false))).subscribe({
      next: (report) => {
        this.toast.success('Report submitted. An admin will review soon.');
        this.submitted.emit(report);
        this.close.emit();
      },
      error: (err) => {
        const message = err?.error?.message || 'Failed to submit report. Please try again.';
        this.toast.error(message);
      },
    });
  }
}
