import { CommonModule } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { ChatbotService } from '../../../../shared/services/chatbot.service';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'dh-admin-chatbot',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="chatbot-admin">
      <header class="header">
        <div>
          <p class="eyebrow">AI / Chatbot</p>
          <h1>Chatbot Maintenance</h1>
          <p class="subtitle">
            Run a reindex to refresh offer embeddings in Supabase. Use sparingly and only when content or the embedding model changes.
          </p>
        </div>
        <button
          type="button"
          class="primary"
          (click)="triggerReindex()"
          [disabled]="isRunning()"
        >
          {{ isRunning() ? 'Reindexing…' : 'Run Reindex' }}
        </button>
      </header>

      <section class="card">
        <div class="card-header">
          <div>
            <h2>Reindex offers</h2>
            <p class="muted">
              Calls <code>/api/admin/chatbot/reindex-offers</code>. This can take several minutes; avoid multiple concurrent runs.
            </p>
          </div>
        </div>

        <div class="card-body">
          <div class="status-row">
            <div class="status-dot" [class.running]="isRunning()"></div>
            <div>
              <p class="status-label">Status</p>
              <p class="status-value">{{ statusText() }}</p>
            </div>
          </div>

          @if (successMessage()) {
            <div class="alert success">{{ successMessage() }}</div>
          }

          @if (errorMessage()) {
            <div class="alert error">{{ errorMessage() }}</div>
          }
        </div>

        <footer class="card-footer">
          <p class="muted small">
            Guardrails: single run at a time, admin only. Monitor duration and failures in logs.
          </p>
        </footer>
      </section>
    </div>
  `,
  styleUrls: ['./chatbot-admin.component.scss'],
})
export class ChatbotAdminComponent {
  private readonly chatbotService = inject(ChatbotService);

  readonly isRunning = signal(false);
  readonly successMessage = signal<string | null>(null);
  readonly errorMessage = signal<string | null>(null);

  readonly statusText = computed(() => {
    if (this.isRunning()) return 'Running…';
    if (this.errorMessage()) return 'Failed';
    if (this.successMessage()) return 'Completed';
    return 'Idle';
  });

  triggerReindex(): void {
    if (this.isRunning()) return;
    this.isRunning.set(true);
    this.successMessage.set(null);
    this.errorMessage.set(null);

    this.chatbotService
      .reindexOffers()
      .pipe(finalize(() => this.isRunning.set(false)))
      .subscribe({
        next: () => {
          this.successMessage.set('Reindex started/completed successfully.');
        },
        error: (err) => {
          const message = err?.error?.message || 'Reindex failed. Please check logs.';
          this.errorMessage.set(message);
        },
      });
  }
}
