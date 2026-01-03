import { Component, inject, ChangeDetectorRef, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, FormsModule, Validators } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { trigger, transition, style, animate } from '@angular/animations';
import { AuthService } from '../../core/services/auth.service';
import { MockAuthService } from '../../core/services/mock-auth.service';
import { TokenService } from '../../core/services/token.service';

// Use mock auth for testing without backend
const USE_MOCK = false;

@Component({
  standalone: true,
  selector: 'dh-login',
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterLink],
  templateUrl: './component.html',
  styleUrls: ['./component.scss'],
  animations: [
    trigger('fadeInUp', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(30px)' }),
        animate('800ms 200ms ease-out', style({ opacity: 1, transform: 'translateY(0)' })),
      ]),
    ]),
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('600ms ease-out', style({ opacity: 1 })),
      ]),
    ]),
  ],
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private realAuth = inject(AuthService);
  private mockAuth = inject(MockAuthService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private tokenService = inject(TokenService);

  showPassword = false;
  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);
  rememberMe = false;

  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required]],
  });

  submit() {
    // Mark all fields as touched to show validation errors
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach((key) => {
        this.form.get(key)?.markAsTouched();
      });
      this.error.set('Please fill in all required fields correctly.');
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    // Use mock auth if backend is offline, otherwise use real auth
    const authService = USE_MOCK ? this.mockAuth : this.realAuth;

    authService.login(this.form.getRawValue()).subscribe({
      next: () => {
        this.loading.set(false);
        this.success.set('✓ Login successful! Redirecting to your dashboard...');
        // Quick delay to show success message
        setTimeout(() => {
          // Redirect based on user role
          const user = this.tokenService.getUser();
          console.log('[Login] User from token service:', user);
          console.log('[Login] User roles:', user?.roles);
          const isAdmin = user?.roles?.includes('Admin');
          console.log('[Login] Is admin?', isAdmin);
          if (isAdmin) {
            console.log('[Login] Redirecting to admin dashboard');
            this.router.navigate(['/admin/dashboard']);
          } else {
            console.log('[Login] Redirecting to home');
            this.router.navigate(['/home']);
          }
        }, 1500);
      },
      error: (err) => {
        this.loading.set(false);
        this.success.set(null);

        // Handle specific error cases
        if (err.status === 401) {
          this.error.set('Invalid email or password. Please check your credentials and try again.');
        } else if (err.status === 0 || err.name === 'TimeoutError') {
          this.error.set('Cannot connect to server. Please check if the backend is running.');
        } else if (err.status === 400) {
          this.error.set('Invalid request. Please check your input.');
        } else {
          this.error.set(err?.error?.message || err?.message || 'Login failed. Please try again.');
        }

        console.error('Login error:', err);
        console.log('Error status:', err.status);
        console.log('Error message set to:', this.error());

        // Force change detection
        this.cdr.detectChanges();
      },
    });
  }

  /**
   * Initiates Google OAuth login flow
   * Redirects to backend Google login endpoint
   */
  loginWithGoogle() {
    this.realAuth.loginWithGoogle();
  }
}
