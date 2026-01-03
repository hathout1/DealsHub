import { Injectable, inject } from '@angular/core';
import { ToastService, ToastType } from './toast.service';

export interface ErrorNoticeContext {
  action?: string;
  entity?: string;
  fallbackMessage?: string;
  toastDuration?: number;
  showToast?: boolean;
}

export interface ErrorNotice {
  status?: number;
  message: string;
  type: ToastType;
  sourceMessage: string | null;
  isValidation: boolean;
  validationMessages: string[];
  isRateLimited: boolean;
  nextAvailableAt: Date | null;
}

@Injectable({ providedIn: 'root' })
export class FriendlyErrorService {
  private readonly toast = inject(ToastService);
  private lastShown: { message: string; timestamp: number } | null = null;

  present(error: any, context?: ErrorNoticeContext): ErrorNotice {
    const status = this.parseStatus(error);
    const sourceMessage = this.pickSourceMessage(error);
    const validationMessages = this.extractValidationMessages(error);
    const isValidation = validationMessages.length > 0;
    const combinedText = this.combineText(error, sourceMessage);
    const lowerCombined = combinedText.toLowerCase();
    const isRateLimited =
      status === 429 ||
      lowerCombined.includes('rate limit') ||
      lowerCombined.includes('too many requests');
    const nextAvailableAt = this.extractNextAvailable(lowerCombined, sourceMessage);

    let message: string;
    let type: ToastType = 'warning';

    if (isValidation) {
      message = this.buildValidationMessage(validationMessages, context);
    } else if (status === 0) {
      message = "We're having trouble reaching the server. Check your connection and try again.";
      type = 'error';
    } else if (status === 401) {
      message = context?.action
        ? `Please sign in to ${context.action}.`
        : 'Please sign in to continue.';
    } else if (status === 403) {
      message = context?.action
        ? `You don\'t have permission to ${context.action} yet.`
        : "You don't have permission to do that.";
    } else if (status === 404) {
      message = context?.entity
        ? `We couldn't find that ${context.entity}. It may have been moved or deleted.`
        : "We couldn't find what you were looking for.";
      type = 'info';
    } else if (status === 409) {
      message =
        context?.fallbackMessage ||
        'Another update happened while you were working. Refresh and try again.';
    } else if (status === 422 || status === 400) {
      message =
        sourceMessage ||
        context?.fallbackMessage ||
        'We need a quick update before we can finish that.';
    } else if (status === 429 || isRateLimited) {
      message =
        sourceMessage || "You're doing that a bit too often. Please wait a moment and try again.";
    } else if (status && status >= 500) {
      message = "We're having trouble on our side. Please try again later.";
      type = 'error';
    } else if (status === undefined && lowerCombined.includes('network')) {
      message = "We're having trouble reaching the server. Check your connection and try again.";
      type = 'error';
    } else {
      message =
        sourceMessage || context?.fallbackMessage || 'Something went wrong. Please try again.';
    }

    message = this.cleanMessage(message);

    const notice: ErrorNotice = {
      status,
      message,
      type,
      sourceMessage: sourceMessage || null,
      isValidation,
      validationMessages,
      isRateLimited,
      nextAvailableAt,
    };

    if (context?.showToast !== false) {
      this.showToast(notice, context?.toastDuration);
    }

    return notice;
  }

  private showToast(notice: ErrorNotice, duration?: number): void {
    const now = Date.now();
    if (
      this.lastShown &&
      this.lastShown.message === notice.message &&
      now - this.lastShown.timestamp < 1000
    ) {
      return;
    }

    const toastDuration = duration ?? (notice.type === 'error' ? 6000 : 5000);

    switch (notice.type) {
      case 'info':
        this.toast.info(notice.message, toastDuration);
        break;
      case 'warning':
        this.toast.warning(notice.message, toastDuration);
        break;
      case 'error':
      default:
        this.toast.error(notice.message, toastDuration);
        break;
    }

    this.lastShown = { message: notice.message, timestamp: now };
  }

  private parseStatus(error: any): number | undefined {
    const status = error?.status ?? error?.statusCode ?? error?.error?.status;
    const parsed = Number(status);
    return Number.isFinite(parsed) ? parsed : undefined;
  }

  private pickSourceMessage(error: any): string {
    const candidates = [
      error?.error?.message,
      error?.error?.title,
      error?.error?.detail,
      error?.message,
      error?.statusText,
    ];

    for (const candidate of candidates) {
      if (typeof candidate === 'string' && candidate.trim().length > 0) {
        return candidate.trim();
      }
    }

    return '';
  }

  private combineText(error: any, sourceMessage: string): string {
    const parts = [
      sourceMessage,
      error?.error?.reason,
      error?.error?.code,
      error?.error?.errorCode,
    ];

    return parts
      .filter((part) => typeof part === 'string' && part.trim().length > 0)
      .map((part) => part.trim())
      .join(' ');
  }

  private extractValidationMessages(error: any): string[] {
    const bag = error?.error?.errors;
    if (!bag) return [];

    const messages: string[] = [];

    if (Array.isArray(bag)) {
      bag.forEach((value) => {
        if (typeof value === 'string' && value.trim()) {
          messages.push(this.cleanMessage(value));
        }
      });
      return messages;
    }

    if (typeof bag === 'object') {
      Object.entries(bag).forEach(([field, raw]) => {
        const items = Array.isArray(raw) ? raw : [raw];
        const fieldLabel = this.humanizeFieldName(field);
        const text = items
          .filter((value) => typeof value === 'string' && value.trim())
          .map((value) => `${fieldLabel}: ${this.cleanMessage(value)}`);
        messages.push(...text);
      });
    }

    return messages;
  }

  private buildValidationMessage(messages: string[], context?: ErrorNoticeContext): string {
    const action = context?.action
      ? `We couldn't ${context.action} yet.`
      : "Let's fix a few things first.";
    return `${action} ${messages.join(' • ')}`;
  }

  private cleanMessage(message: string): string {
    const trimmed = message.trim();
    if (!trimmed) return 'Something went wrong. Please try again.';

    const normalized = trimmed.replace(/\s+/g, ' ');
    return normalized.charAt(0).toUpperCase() + normalized.slice(1);
  }

  private humanizeFieldName(field: string): string {
    const clean = field.replace(/[^a-zA-Z0-9]/g, ' ');
    const withSpaces = clean.replace(/([a-z0-9])([A-Z])/g, '$1 $2');
    return withSpaces
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/^./, (c) => c.toUpperCase());
  }

  private extractNextAvailable(lowerCombined: string, sourceMessage: string): Date | null {
    const text = `${lowerCombined} ${sourceMessage}`;
    const match = text.match(/next available[:\s]+([\d\-t:.z]+)/i);
    if (match && match[1]) {
      const parsed = new Date(match[1]);
      if (!Number.isNaN(parsed.getTime())) {
        return parsed;
      }
    }
    return null;
  }
}
