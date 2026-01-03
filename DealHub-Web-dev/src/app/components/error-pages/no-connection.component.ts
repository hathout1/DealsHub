import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-no-connection',
  imports: [CommonModule, RouterLink],
  template: `
    <div class="error-container">
      <div class="error-content">
        <div class="error-icon">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
          >
            <path d="M5 12.55a11 11 0 0 1 14.08 0"></path>
            <path d="M1.42 9a16 16 0 0 1 21.16 0"></path>
            <path d="M8.53 16.11a6 6 0 0 1 6.95 0"></path>
            <line x1="12" y1="20" x2="12.01" y2="20"></line>
            <line x1="2" y1="2" x2="22" y2="22"></line>
          </svg>
        </div>

        <h1 class="error-code">
          <span [class.online]="isOnline">{{ isOnline ? 'ONLINE' : 'OFFLINE' }}</span>
        </h1>
        <h2 class="error-title">
          {{ isOnline ? 'Connection Restored' : 'No Internet Connection' }}
        </h2>
        <p class="error-message" *ngIf="!isOnline">
          Unable to connect to the server. Please check your internet connection and try again.
        </p>
        <p class="error-message online-message" *ngIf="isOnline">
          Your connection has been restored! You can now continue using the application.
        </p>

        <div class="error-actions">
          <button (click)="retry()" class="btn btn-primary" [disabled]="!isOnline">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <polyline points="23 4 23 10 17 10"></polyline>
              <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"></path>
            </svg>
            {{ isOnline ? 'Continue' : 'Try Again' }}
          </button>
          <a routerLink="/welcome" class="btn btn-secondary">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
            >
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
              <polyline points="9 22 9 12 15 12 15 22"></polyline>
            </svg>
            Go Home
          </a>
        </div>

        <div class="connection-status">
          <div class="status-indicator" [class.online]="isOnline">
            <span class="pulse"></span>
          </div>
          <span class="status-text">{{ isOnline ? 'Connected' : 'Disconnected' }}</span>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .error-container {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 2rem;
        background: linear-gradient(135deg, #3a7bd5 0%, #00d2ff 100%);
        transition: background 0.5s ease;
      }

      .error-container.online {
        background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
      }

      .error-content {
        text-align: center;
        color: white;
        max-width: 600px;
      }

      .error-icon {
        width: 100px;
        height: 100px;
        margin: 0 auto 2rem;
        animation: disconnect 1.5s ease-in-out infinite;
      }

      .error-icon svg {
        width: 100%;
        height: 100%;
        filter: drop-shadow(0 4px 6px rgba(0, 0, 0, 0.1));
      }

      @keyframes disconnect {
        0%,
        100% {
          opacity: 1;
          transform: scale(1);
        }
        50% {
          opacity: 0.6;
          transform: scale(0.95);
        }
      }

      .error-code {
        font-size: 4rem;
        font-weight: 800;
        margin: 0;
        line-height: 1;
        text-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        transition: color 0.3s ease;
      }

      .error-code span.online {
        color: #38ef7d;
      }

      .error-title {
        font-size: 2rem;
        font-weight: 600;
        margin: 1rem 0;
      }

      .error-message {
        font-size: 1.125rem;
        margin: 1.5rem 0 2.5rem;
        opacity: 0.9;
        line-height: 1.6;
      }

      .online-message {
        color: #38ef7d;
        font-weight: 500;
      }

      .error-actions {
        display: flex;
        gap: 1rem;
        justify-content: center;
        flex-wrap: wrap;
        margin-bottom: 2rem;
      }

      .btn {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.875rem 1.75rem;
        font-size: 1rem;
        font-weight: 500;
        border-radius: 0.5rem;
        border: none;
        cursor: pointer;
        transition: all 0.2s;
        text-decoration: none;
      }

      .btn:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }

      .btn svg {
        width: 20px;
        height: 20px;
      }

      .btn-primary {
        background: white;
        color: #3a7bd5;
      }

      .btn-primary:hover:not(:disabled) {
        transform: translateY(-2px);
        box-shadow: 0 8px 16px rgba(0, 0, 0, 0.2);
      }

      .btn-secondary {
        background: rgba(255, 255, 255, 0.2);
        color: white;
        border: 2px solid rgba(255, 255, 255, 0.3);
      }

      .btn-secondary:hover {
        background: rgba(255, 255, 255, 0.3);
        border-color: rgba(255, 255, 255, 0.5);
      }

      .connection-status {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.75rem;
        margin-top: 2rem;
      }

      .status-indicator {
        position: relative;
        width: 12px;
        height: 12px;
        background: rgba(255, 255, 255, 0.5);
        border-radius: 50%;
        transition: background 0.3s ease;
      }

      .status-indicator.online {
        background: #38ef7d;
      }

      .pulse {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 100%;
        height: 100%;
        border-radius: 50%;
        background: inherit;
        animation: pulse-animation 2s ease-out infinite;
      }

      @keyframes pulse-animation {
        0% {
          transform: translate(-50%, -50%) scale(1);
          opacity: 1;
        }
        100% {
          transform: translate(-50%, -50%) scale(2.5);
          opacity: 0;
        }
      }

      .status-text {
        font-size: 0.875rem;
        font-weight: 500;
        text-transform: uppercase;
        letter-spacing: 0.05em;
      }

      @media (max-width: 640px) {
        .error-code {
          font-size: 3rem;
        }

        .error-title {
          font-size: 1.5rem;
        }

        .error-actions {
          flex-direction: column;
        }

        .btn {
          width: 100%;
          justify-content: center;
        }
      }
    `,
  ],
})
export class NoConnectionComponent implements OnInit, OnDestroy {
  isOnline = false;
  private checkInterval: any;

  constructor(private router: Router) {}

  ngOnInit(): void {
    // Check initial online status
    this.isOnline = navigator.onLine;

    // Listen for online/offline events
    window.addEventListener('online', this.handleOnline);
    window.addEventListener('offline', this.handleOffline);

    // Periodically check connection
    this.checkInterval = setInterval(() => {
      this.isOnline = navigator.onLine;
    }, 2000);
  }

  ngOnDestroy(): void {
    window.removeEventListener('online', this.handleOnline);
    window.removeEventListener('offline', this.handleOffline);
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
    }
  }

  private handleOnline = (): void => {
    this.isOnline = true;
  };

  private handleOffline = (): void => {
    this.isOnline = false;
  };

  retry(): void {
    if (this.isOnline) {
      window.location.reload();
    }
  }
}
