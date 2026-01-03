import { Injectable, signal, computed } from '@angular/core';
import { Subject } from 'rxjs';

export interface ConfirmDialogConfig {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmButtonClass?: 'danger' | 'primary' | 'warning';
  showReasonInput?: boolean;
  reasonLabel?: string;
  reasonPlaceholder?: string;
  reasonRequired?: boolean;
}

export interface ConfirmDialogResult {
  confirmed: boolean;
  reason?: string;
}

@Injectable({ providedIn: 'root' })
export class ConfirmDialogService {
  private config = signal<ConfirmDialogConfig | null>(null);
  private result$ = new Subject<ConfirmDialogResult>();

  readonly activeConfig = computed(() => this.config());
  readonly isOpen = computed(() => this.config() !== null);

  /**
   * Open a confirmation dialog
   * @returns Promise that resolves with the dialog result
   */
  confirm(config: ConfirmDialogConfig): Promise<ConfirmDialogResult> {
    this.config.set({
      confirmText: 'Confirm',
      cancelText: 'Cancel',
      confirmButtonClass: 'primary',
      showReasonInput: false,
      reasonRequired: false,
      ...config,
    });

    return new Promise((resolve) => {
      const subscription = this.result$.subscribe((result) => {
        subscription.unsubscribe();
        resolve(result);
      });
    });
  }

  /**
   * Open a delete confirmation dialog
   */
  confirmDelete(itemName: string, itemType = 'item'): Promise<ConfirmDialogResult> {
    return this.confirm({
      title: `Delete ${itemType}`,
      message: `Are you sure you want to delete "${itemName}"? This action cannot be undone.`,
      confirmText: 'Delete',
      cancelText: 'Cancel',
      confirmButtonClass: 'danger',
    });
  }

  /**
   * Open a suspend user confirmation dialog
   */
  confirmSuspend(userName: string): Promise<ConfirmDialogResult> {
    return this.confirm({
      title: 'Suspend User',
      message: `Are you sure you want to suspend "${userName}"?`,
      confirmText: 'Suspend',
      cancelText: 'Cancel',
      confirmButtonClass: 'warning',
      showReasonInput: true,
      reasonLabel: 'Reason for suspension',
      reasonPlaceholder: 'Enter the reason for suspending this user...',
    });
  }

  /**
   * Open a reject offer dialog with reason input
   */
  confirmReject(offerTitle: string): Promise<ConfirmDialogResult> {
    return this.confirm({
      title: 'Reject Offer',
      message: `Are you sure you want to reject "${offerTitle}"?`,
      confirmText: 'Reject',
      cancelText: 'Cancel',
      confirmButtonClass: 'danger',
      showReasonInput: true,
      reasonLabel: 'Reason for rejection',
      reasonPlaceholder: 'Enter the reason for rejecting this offer...',
      reasonRequired: true,
    });
  }

  /**
   * Show an error dialog (informational only, no confirmation)
   */
  showError(title: string, message: string): Promise<ConfirmDialogResult> {
    return this.confirm({
      title,
      message,
      confirmText: 'OK',
      cancelText: 'Close',
      confirmButtonClass: 'danger',
    });
  }

  /**
   * Show a warning dialog
   */
  showWarning(title: string, message: string): Promise<ConfirmDialogResult> {
    return this.confirm({
      title,
      message,
      confirmText: 'OK',
      cancelText: 'Close',
      confirmButtonClass: 'warning',
    });
  }

  /**
   * Show an info dialog
   */
  showInfo(title: string, message: string): Promise<ConfirmDialogResult> {
    return this.confirm({
      title,
      message,
      confirmText: 'OK',
      cancelText: 'Close',
      confirmButtonClass: 'primary',
    });
  }

  /**
   * Close dialog with result
   */
  close(result: ConfirmDialogResult): void {
    this.config.set(null);
    this.result$.next(result);
  }
}
