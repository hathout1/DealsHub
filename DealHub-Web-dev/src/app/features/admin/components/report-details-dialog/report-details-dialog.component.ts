import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ReportStatus, type ReportDetail } from '../../../../core/models/report.dto';
import { ReportService } from '../../../../core/services/report.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { lastValueFrom } from 'rxjs';

@Component({
  selector: 'dh-report-details-dialog',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './report-details-dialog.component.html',
  styleUrls: ['./report-details-dialog.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ReportDetailsDialogComponent {
  private readonly reportService = inject(ReportService);
  private readonly toast = inject(ToastService);
  private readonly fb = inject(FormBuilder);

  readonly ReportStatus = ReportStatus; // expose enum for template comparisons

  private readonly reportSignal = signal<ReportDetail | null>(null);
  private readonly pendingAction = signal<'suspend' | 'dismiss' | null>(null);
  readonly resolving = signal(false);

  readonly suspendForm = this.fb.nonNullable.group({
    adminNotes: ['', [Validators.required, Validators.minLength(3)]],
    suspensionReason: ['', [Validators.required, Validators.minLength(3)]],
  });

  readonly dismissForm = this.fb.nonNullable.group({
    adminNotes: ['', [Validators.required, Validators.minLength(3)]],
  });

  readonly report = computed(() => this.reportSignal());

  readonly isPending = computed(() => {
    const status = this.report()?.status;
    const statusStr = (status as unknown as string) || '';
    const statusLower = statusStr.toLowerCase();
    const isPending =
      status === ReportStatus.Pending ||
      statusLower === 'pending' ||
      statusLower === 'open' ||
      (typeof status === 'number' && status === 1);
    console.log('🔍 isPending check:', { status, isPending });
    return isPending;
  });

  @Input({ required: true })
  set reportDetail(value: ReportDetail | null) {
    console.log('🔍 Report detail received:', value);
    console.log('🔍 Report status:', value?.status);
    console.log('🔍 Status type:', typeof value?.status);
    this.reportSignal.set(value);
  }

  @Output() readonly closed = new EventEmitter<void>();
  @Output() readonly reportResolved = new EventEmitter<void>();

  constructor() {
    effect(() => {
      const current = this.report();
      if (!current) {
        this.resetForms();
        return;
      }

      this.suspendForm.patchValue({
        adminNotes: current.resolution?.outcomeMessage ?? '',
        suspensionReason: current.resolution?.suspensionReason ?? '',
      });
      this.dismissForm.patchValue({
        adminNotes: current.resolution?.outcomeMessage ?? '',
      });
    });
  }

  close(): void {
    if (this.resolving()) {
      return;
    }

    this.resetForms();
    this.closed.emit();
  }

  isOpen(): boolean {
    return !!this.report();
  }

  showSuspendForm(): boolean {
    return this.pendingAction() === 'suspend';
  }

  showDismissForm(): boolean {
    return this.pendingAction() === 'dismiss';
  }

  openSuspendForm(): void {
    this.pendingAction.set('suspend');
  }

  openDismissForm(): void {
    this.pendingAction.set('dismiss');
  }

  closeForms(): void {
    this.pendingAction.set(null);
    this.resetForms();
  }

  fieldInvalid(form: any, controlName: string): boolean {
    const control = form.get?.(controlName);
    return !!control && control.invalid && (control.dirty || control.touched);
  }

  async submitSuspend(): Promise<void> {
    if (!this.report()) {
      console.log('⚠️ No report available');
      return;
    }
    this.suspendForm.markAllAsTouched();

    if (this.suspendForm.invalid) {
      console.log('⚠️ Suspend form invalid:', this.suspendForm.errors);
      this.toast.error('Suspension reason must be provided.');
      return;
    }

    this.resolving.set(true);
    console.log('🚀 Submitting suspend action for report:', this.report()!.id);

    try {
      const adminNotes = this.suspendForm.controls.adminNotes.value.trim();
      const suspensionReason = this.suspendForm.controls.suspensionReason.value.trim();
      const payload = { action: 'suspend' as const, adminNotes, suspensionReason };
      console.log('📤 Suspend payload:', payload);

      const result = await lastValueFrom(
        this.reportService.resolveReport(this.report()!.id, payload)
      );
      console.log('✅ Suspend successful:', result);

      this.toast.success('User suspended and report resolved.');
      this.reportResolved.emit();
      this.close();
    } catch (error: any) {
      console.error('❌ Failed to suspend user from report:', error);
      console.error('Error details:', {
        status: error?.status,
        message: error?.message,
        body: error?.error,
      });
      const errorMsg = error?.error?.message || error?.message || 'Unable to complete suspension.';
      this.toast.error(errorMsg);
    } finally {
      this.resolving.set(false);
    }
  }

  async submitDismiss(): Promise<void> {
    if (!this.report()) {
      console.log('⚠️ No report available');
      return;
    }
    this.dismissForm.markAllAsTouched();

    if (this.dismissForm.invalid) {
      console.log('⚠️ Dismiss form invalid:', this.dismissForm.errors);
      this.toast.error('Dismissal reason must be provided.');
      return;
    }

    this.resolving.set(true);
    console.log('🚀 Submitting dismiss action for report:', this.report()!.id);

    try {
      const adminNotes = this.dismissForm.controls.adminNotes.value.trim();
      const payload = { action: 'dismiss' as const, adminNotes, suspensionReason: '' };
      console.log('📤 Dismiss payload:', payload);

      const result = await lastValueFrom(
        this.reportService.resolveReport(this.report()!.id, payload)
      );
      console.log('✅ Dismiss successful:', result);

      this.toast.success('Report dismissed successfully.');
      this.reportResolved.emit();
      this.close();
    } catch (error: any) {
      console.error('❌ Failed to dismiss report:', error);
      console.error('Error details:', {
        status: error?.status,
        message: error?.message,
        body: error?.error,
      });
      const errorMsg = error?.error?.message || error?.message || 'Unable to dismiss report.';
      this.toast.error(errorMsg);
    } finally {
      this.resolving.set(false);
    }
  }

  private resetForms(): void {
    this.pendingAction.set(null);
    this.suspendForm.reset();
    this.dismissForm.reset();
  }
}
