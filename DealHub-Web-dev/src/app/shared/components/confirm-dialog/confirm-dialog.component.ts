import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ConfirmDialogService } from '../../services/confirm-dialog.service';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './confirm-dialog.component.html',
  styleUrl: './confirm-dialog.component.scss',
})
export class ConfirmDialogComponent {
  readonly dialogService = inject(ConfirmDialogService);
  reason = '';
  private attemptedSubmit = signal(false);

  showReasonError() {
    return this.attemptedSubmit() && !this.reason.trim();
  }

  getIconClasses(buttonClass?: 'danger' | 'primary' | 'warning'): string {
    switch (buttonClass) {
      case 'danger':
        return 'icon-danger';
      case 'warning':
        return 'icon-warning';
      case 'primary':
      default:
        return 'icon-primary';
    }
  }

  getConfirmButtonClasses(buttonClass?: 'danger' | 'primary' | 'warning'): string {
    const base = 'dialog-button';

    switch (buttonClass) {
      case 'danger':
        return `${base} dialog-button-danger`;
      case 'warning':
        return `${base} dialog-button-warning`;
      case 'primary':
      default:
        return `${base} dialog-button-primary`;
    }
  }

  onBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.onCancel();
    }
  }

  onCancel(): void {
    this.reason = '';
    this.attemptedSubmit.set(false);
    this.dialogService.close({ confirmed: false });
  }

  onConfirm(config: any): void {
    // Validate reason if required
    if (config.showReasonInput && config.reasonRequired && !this.reason.trim()) {
      this.attemptedSubmit.set(true);
      return;
    }

    const result = {
      confirmed: true,
      reason: config.showReasonInput ? this.reason.trim() : undefined,
    };

    this.reason = '';
    this.attemptedSubmit.set(false);
    this.dialogService.close(result);
  }
}
