import { Injectable, inject } from '@angular/core';
import { ToastService } from './toast.service';

export interface SuspensionNoticeContext {
  action?: string;
  fallbackMessage?: string;
  toastDuration?: number;
  showToast?: boolean;
}

export interface SuspensionNotice {
  reason: string | null;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class SuspensionNoticeService {
  private readonly toast = inject(ToastService);
  private lastShown: { message: string; timestamp: number } | null = null;

  /**
   * Detect backend suspension responses and surface a friendlier toast.
   * Returns the notice that was shown so callers can update their local UI state.
   */
  handleError(err: any, context?: SuspensionNoticeContext): SuspensionNotice | null {
    const status = Number(err?.status ?? err?.statusCode ?? err?.error?.status ?? NaN);
    const code = String(err?.error?.code ?? err?.error?.errorCode ?? '').toLowerCase();
    const message = String(err?.error?.message ?? err?.message ?? '').toLowerCase();
    const reasonRaw = String(err?.error?.reason ?? '').toLowerCase();
    const detail = String(err?.error?.detail ?? '').toLowerCase();

    const textForMatch = `${message} ${reasonRaw} ${detail} ${code}`;
    const statusSuggestsSuspension = status === 403 || status === 423;
    const textSuggestsSuspension =
      textForMatch.includes('suspend') ||
      textForMatch.includes('locked') ||
      textForMatch.includes('freeze') ||
      textForMatch.includes('disabled');

    if (!statusSuggestsSuspension && !textSuggestsSuspension) {
      return null;
    }

    const reason = this.resolveReason(err);
    const notice = this.buildNotice(reason, context);

    if (context?.showToast !== false) {
      this.showNotice(notice, context?.toastDuration ?? 8000);
    }
    return notice;
  }

  /**
   * Show a suspension notice explicitly (e.g. when the UI already knows the user is suspended).
   */
  notify(reason: string | null | undefined, context?: SuspensionNoticeContext): SuspensionNotice {
    const notice = this.buildNotice(reason, context);
    if (context?.showToast !== false) {
      this.showNotice(notice, context?.toastDuration ?? 8000);
    }
    return notice;
  }

  private resolveReason(err: any): string | null {
    const reason = err?.error?.reason;
    if (typeof reason === 'string' && reason.trim().length > 0) {
      return reason.trim();
    }

    const detail = err?.error?.detail;
    if (typeof detail === 'string' && detail.trim().length > 0) {
      return detail.trim();
    }

    const message = err?.error?.message ?? err?.message;
    if (typeof message === 'string' && message.trim().length > 0) {
      return message.trim();
    }

    const title = err?.error?.title;
    if (typeof title === 'string' && title.trim().length > 0) {
      return title.trim();
    }

    return null;
  }

  private buildNotice(
    reason: string | null | undefined,
    context?: SuspensionNoticeContext
  ): SuspensionNotice {
    const trimmedReason = typeof reason === 'string' ? reason.trim() : '';
    const fallback =
      context?.fallbackMessage ??
      'Your account is temporarily suspended. Please contact support if you believe this is a mistake.';
    const prefix = context?.action
      ? `You can't ${context.action} right now.`
      : 'Your account access is limited at the moment.';
    const message = `${prefix} ${trimmedReason || fallback}`.replace(/\s+/g, ' ').trim();

    return {
      reason: trimmedReason || null,
      message,
    };
  }

  private showNotice(notice: SuspensionNotice, duration: number): void {
    const now = Date.now();
    if (
      this.lastShown &&
      this.lastShown.message === notice.message &&
      now - this.lastShown.timestamp < 1000
    ) {
      return;
    }

    this.toast.warning(notice.message, duration);
    this.lastShown = { message: notice.message, timestamp: now };
  }
}
