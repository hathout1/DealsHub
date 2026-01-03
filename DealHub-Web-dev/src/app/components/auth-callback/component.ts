import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  standalone: true,
  selector: 'dh-auth-callback',
  imports: [CommonModule],
  template: `
    <div class="callback-container">
      <div class="callback-card">
        @if (loading) {
        <div class="loading-state">
          <div class="spinner"></div>
          <h2 class="loading-title">Completing Sign In...</h2>
          <p class="loading-text">Please wait while we authenticate your account</p>
        </div>
        } @if (error) {
        <div class="error-state">
          <svg class="error-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <h2 class="error-title">Authentication Failed</h2>
          <p class="error-text">{{ error }}</p>
          <button (click)="redirectToLogin()" class="btn-retry">Return to Login</button>
        </div>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .callback-container {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        padding: 1rem;
      }

      .callback-card {
        background: white;
        border-radius: 1rem;
        padding: 3rem;
        box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
        max-width: 400px;
        width: 100%;
        text-align: center;
      }

      .loading-state,
      .error-state {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 1rem;
      }

      .spinner {
        width: 4rem;
        height: 4rem;
        border: 4px solid #e5e7eb;
        border-top-color: #3b82f6;
        border-radius: 50%;
        animation: spin 1s linear infinite;
      }

      @keyframes spin {
        to {
          transform: rotate(360deg);
        }
      }

      .loading-title,
      .error-title {
        font-size: 1.5rem;
        font-weight: 700;
        color: #1f2937;
        margin: 0;
      }

      .loading-text,
      .error-text {
        color: #6b7280;
        margin: 0;
      }

      .error-icon {
        width: 4rem;
        height: 4rem;
        color: #ef4444;
      }

      .btn-retry {
        margin-top: 1rem;
        padding: 0.75rem 2rem;
        background: linear-gradient(135deg, #3b82f6, #2563eb);
        color: white;
        border: none;
        border-radius: 0.5rem;
        font-weight: 600;
        cursor: pointer;
        transition: transform 0.2s;
      }

      .btn-retry:hover {
        transform: translateY(-2px);
      }
    `,
  ],
})
export class AuthCallbackComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private authService = inject(AuthService);

  loading = true;
  error: string | null = null;

  ngOnInit() {
    // Get token from query parameters
    this.route.queryParams.subscribe((params) => {
      const token = params['token'];

      if (token) {
        // Token from query parameter (expected flow)
        this.handleToken(token);
      } else {
        // Check if backend sent us directly to callback without redirect
        // This happens if backend is not configured to redirect properly
        this.loading = false;
        this.error =
          'Backend configuration issue: Backend should redirect to http://localhost:4200/auth/callback?token=YOUR_TOKEN instead of returning JSON directly. Please update your backend redirect URL.';
      }
    });
  }

  private handleToken(token: string) {
    // Handle the Google callback
    this.authService.handleGoogleCallback(token).subscribe({
      next: (user) => {
        console.log('Google login successful:', user);
        this.loading = false;
        // Redirect to home after successful authentication
        setTimeout(() => {
          this.router.navigate(['/home']);
        }, 500);
      },
      error: (err) => {
        console.error('Google callback error:', err);
        this.loading = false;
        this.error = err?.error?.message || 'Failed to authenticate. Please try again.';
      },
    });
  }

  redirectToLogin() {
    this.router.navigate(['/auth/login']);
  }
}
