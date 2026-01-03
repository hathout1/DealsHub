# Fix: Authentication - Logout/Revoke & Password Reset

## 🎯 Problem Summary

Two critical authentication issues:
1. **Logout/Revoke:** Token expiry shows toast but doesn't clear tokens or redirect to login
2. **Password Reset:** "Forgot password?" link is broken, no UI components exist

---

## 🔴 ISSUE 1: Logout & Token Revoke Fix

### Root Cause
The error interceptor shows a toast on 401 errors but doesn't:
- Clear tokens from localStorage
- Clear user session
- Disconnect SignalR
- Redirect to login page

---

### Step 1: Create AuthStateService (Centralized Logout)

**CREATE:** `src/app/core/services/auth-state.service.ts`

```typescript
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { TokenService } from './token.service';
import { SessionStore } from '../state/session.store';
import { SignalRService } from './signalr.service';

@Injectable({ providedIn: 'root' })
export class AuthStateService {
  private router = inject(Router);
  private tokens = inject(TokenService);
  private session = inject(SessionStore);
  private signalR = inject(SignalRService);
  
  private isLoggingOut = false;

  /**
   * Force logout - clears all local state and redirects to login.
   * Use for: 401 errors, token expiry, manual logout
   * @param reason - Reason for logout (for logging)
   * @param showReturnUrl - Whether to include return URL in redirect
   */
  async forceLogout(reason: string = 'Session expired', showReturnUrl = true): Promise<void> {
    // Prevent multiple simultaneous logout attempts
    if (this.isLoggingOut) {
      console.log('🔐 [AuthState] Already logging out, skipping...');
      return;
    }
    
    this.isLoggingOut = true;
    console.log(`🚪 [AuthState] Force logout: ${reason}`);

    // 1. Disconnect SignalR first (before clearing tokens)
    try {
      await this.signalR.stop();
      console.log('✅ [AuthState] SignalR disconnected');
    } catch (error) {
      console.error('❌ [AuthState] SignalR disconnect failed:', error);
    }

    // 2. Clear tokens from localStorage
    try {
      this.tokens.clear();
      console.log('✅ [AuthState] Tokens cleared');
    } catch (error) {
      console.error('❌ [AuthState] Token clear failed:', error);
    }

    // 3. Clear session store (user data)
    try {
      this.session.clear();
      console.log('✅ [AuthState] Session cleared');
    } catch (error) {
      console.error('❌ [AuthState] Session clear failed:', error);
    }

    // 4. Redirect to login
    const currentUrl = this.router.url;
    const isAlreadyOnLogin = currentUrl.startsWith('/auth/login');
    
    if (!isAlreadyOnLogin) {
      const queryParams = showReturnUrl && currentUrl !== '/' 
        ? { returnUrl: currentUrl } 
        : {};
      
      await this.router.navigate(['/auth/login'], {
        queryParams,
        replaceUrl: true // Don't add to browser history
      });
      console.log('✅ [AuthState] Redirected to login');
    }

    this.isLoggingOut = false;
  }

  /**
   * Check if user is currently authenticated
   */
  isAuthenticated(): boolean {
    return this.tokens.isValid();
  }
}
```

---

### Step 2: Enhance Error Interceptor

**MODIFY:** `src/app/core/interceptors/error.interceptor.ts`

Find the 401 handling section (around line 132) and replace it:

```typescript
// Add imports at the top
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { TokenService } from '../services/token.service';
import { SessionStore } from '../state/session.store';
import { SignalRService } from '../services/signalr.service';
import { toast } from 'ngx-sonner';

// Inside the intercept function, find and replace the 401 handling:

// Handle authentication errors
if (error.status === 401) {
  console.warn('🔐 [Auth] Session expired or invalid token (401)');
  
  // Get services - use inject() in functional interceptor
  const router = inject(Router);
  const tokenService = inject(TokenService);
  const sessionStore = inject(SessionStore);
  const signalRService = inject(SignalRService);
  
  // Check if we have a token (avoid logout loop for unauthenticated requests)
  const hasToken = tokenService.getAccessToken();
  
  if (hasToken) {
    // Clear all session data
    try {
      // Stop SignalR connection
      signalRService.stop().catch(err => 
        console.error('❌ SignalR stop failed:', err)
      );
      
      // Clear tokens from localStorage
      tokenService.clear();
      
      // Clear user session
      sessionStore.clear();
      
      console.log('✅ [Auth] Session cleared on 401');
    } catch (cleanupError) {
      console.error('❌ [Auth] Failed to clear session:', cleanupError);
    }
    
    // Show toast notification
    toast.warning('Your session has expired. Please login again.');
    
    // Redirect to login with return URL
    const currentUrl = router.url;
    const isAuthPage = currentUrl.startsWith('/auth/');
    
    if (!isAuthPage) {
      router.navigate(['/auth/login'], {
        queryParams: { returnUrl: currentUrl },
        replaceUrl: true
      });
    }
  }
}
```

**⚠️ Alternative (Class-based Interceptor):**

If using a class-based interceptor, inject services in constructor:

```typescript
@Injectable()
export class ErrorInterceptor implements HttpInterceptor {
  constructor(
    private router: Router,
    private tokenService: TokenService,
    private sessionStore: SessionStore,
    private signalRService: SignalRService
  ) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        if (error.status === 401) {
          this.handleUnauthorized();
        }
        return throwError(() => error);
      })
    );
  }

  private handleUnauthorized(): void {
    const hasToken = this.tokenService.getAccessToken();
    
    if (hasToken) {
      this.signalRService.stop().catch(console.error);
      this.tokenService.clear();
      this.sessionStore.clear();
      
      toast.warning('Your session has expired. Please login again.');
      
      const currentUrl = this.router.url;
      if (!currentUrl.startsWith('/auth/')) {
        this.router.navigate(['/auth/login'], {
          queryParams: { returnUrl: currentUrl },
          replaceUrl: true
        });
      }
    }
  }
}
```

---

### Step 3: Fix AuthService.revoke() Method

**MODIFY:** `src/app/core/services/auth.service.ts`

Find the `revoke()` method and replace it:

```typescript
import { finalize, catchError, of, map } from 'rxjs';

revoke(): Observable<void> {
  const refreshToken = this.tokens.getRefreshToken();
  
  // If no refresh token, just clear locally
  if (!refreshToken) {
    console.warn('⚠️ [AuthService] No refresh token to revoke');
    this.cleanupSession();
    return of(void 0);
  }

  return this.http
    .post(`${environment.apiUrl}/Auth/revoke`, { refreshToken }, { responseType: 'text' })
    .pipe(
      // Use finalize() to ALWAYS execute cleanup, even on error
      finalize(() => {
        this.cleanupSession();
      }),
      // Catch errors but still return success (we cleaned up locally)
      catchError((err) => {
        console.warn('⚠️ [AuthService] Revoke endpoint failed:', err.message);
        console.log('✅ [AuthService] Tokens cleared locally anyway');
        return of(void 0);
      }),
      map(() => void 0)
    );
}

/**
 * Private helper to clean up session
 */
private async cleanupSession(): Promise<void> {
  console.log('🧹 [AuthService] Cleaning up session...');
  
  // Disconnect SignalR
  try {
    await this.signalR.stop();
    console.log('✅ [AuthService] SignalR disconnected');
  } catch (error) {
    console.error('❌ [AuthService] Failed to disconnect SignalR:', error);
  }
  
  // Clear tokens
  this.tokens.clear();
  console.log('✅ [AuthService] Tokens cleared');
}
```

---

### Step 4: Add Logging to TokenService.clear()

**MODIFY:** `src/app/core/services/token.service.ts`

Find the `clear()` method and replace it:

```typescript
clear(): void {
  if (!this.isBrowser) {
    console.warn('⚠️ [TokenService] Cannot clear tokens (not in browser environment)');
    return;
  }
  
  console.log('🧹 [TokenService] Clearing tokens from localStorage...');
  
  try {
    const hadAccessToken = !!localStorage.getItem(this.accessKey);
    const hadRefreshToken = !!localStorage.getItem(this.refreshKey);
    
    localStorage.removeItem(this.accessKey);
    localStorage.removeItem(this.refreshKey);
    localStorage.removeItem(this.expiresKey);
    localStorage.removeItem(this.userKey);
    
    // Verify tokens were actually removed
    const stillHasAccessToken = !!localStorage.getItem(this.accessKey);
    const stillHasRefreshToken = !!localStorage.getItem(this.refreshKey);
    
    if (stillHasAccessToken || stillHasRefreshToken) {
      console.error('❌ [TokenService] Failed to clear some tokens!');
    } else if (hadAccessToken || hadRefreshToken) {
      console.log('✅ [TokenService] All tokens removed successfully');
    } else {
      console.log('ℹ️ [TokenService] No tokens were present to clear');
    }
  } catch (error) {
    console.error('❌ [TokenService] Failed to clear tokens:', error);
  }
}
```

---

### Step 5: Update Logout Button Handlers

**MODIFY:** `src/app/layout/home-navbar.component.ts`

Find the `logout()` method and update it:

```typescript
// Add import at the top
import { AuthStateService } from '../core/services/auth-state.service';

// Add to constructor or inject
private authState = inject(AuthStateService);

// Replace logout() method
logout(): void {
  this.closeMobileMenu();
  this.closeProfileMenu();
  
  // Call revoke to notify backend, then clean up locally
  this.auth.revoke().subscribe({
    next: () => {
      console.log('✅ [Navbar] Logout successful');
      this.session.clear();
      this.router.navigate(['/auth/login']);
    },
    error: (err) => {
      console.warn('⚠️ [Navbar] Revoke failed, clearing locally:', err.message);
      // Even if revoke fails, ALWAYS clear local state and redirect
      this.session.clear();
      this.router.navigate(['/auth/login']);
    }
  });
}
```

---

## 🔴 ISSUE 2: Password Reset Fix

### Step 1: Fix Forgot Password Link

**MODIFY:** `src/app/components/login/component.html`

Find this line (around line 61):
```html
<a href="#" class="forgot-link">Forgot password?</a>
```

Replace with:
```html
<a routerLink="/auth/forgot-password" class="forgot-link">Forgot password?</a>
```

**Also add RouterModule to component imports:**
```typescript
import { RouterModule } from '@angular/router';

@Component({
  // ...
  imports: [CommonModule, ReactiveFormsModule, RouterModule, /* ... */],
})
```

---

### Step 2: Create Forgot Password Component

**CREATE:** `src/app/features/auth/forgot-password/forgot-password.component.ts`

```typescript
import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { toast } from 'ngx-sonner';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './forgot-password.component.html',
  styleUrls: ['./forgot-password.component.scss']
})
export class ForgotPasswordComponent {
  private auth = inject(AuthService);
  
  emailForm = new FormGroup({
    email: new FormControl('', [
      Validators.required, 
      Validators.email
    ])
  });
  
  isLoading = signal(false);
  emailSent = signal(false);
  errorMessage = signal<string | null>(null);

  get email() {
    return this.emailForm.get('email');
  }

  onSubmit(): void {
    if (this.emailForm.invalid) {
      this.emailForm.markAllAsTouched();
      return;
    }
    
    this.isLoading.set(true);
    this.errorMessage.set(null);
    
    const emailValue = this.emailForm.value.email!;
    
    this.auth.forgotPassword(emailValue).subscribe({
      next: (response) => {
        this.emailSent.set(true);
        toast.success('Password reset link sent to your email');
        console.log('✅ [ForgotPassword] Email sent successfully');
      },
      error: (err) => {
        console.error('❌ [ForgotPassword] Error:', err);
        
        if (err.status === 0) {
          this.errorMessage.set('Network error. Please check your connection.');
        } else if (err.status === 429) {
          this.errorMessage.set('Too many requests. Please wait a few minutes.');
        } else if (err.status === 500 || err.status === 501) {
          // Backend placeholder returns 500/501
          this.errorMessage.set('Email service is not configured. Please contact support.');
          toast.error('Email service is not available');
        } else {
          this.errorMessage.set('Failed to send reset email. Please try again.');
        }
        
        this.isLoading.set(false);
      },
      complete: () => {
        this.isLoading.set(false);
      }
    });
  }
}
```

**CREATE:** `src/app/features/auth/forgot-password/forgot-password.component.html`

```html
<div class="forgot-password-page">
  <div class="forgot-password-card">
    <!-- Back to Login -->
    <a routerLink="/auth/login" class="back-link">
      ← Back to Login
    </a>

    <!-- Header -->
    <div class="card-header">
      <div class="icon-wrapper">
        <span class="icon">🔐</span>
      </div>
      <h1>Forgot Password?</h1>
      <p>Enter your email address and we'll send you a link to reset your password.</p>
    </div>

    <!-- Success State -->
    <div *ngIf="emailSent()" class="success-state">
      <div class="success-icon">✅</div>
      <h2>Check Your Email</h2>
      <p>
        We've sent a password reset link to 
        <strong>{{ emailForm.value.email }}</strong>
      </p>
      <p class="hint">
        Didn't receive the email? Check your spam folder or 
        <button type="button" (click)="emailSent.set(false)" class="link-button">
          try again
        </button>
      </p>
      
      <a routerLink="/auth/login" class="btn-primary">
        Return to Login
      </a>
    </div>

    <!-- Form -->
    <form 
      *ngIf="!emailSent()" 
      [formGroup]="emailForm" 
      (ngSubmit)="onSubmit()"
      class="forgot-form"
    >
      <!-- Error Message -->
      <div *ngIf="errorMessage()" class="error-banner">
        <span class="error-icon">⚠️</span>
        {{ errorMessage() }}
      </div>

      <!-- Email Field -->
      <div class="form-group">
        <label for="email">Email Address</label>
        <input
          type="email"
          id="email"
          formControlName="email"
          placeholder="you@example.com"
          [class.invalid]="email?.invalid && email?.touched"
          autocomplete="email"
        />
        <div *ngIf="email?.invalid && email?.touched" class="field-error">
          <span *ngIf="email?.errors?.['required']">Email is required</span>
          <span *ngIf="email?.errors?.['email']">Please enter a valid email</span>
        </div>
      </div>

      <!-- Submit Button -->
      <button 
        type="submit" 
        class="btn-submit"
        [disabled]="isLoading() || emailForm.invalid"
      >
        <span *ngIf="!isLoading()">Send Reset Link</span>
        <span *ngIf="isLoading()" class="loading">
          <span class="spinner"></span>
          Sending...
        </span>
      </button>
    </form>

    <!-- Footer -->
    <div class="card-footer">
      <p>
        Remember your password? 
        <a routerLink="/auth/login">Sign in</a>
      </p>
    </div>
  </div>
</div>
```

**CREATE:** `src/app/features/auth/forgot-password/forgot-password.component.scss`

```scss
.forgot-password-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.forgot-password-card {
  width: 100%;
  max-width: 420px;
  background: white;
  border-radius: 20px;
  padding: 40px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.back-link {
  display: inline-block;
  color: #6b7280;
  text-decoration: none;
  font-size: 14px;
  margin-bottom: 24px;
  
  &:hover {
    color: #667eea;
  }
}

.card-header {
  text-align: center;
  margin-bottom: 32px;
  
  .icon-wrapper {
    width: 64px;
    height: 64px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 16px;
    
    .icon {
      font-size: 28px;
    }
  }
  
  h1 {
    font-size: 24px;
    font-weight: 700;
    color: #1f2937;
    margin: 0 0 8px 0;
  }
  
  p {
    color: #6b7280;
    margin: 0;
    font-size: 14px;
    line-height: 1.5;
  }
}

.forgot-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  label {
    display: block;
    font-size: 14px;
    font-weight: 600;
    color: #374151;
    margin-bottom: 6px;
  }
  
  input {
    width: 100%;
    padding: 12px 16px;
    border: 2px solid #e5e7eb;
    border-radius: 10px;
    font-size: 16px;
    transition: all 0.2s;
    
    &:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }
    
    &.invalid {
      border-color: #ef4444;
    }
    
    &::placeholder {
      color: #9ca3af;
    }
  }
}

.field-error {
  color: #ef4444;
  font-size: 13px;
  margin-top: 4px;
}

.error-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: #fef2f2;
  border: 1px solid #fee2e2;
  border-radius: 10px;
  color: #991b1b;
  font-size: 14px;
  
  .error-icon {
    font-size: 16px;
  }
}

.btn-submit {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  }
  
  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
  
  .loading {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }
}

.spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

// Success State
.success-state {
  text-align: center;
  
  .success-icon {
    font-size: 48px;
    margin-bottom: 16px;
  }
  
  h2 {
    font-size: 20px;
    font-weight: 700;
    color: #1f2937;
    margin: 0 0 8px 0;
  }
  
  p {
    color: #6b7280;
    margin: 0 0 8px 0;
    font-size: 14px;
    
    strong {
      color: #1f2937;
    }
  }
  
  .hint {
    margin-top: 16px;
  }
  
  .link-button {
    background: none;
    border: none;
    color: #667eea;
    cursor: pointer;
    text-decoration: underline;
    font-size: inherit;
  }
  
  .btn-primary {
    display: inline-block;
    margin-top: 24px;
    padding: 12px 32px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border-radius: 10px;
    text-decoration: none;
    font-weight: 600;
    transition: all 0.2s;
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    }
  }
}

.card-footer {
  margin-top: 24px;
  text-align: center;
  padding-top: 24px;
  border-top: 1px solid #e5e7eb;
  
  p {
    color: #6b7280;
    font-size: 14px;
    margin: 0;
    
    a {
      color: #667eea;
      text-decoration: none;
      font-weight: 600;
      
      &:hover {
        text-decoration: underline;
      }
    }
  }
}

// Responsive
@media (max-width: 480px) {
  .forgot-password-card {
    padding: 24px;
  }
}
```

---

### Step 3: Create Reset Password Component

**CREATE:** `src/app/features/auth/reset-password/reset-password.component.ts`

```typescript
import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { RouterModule, ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { toast } from 'ngx-sonner';

// Password match validator
function passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
  const password = control.get('newPassword');
  const confirmPassword = control.get('confirmPassword');
  
  if (password && confirmPassword && password.value !== confirmPassword.value) {
    return { passwordMismatch: true };
  }
  return null;
}

// Password strength validator
function passwordStrengthValidator(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  if (!value) return null;
  
  const hasUpperCase = /[A-Z]/.test(value);
  const hasLowerCase = /[a-z]/.test(value);
  const hasNumeric = /[0-9]/.test(value);
  const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(value);
  
  const valid = hasUpperCase && hasLowerCase && hasNumeric && hasSpecial;
  
  return valid ? null : { weakPassword: true };
}

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './reset-password.component.html',
  styleUrls: ['./reset-password.component.scss']
})
export class ResetPasswordComponent implements OnInit {
  private auth = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  
  token = signal<string | null>(null);
  email = signal<string | null>(null);
  
  passwordForm = new FormGroup({
    newPassword: new FormControl('', [
      Validators.required,
      Validators.minLength(8),
      passwordStrengthValidator
    ]),
    confirmPassword: new FormControl('', [Validators.required])
  }, { validators: passwordMatchValidator });
  
  isLoading = signal(false);
  resetSuccess = signal(false);
  errorMessage = signal<string | null>(null);
  showPassword = signal(false);
  showConfirmPassword = signal(false);

  get newPassword() {
    return this.passwordForm.get('newPassword');
  }

  get confirmPassword() {
    return this.passwordForm.get('confirmPassword');
  }

  ngOnInit(): void {
    // Get token and email from URL query params
    const queryToken = this.route.snapshot.queryParams['token'];
    const queryEmail = this.route.snapshot.queryParams['email'];
    
    this.token.set(queryToken || null);
    this.email.set(queryEmail || null);
    
    // Validate we have required params
    if (!this.token() || !this.email()) {
      toast.error('Invalid password reset link');
      this.errorMessage.set('Invalid or missing reset link. Please request a new one.');
    }
  }

  togglePasswordVisibility(field: 'password' | 'confirm'): void {
    if (field === 'password') {
      this.showPassword.set(!this.showPassword());
    } else {
      this.showConfirmPassword.set(!this.showConfirmPassword());
    }
  }

  getPasswordStrength(): { level: string; percent: number; color: string } {
    const password = this.newPassword?.value || '';
    let strength = 0;
    
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength++;
    
    if (strength <= 2) return { level: 'Weak', percent: 33, color: '#ef4444' };
    if (strength <= 4) return { level: 'Medium', percent: 66, color: '#f59e0b' };
    return { level: 'Strong', percent: 100, color: '#10b981' };
  }

  onSubmit(): void {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }
    
    if (!this.token() || !this.email()) {
      this.errorMessage.set('Invalid reset link. Please request a new one.');
      return;
    }
    
    this.isLoading.set(true);
    this.errorMessage.set(null);
    
    const { newPassword, confirmPassword } = this.passwordForm.value;
    
    this.auth.resetPassword(
      this.email()!,
      this.token()!,
      newPassword!,
      confirmPassword!
    ).subscribe({
      next: () => {
        this.resetSuccess.set(true);
        toast.success('Password reset successfully!');
        console.log('✅ [ResetPassword] Password reset successful');
      },
      error: (err) => {
        console.error('❌ [ResetPassword] Error:', err);
        
        if (err.status === 400) {
          this.errorMessage.set('Invalid or expired reset token. Please request a new link.');
        } else if (err.status === 500 || err.status === 501) {
          this.errorMessage.set('Password reset service is not available. Please contact support.');
        } else {
          this.errorMessage.set('Failed to reset password. Please try again.');
        }
        
        this.isLoading.set(false);
      },
      complete: () => {
        this.isLoading.set(false);
      }
    });
  }
}
```

**CREATE:** `src/app/features/auth/reset-password/reset-password.component.html`

```html
<div class="reset-password-page">
  <div class="reset-password-card">
    <!-- Header -->
    <div class="card-header">
      <div class="icon-wrapper">
        <span class="icon">🔑</span>
      </div>
      <h1>Reset Your Password</h1>
      <p *ngIf="email()">
        Create a new password for <strong>{{ email() }}</strong>
      </p>
    </div>

    <!-- Success State -->
    <div *ngIf="resetSuccess()" class="success-state">
      <div class="success-icon">✅</div>
      <h2>Password Reset Complete!</h2>
      <p>Your password has been successfully updated.</p>
      <a routerLink="/auth/login" class="btn-primary">
        Sign In Now
      </a>
    </div>

    <!-- Invalid Link State -->
    <div *ngIf="!token() || !email()" class="error-state">
      <div class="error-icon">⚠️</div>
      <h2>Invalid Reset Link</h2>
      <p>This password reset link is invalid or has expired.</p>
      <a routerLink="/auth/forgot-password" class="btn-primary">
        Request New Link
      </a>
    </div>

    <!-- Form -->
    <form 
      *ngIf="token() && email() && !resetSuccess()" 
      [formGroup]="passwordForm" 
      (ngSubmit)="onSubmit()"
      class="reset-form"
    >
      <!-- Error Message -->
      <div *ngIf="errorMessage()" class="error-banner">
        <span class="error-icon">⚠️</span>
        {{ errorMessage() }}
      </div>

      <!-- New Password Field -->
      <div class="form-group">
        <label for="newPassword">New Password</label>
        <div class="password-input-wrapper">
          <input
            [type]="showPassword() ? 'text' : 'password'"
            id="newPassword"
            formControlName="newPassword"
            placeholder="Enter new password"
            [class.invalid]="newPassword?.invalid && newPassword?.touched"
            autocomplete="new-password"
          />
          <button 
            type="button" 
            class="toggle-password"
            (click)="togglePasswordVisibility('password')"
          >
            {{ showPassword() ? '👁️' : '👁️‍🗨️' }}
          </button>
        </div>
        
        <!-- Password Strength Indicator -->
        <div *ngIf="newPassword?.value" class="password-strength">
          <div class="strength-bar">
            <div 
              class="strength-fill" 
              [style.width.%]="getPasswordStrength().percent"
              [style.background]="getPasswordStrength().color"
            ></div>
          </div>
          <span class="strength-text" [style.color]="getPasswordStrength().color">
            {{ getPasswordStrength().level }}
          </span>
        </div>
        
        <div *ngIf="newPassword?.invalid && newPassword?.touched" class="field-error">
          <span *ngIf="newPassword?.errors?.['required']">Password is required</span>
          <span *ngIf="newPassword?.errors?.['minlength']">Password must be at least 8 characters</span>
          <span *ngIf="newPassword?.errors?.['weakPassword']">
            Password must include uppercase, lowercase, number, and special character
          </span>
        </div>
      </div>

      <!-- Confirm Password Field -->
      <div class="form-group">
        <label for="confirmPassword">Confirm Password</label>
        <div class="password-input-wrapper">
          <input
            [type]="showConfirmPassword() ? 'text' : 'password'"
            id="confirmPassword"
            formControlName="confirmPassword"
            placeholder="Confirm new password"
            [class.invalid]="(confirmPassword?.invalid || passwordForm.errors?.['passwordMismatch']) && confirmPassword?.touched"
            autocomplete="new-password"
          />
          <button 
            type="button" 
            class="toggle-password"
            (click)="togglePasswordVisibility('confirm')"
          >
            {{ showConfirmPassword() ? '👁️' : '👁️‍🗨️' }}
          </button>
        </div>
        <div *ngIf="confirmPassword?.touched" class="field-error">
          <span *ngIf="confirmPassword?.errors?.['required']">Please confirm your password</span>
          <span *ngIf="passwordForm.errors?.['passwordMismatch']">Passwords do not match</span>
        </div>
      </div>

      <!-- Password Requirements -->
      <div class="password-requirements">
        <p class="requirements-title">Password must contain:</p>
        <ul>
          <li [class.met]="newPassword?.value?.length >= 8">At least 8 characters</li>
          <li [class.met]="newPassword?.value && /[A-Z]/.test(newPassword.value)">One uppercase letter</li>
          <li [class.met]="newPassword?.value && /[a-z]/.test(newPassword.value)">One lowercase letter</li>
          <li [class.met]="newPassword?.value && /[0-9]/.test(newPassword.value)">One number</li>
          <li [class.met]="newPassword?.value && /[!@#$%^&*(),.?\":{}|<>]/.test(newPassword.value)">One special character</li>
        </ul>
      </div>

      <!-- Submit Button -->
      <button 
        type="submit" 
        class="btn-submit"
        [disabled]="isLoading() || passwordForm.invalid"
      >
        <span *ngIf="!isLoading()">Reset Password</span>
        <span *ngIf="isLoading()" class="loading">
          <span class="spinner"></span>
          Resetting...
        </span>
      </button>
    </form>

    <!-- Footer -->
    <div class="card-footer">
      <p>
        <a routerLink="/auth/login">← Back to Login</a>
      </p>
    </div>
  </div>
</div>
```

**CREATE:** `src/app/features/auth/reset-password/reset-password.component.scss`

```scss
.reset-password-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.reset-password-card {
  width: 100%;
  max-width: 440px;
  background: white;
  border-radius: 20px;
  padding: 40px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.card-header {
  text-align: center;
  margin-bottom: 32px;
  
  .icon-wrapper {
    width: 64px;
    height: 64px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 16px;
    
    .icon {
      font-size: 28px;
    }
  }
  
  h1 {
    font-size: 24px;
    font-weight: 700;
    color: #1f2937;
    margin: 0 0 8px 0;
  }
  
  p {
    color: #6b7280;
    margin: 0;
    font-size: 14px;
    
    strong {
      color: #1f2937;
    }
  }
}

.reset-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  label {
    display: block;
    font-size: 14px;
    font-weight: 600;
    color: #374151;
    margin-bottom: 6px;
  }
}

.password-input-wrapper {
  position: relative;
  
  input {
    width: 100%;
    padding: 12px 48px 12px 16px;
    border: 2px solid #e5e7eb;
    border-radius: 10px;
    font-size: 16px;
    transition: all 0.2s;
    
    &:focus {
      outline: none;
      border-color: #667eea;
      box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }
    
    &.invalid {
      border-color: #ef4444;
    }
  }
  
  .toggle-password {
    position: absolute;
    right: 12px;
    top: 50%;
    transform: translateY(-50%);
    background: none;
    border: none;
    cursor: pointer;
    font-size: 18px;
    padding: 4px;
  }
}

.password-strength {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
  
  .strength-bar {
    flex: 1;
    height: 4px;
    background: #e5e7eb;
    border-radius: 2px;
    overflow: hidden;
  }
  
  .strength-fill {
    height: 100%;
    transition: all 0.3s;
    border-radius: 2px;
  }
  
  .strength-text {
    font-size: 12px;
    font-weight: 600;
  }
}

.field-error {
  color: #ef4444;
  font-size: 13px;
  margin-top: 4px;
}

.error-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: #fef2f2;
  border: 1px solid #fee2e2;
  border-radius: 10px;
  color: #991b1b;
  font-size: 14px;
}

.password-requirements {
  background: #f9fafb;
  padding: 16px;
  border-radius: 10px;
  
  .requirements-title {
    font-size: 13px;
    font-weight: 600;
    color: #374151;
    margin: 0 0 8px 0;
  }
  
  ul {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  
  li {
    font-size: 13px;
    color: #9ca3af;
    padding: 2px 0;
    padding-left: 20px;
    position: relative;
    
    &::before {
      content: '○';
      position: absolute;
      left: 0;
    }
    
    &.met {
      color: #10b981;
      
      &::before {
        content: '✓';
      }
    }
  }
}

.btn-submit {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  
  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
  }
  
  &:disabled {
    opacity: 0.7;
    cursor: not-allowed;
  }
  
  .loading {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
  }
}

.spinner {
  width: 18px;
  height: 18px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: white;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

// Success/Error States
.success-state,
.error-state {
  text-align: center;
  padding: 20px 0;
  
  .success-icon,
  .error-icon {
    font-size: 48px;
    margin-bottom: 16px;
  }
  
  h2 {
    font-size: 20px;
    font-weight: 700;
    color: #1f2937;
    margin: 0 0 8px 0;
  }
  
  p {
    color: #6b7280;
    margin: 0 0 24px 0;
  }
  
  .btn-primary {
    display: inline-block;
    padding: 12px 32px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    border-radius: 10px;
    text-decoration: none;
    font-weight: 600;
    transition: all 0.2s;
    
    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
    }
  }
}

.card-footer {
  margin-top: 24px;
  text-align: center;
  padding-top: 24px;
  border-top: 1px solid #e5e7eb;
  
  p {
    margin: 0;
  }
  
  a {
    color: #667eea;
    text-decoration: none;
    font-size: 14px;
    
    &:hover {
      text-decoration: underline;
    }
  }
}

@media (max-width: 480px) {
  .reset-password-card {
    padding: 24px;
  }
}
```

---

### Step 4: Add Routes to auth.routes.ts

**MODIFY:** `src/app/features/auth/auth.routes.ts`

Add these routes:

```typescript
import { Routes } from '@angular/router';

export const AUTH_ROUTES: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./login/login.component').then(m => m.LoginComponent),
    title: 'Login - DealHub'
  },
  {
    path: 'register',
    loadComponent: () => import('./register/register.component').then(m => m.RegisterComponent),
    title: 'Register - DealHub'
  },
  // ADD THESE TWO ROUTES:
  {
    path: 'forgot-password',
    loadComponent: () => import('./forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent),
    title: 'Forgot Password - DealHub'
  },
  {
    path: 'reset-password',
    loadComponent: () => import('./reset-password/reset-password.component').then(m => m.ResetPasswordComponent),
    title: 'Reset Password - DealHub'
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  }
];
```

---

## ✅ Testing Checklist

### Issue 1: Logout/Revoke
- [ ] On 401 error: Toast appears with "Session expired" message
- [ ] On 401 error: User redirected to `/auth/login`
- [ ] On 401 error: Access token removed from localStorage
- [ ] On 401 error: Refresh token removed from localStorage
- [ ] On 401 error: User data cleared from SessionStore
- [ ] On 401 error: SignalR disconnected
- [ ] Manual logout button: Works and redirects to login
- [ ] Manual logout: Tokens cleared even if revoke API fails
- [ ] No infinite redirect loop when on login page
- [ ] Return URL preserved in query params

### Issue 2: Password Reset
- [ ] "Forgot password?" link navigates to `/auth/forgot-password`
- [ ] Forgot password form validates email
- [ ] Forgot password shows error: "Email service not configured"
- [ ] Reset password page validates token/email from URL
- [ ] Reset password shows strength indicator
- [ ] Reset password validates password match
- [ ] Password requirements checklist updates in real-time
- [ ] Invalid reset link shows error state
- [ ] Success state shows with "Sign In Now" button

---

## ⚠️ Backend Requirements (For Backend Team)

The frontend is ready, but **backend needs to implement email service**:

1. **Configure Email Provider** (SendGrid, AWS SES, or SMTP)
2. **Forgot Password Endpoint:**
   - Generate secure reset token (JWT or UUID)
   - Store token with 1-hour expiry
   - Send email with reset link
3. **Reset Password Endpoint:**
   - Validate token exists and not expired
   - Update user password
   - Invalidate used token
4. **Security:**
   - Rate limit: 3 requests/hour/IP
   - Don't reveal if email exists
   - Invalidate all sessions after password change

---

**Last Updated:** December 3, 2025
