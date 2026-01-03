# Issue Report: Authentication - Logout/Revoke & Password Reset Problems

**Issue ID:** AUTH-001  
**Date:** December 3, 2025  
**Priority:** CRITICAL  
**Status:** Open  
**Reporter:** Nada

---

## 📋 Issue Summary

Two critical authentication issues affecting user experience:

1. **Logout/Token Revoke:** Session expired toast appears but user is not properly logged out, tokens remain in localStorage
2. **Password Reset Flow:** Forgot/Reset password endpoints are placeholders in backend, no email verification implemented

---

## 🔴 Issue 1: Logout & Token Revoke Failure

### Current Behavior (Broken):

**Symptoms:**

- Toast message appears: "Your session has expired. Please login again."
- User remains on the same page (not redirected to login)
- Access token and refresh token remain in localStorage
- User data still present in SessionStore
- User can continue navigating protected routes
- API requests still include Bearer token in headers

**User Flow:**

1. User is logged in and browsing the app
2. Token expires or becomes invalid
3. Next API call returns 401 Unauthorized
4. Error interceptor shows toast: "Your session has expired. Please login again."
5. ❌ **PROBLEM:** User NOT redirected to login page
6. ❌ **PROBLEM:** Tokens NOT cleared from localStorage
7. ❌ **PROBLEM:** User can still access protected pages

**Console Logs:**

```
🔐 [Auth] Session expired or invalid token
⚠️ Your session has expired. Please login again.
[User remains on current page with stale tokens]
```

### Root Causes:

#### 1. **Error Interceptor Only Shows Toast**

**File:** `src/app/core/interceptors/error.interceptor.ts` (line 132)

```typescript
// Handle authentication errors
if (error.status === 401) {
  console.warn('🔐 [Auth] Session expired or invalid token');
  toast.warning('Your session has expired. Please login again.');
  // ❌ MISSING: No logout/redirect logic here!
}
```

**Problem:** The interceptor detects 401 errors and shows a toast, but:

- Does NOT clear tokens from localStorage
- Does NOT call `AuthService.revoke()` or `TokenService.clear()`
- Does NOT redirect to login page
- Does NOT clear SessionStore

#### 2. **Revoke Endpoint May Fail Silently**

**File:** `src/app/core/services/auth.service.ts` (line 190-206)

```typescript
revoke(): Observable<void> {
  const refreshToken = this.tokens.getRefreshToken();
  return this.http
    .post(`${environment.apiUrl}/Auth/revoke`, { refreshToken }, { responseType: 'text' })
    .pipe(
      tap(async () => {
        // Disconnect SignalR before clearing tokens
        try {
          await this.signalR.stop();
          console.log('✅ [AuthService] SignalR disconnected');
        } catch (error) {
          console.error('❌ [AuthService] Failed to disconnect SignalR:', error);
        }
        this.tokens.clear();
      }),
      map(() => void 0)
    );
}
```

**Problems:**

- If HTTP request fails (network error, 401, 500), `tap()` never executes
- Tokens are NOT cleared on backend errors
- SignalR may not disconnect properly
- Observable error is thrown, but tokens remain in localStorage

#### 3. **Manual Logout Works, But Automatic Logout Doesn't**

**File:** `src/app/layout/home-navbar.component.ts` (line 1057-1071)

```typescript
logout() {
  this.closeMobileMenu();
  this.closeProfileMenu();
  this.auth.revoke().subscribe({
    next: () => {
      this.session.clear();
      this.router.navigate(['/auth/login']);
    },
    error: () => {
      // Even if revoke fails, clear local state and redirect
      this.session.clear();
      this.router.navigate(['/auth/login']);
    },
  });
}
```

**This works when user clicks "Logout" button, but:**

- 401 errors from API calls do NOT trigger this flow
- Error interceptor does NOT call logout()
- No automatic session cleanup on token expiry

#### 4. **Token Service Clear() May Not Execute**

**File:** `src/app/core/services/token.service.ts` (line 94-102)

```typescript
clear(): void {
  if (!this.isBrowser) return;
  try {
    localStorage.removeItem(this.accessKey);
    localStorage.removeItem(this.refreshKey);
    localStorage.removeItem(this.expiresKey);
    localStorage.removeItem(this.userKey);
  } catch {}
}
```

**Problems:**

- Silent failure (empty catch block)
- No error logging
- No confirmation that tokens were actually removed
- SSR guard may prevent execution in some cases

#### 5. **SessionStore Clear() Called After Redirect**

**File:** `src/app/core/state/session.store.ts` (line 30-34)

```typescript
clear() {
  console.log('🔐 [SessionStore] Clearing session');
  this.tokens.clear();
  this.user.set(null);
}
```

**Problem:** Only clears if explicitly called by logout method, not automatically on 401

---

### Expected Behavior (Correct):

**On 401 Unauthorized Error:**

1. ✅ Error interceptor detects 401 status
2. ✅ Show toast: "Your session has expired. Please login again."
3. ✅ Call `TokenService.clear()` to remove all tokens from localStorage
4. ✅ Call `SessionStore.clear()` to reset user state
5. ✅ Disconnect SignalR connection
6. ✅ Redirect to `/auth/login` with return URL
7. ✅ Block further API requests until re-authentication

**On Manual Logout (Button Click):**

1. ✅ Call `AuthService.revoke()` to invalidate refresh token on backend
2. ✅ On success OR error: Clear local tokens
3. ✅ Disconnect SignalR
4. ✅ Redirect to login page

---

### Solutions Required:

#### Solution 1: Enhance Error Interceptor

**File:** `src/app/core/interceptors/error.interceptor.ts`

Add automatic logout on 401:

```typescript
// Handle authentication errors
if (error.status === 401) {
  console.warn('🔐 [Auth] Session expired or invalid token');

  // Inject required services
  const router = inject(Router);
  const tokenService = inject(TokenService);
  const sessionStore = inject(SessionStore);
  const signalRService = inject(SignalRService);

  // Clear tokens and session
  try {
    signalRService.stop().catch(console.error);
    tokenService.clear();
    sessionStore.clear();
  } catch (error) {
    console.error('Failed to clear session:', error);
  }

  // Show toast
  toast.warning('Your session has expired. Please login again.');

  // Redirect to login with return URL
  const returnUrl = router.url;
  router.navigate(['/auth/login'], {
    queryParams: { returnUrl: returnUrl !== '/auth/login' ? returnUrl : '/' },
  });
}
```

#### Solution 2: Make revoke() More Resilient

**File:** `src/app/core/services/auth.service.ts`

Use `finalize()` instead of `tap()` to ensure cleanup happens:

```typescript
revoke(): Observable<void> {
  const refreshToken = this.tokens.getRefreshToken();

  return this.http
    .post(`${environment.apiUrl}/Auth/revoke`, { refreshToken }, { responseType: 'text' })
    .pipe(
      finalize(async () => {
        // Always execute cleanup, even on error
        console.log('🧹 [AuthService] Cleaning up session...');

        // Disconnect SignalR
        try {
          await this.signalR.stop();
          console.log('✅ [AuthService] SignalR disconnected');
        } catch (error) {
          console.error('❌ [AuthService] Failed to disconnect SignalR:', error);
        }

        // Clear tokens regardless of backend response
        this.tokens.clear();
        console.log('✅ [AuthService] Tokens cleared');
      }),
      catchError((err) => {
        console.warn('⚠️ [AuthService] Revoke endpoint failed, but tokens cleared locally');
        return of(void 0); // Return success even if backend fails
      }),
      map(() => void 0)
    );
}
```

#### Solution 3: Add Logging to TokenService.clear()

**File:** `src/app/core/services/token.service.ts`

```typescript
clear(): void {
  if (!this.isBrowser) {
    console.warn('[TokenService] Cannot clear tokens (not in browser)');
    return;
  }

  try {
    console.log('🧹 [TokenService] Clearing tokens from localStorage...');
    localStorage.removeItem(this.accessKey);
    localStorage.removeItem(this.refreshKey);
    localStorage.removeItem(this.expiresKey);
    localStorage.removeItem(this.userKey);
    console.log('✅ [TokenService] All tokens removed');
  } catch (error) {
    console.error('❌ [TokenService] Failed to clear tokens:', error);
  }
}
```

#### Solution 4: Add Auth State Guard

Create new service to centralize logout logic:

**New File:** `src/app/core/services/auth-state.service.ts`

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

  /**
   * Force logout - clears all local state and redirects to login
   * Use this for 401 errors, expired tokens, manual logout
   */
  async forceLogout(reason: string = 'Session expired'): Promise<void> {
    console.log(`🚪 [AuthState] Force logout: ${reason}`);

    try {
      // Disconnect SignalR
      await this.signalR.stop();
      console.log('✅ SignalR disconnected');
    } catch (error) {
      console.error('❌ SignalR disconnect failed:', error);
    }

    // Clear tokens and session
    this.tokens.clear();
    this.session.clear();
    console.log('✅ Session cleared');

    // Redirect to login
    const currentUrl = this.router.url;
    const returnUrl = currentUrl !== '/auth/login' ? currentUrl : '/';

    await this.router.navigate(['/auth/login'], {
      queryParams: { returnUrl },
      replaceUrl: true, // Don't add to history
    });
  }
}
```

Then use in error interceptor:

```typescript
if (error.status === 401) {
  const authState = inject(AuthStateService);
  authState.forceLogout('Session expired or invalid token');
  toast.warning('Your session has expired. Please login again.');
}
```

---

## 🔴 Issue 2: Password Reset Flow Not Implemented

### Current Behavior (Broken):

**Symptoms:**

- Login page has "Forgot password?" link (line 61 in `login/component.html`)
- Link has `href="#"` - does nothing when clicked
- Backend endpoints exist but are **placeholders**:
  - `POST /api/Auth/forgot-password`
  - `POST /api/Auth/reset-password`
- No email verification system in backend
- No password reset UI components

**User Flow:**

1. User clicks "Forgot password?" link
2. ❌ **PROBLEM:** Nothing happens (href="#")
3. ❌ **PROBLEM:** No forgot password page/modal exists
4. ❌ **PROBLEM:** Backend endpoint doesn't send emails
5. ❌ **PROBLEM:** No reset password page exists

### Root Causes:

#### 1. **Forgot Password Link is Non-Functional**

**File:** `src/app/components/login/component.html` (line 61)

```html
<a href="#" class="forgot-link">Forgot password?</a>
```

**Problems:**

- Static `href="#"` instead of router link
- No click handler
- No navigation to forgot password page

#### 2. **Backend Endpoints Are Placeholders**

**File:** `src/app/core/services/auth.service.ts` (line 296-318)

```typescript
forgotPassword(email: string): Observable<{ success: boolean; message: string }> {
  return this.http.post<any>(`${environment.apiUrl}/Auth/forgot-password`, { email });
}

resetPassword(
  email: string,
  token: string,
  newPassword: string,
  confirmPassword: string
): Observable<{ success: boolean; message: string }> {
  return this.http.post<any>(`${environment.apiUrl}/Auth/reset-password`, {
    email,
    token,
    newPassword,
    confirmPassword,
  });
}
```

**Problems:**

- Methods exist in service but are never called
- Backend endpoints exist but don't send emails (placeholders)
- No email verification system in backend
- Token generation/validation not implemented

#### 3. **No UI Components for Password Reset**

**Missing Files:**

- `src/app/components/forgot-password/` - Request reset email page
- `src/app/components/reset-password/` - Enter new password page

**Required Features:**

- Forgot password form (email input)
- Success/error messages
- Reset password form (token, new password, confirm password)
- Token validation feedback
- Link expiry handling

#### 4. **No Routes Configured**

**File:** `src/app/features/auth/auth.routes.ts`
Missing routes:

```typescript
{ path: 'forgot-password', component: ForgotPasswordComponent }
{ path: 'reset-password', component: ResetPasswordComponent }
```

---

### Expected Behavior (Correct):

**Forgot Password Flow:**

1. ✅ User clicks "Forgot password?" on login page
2. ✅ Navigate to `/auth/forgot-password`
3. ✅ User enters email address
4. ✅ Frontend calls `POST /api/Auth/forgot-password`
5. ✅ Backend validates email exists
6. ✅ Backend generates secure reset token (JWT or UUID)
7. ✅ Backend sends email with reset link: `https://dealhub.com/auth/reset-password?token=ABC123&email=user@example.com`
8. ✅ Show success message: "Password reset link sent to your email"
9. ✅ Token expires after 1 hour

**Reset Password Flow:**

1. ✅ User clicks link in email
2. ✅ Navigate to `/auth/reset-password?token=ABC123&email=user@example.com`
3. ✅ Frontend validates token format
4. ✅ User enters new password (with strength indicator)
5. ✅ User confirms new password
6. ✅ Frontend calls `POST /api/Auth/reset-password` with token, email, passwords
7. ✅ Backend validates token is valid and not expired
8. ✅ Backend updates password in database
9. ✅ Backend invalidates reset token
10. ✅ Show success message: "Password reset successfully"
11. ✅ Redirect to login page

---

### Solutions Required:

#### Solution 1: Fix Forgot Password Link

**File:** `src/app/components/login/component.html`

Replace:

```html
<a href="#" class="forgot-link">Forgot password?</a>
```

With:

```html
<a routerLink="/auth/forgot-password" class="forgot-link">Forgot password?</a>
```

#### Solution 2: Create Forgot Password Component

**New Files:**

- `src/app/features/auth/forgot-password/forgot-password.component.ts`
- `src/app/features/auth/forgot-password/forgot-password.component.html`
- `src/app/features/auth/forgot-password/forgot-password.component.scss`

**Features:**

```typescript
@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './forgot-password.component.html',
})
export class ForgotPasswordComponent {
  private auth = inject(AuthService);
  private toast = inject(ToastService);

  emailForm = new FormGroup({
    email: new FormControl('', [Validators.required, Validators.email]),
  });

  isLoading = signal(false);
  emailSent = signal(false);

  onSubmit() {
    if (this.emailForm.invalid) return;

    this.isLoading.set(true);
    const email = this.emailForm.value.email!;

    this.auth.forgotPassword(email).subscribe({
      next: () => {
        this.emailSent.set(true);
        this.toast.success('Password reset link sent to your email');
      },
      error: (err) => {
        // Backend placeholder returns error
        this.toast.error('Email service not configured. Please contact administrator.');
        console.error('Forgot password error:', err);
      },
      complete: () => this.isLoading.set(false),
    });
  }
}
```

#### Solution 3: Create Reset Password Component

**New Files:**

- `src/app/features/auth/reset-password/reset-password.component.ts`
- `src/app/features/auth/reset-password/reset-password.component.html`
- `src/app/features/auth/reset-password/reset-password.component.scss`

**Features:**

```typescript
@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './reset-password.component.html',
})
export class ResetPasswordComponent implements OnInit {
  private auth = inject(AuthService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private toast = inject(ToastService);

  token = signal<string | null>(null);
  email = signal<string | null>(null);

  passwordForm = new FormGroup(
    {
      newPassword: new FormControl('', [
        Validators.required,
        Validators.minLength(8),
        // Add password strength validators
      ]),
      confirmPassword: new FormControl('', [Validators.required]),
    },
    { validators: passwordMatchValidator }
  );

  isLoading = signal(false);

  ngOnInit() {
    // Get token and email from query params
    this.token.set(this.route.snapshot.queryParams['token']);
    this.email.set(this.route.snapshot.queryParams['email']);

    if (!this.token() || !this.email()) {
      this.toast.error('Invalid reset link');
      this.router.navigate(['/auth/login']);
    }
  }

  onSubmit() {
    if (this.passwordForm.invalid) return;

    this.isLoading.set(true);
    const { newPassword, confirmPassword } = this.passwordForm.value;

    this.auth
      .resetPassword(this.email()!, this.token()!, newPassword!, confirmPassword!)
      .subscribe({
        next: () => {
          this.toast.success('Password reset successfully');
          this.router.navigate(['/auth/login']);
        },
        error: (err) => {
          if (err.status === 400) {
            this.toast.error('Invalid or expired reset token');
          } else {
            this.toast.error('Password reset service not available. Please contact support.');
          }
        },
        complete: () => this.isLoading.set(false),
      });
  }
}
```

#### Solution 4: Add Routes

**File:** `src/app/features/auth/auth.routes.ts`

Add:

```typescript
{
  path: 'forgot-password',
  loadComponent: () => import('./forgot-password/forgot-password.component')
    .then(m => m.ForgotPasswordComponent),
  title: 'Forgot Password - DealHub'
},
{
  path: 'reset-password',
  loadComponent: () => import('./reset-password/reset-password.component')
    .then(m => m.ResetPasswordComponent),
  title: 'Reset Password - DealHub'
}
```

#### Solution 5: Backend Implementation Required

**Note:** Backend team needs to implement email service

**Required Backend Changes:**

1. **Install Email Service** (e.g., SendGrid, Mailgun, AWS SES, SMTP)

2. **Forgot Password Endpoint:**

```csharp
// POST /api/Auth/forgot-password
[HttpPost("forgot-password")]
public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequest request)
{
    var user = await _userService.GetByEmailAsync(request.Email);
    if (user == null)
    {
        // Security: Don't reveal if email exists
        return Ok(new { success = true, message = "If email exists, reset link sent" });
    }

    // Generate secure token (JWT or GUID)
    var resetToken = GenerateSecureToken();

    // Store token in database with expiry (1 hour)
    await _tokenService.StoreResetTokenAsync(user.Id, resetToken, DateTime.UtcNow.AddHours(1));

    // Send email with reset link
    var resetLink = $"https://dealhub.com/auth/reset-password?token={resetToken}&email={user.Email}";
    await _emailService.SendPasswordResetEmailAsync(user.Email, resetLink);

    return Ok(new { success = true, message = "Password reset link sent to your email" });
}
```

3. **Reset Password Endpoint:**

```csharp
// POST /api/Auth/reset-password
[HttpPost("reset-password")]
public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequest request)
{
    // Validate token
    var tokenData = await _tokenService.ValidateResetTokenAsync(request.Token);
    if (tokenData == null || tokenData.ExpiresAt < DateTime.UtcNow)
    {
        return BadRequest(new { message = "Invalid or expired reset token" });
    }

    // Get user
    var user = await _userService.GetByIdAsync(tokenData.UserId);
    if (user == null || user.Email != request.Email)
    {
        return BadRequest(new { message = "Invalid reset request" });
    }

    // Update password
    await _userService.UpdatePasswordAsync(user.Id, request.NewPassword);

    // Invalidate token
    await _tokenService.InvalidateResetTokenAsync(request.Token);

    return Ok(new { success = true, message = "Password reset successfully" });
}
```

---

## 📝 Implementation Checklist

### Issue 1: Logout/Revoke

- [ ] Enhance error interceptor to auto-logout on 401
- [ ] Add `AuthStateService` for centralized logout logic
- [ ] Change `revoke()` to use `finalize()` instead of `tap()`
- [ ] Add error logging to `TokenService.clear()`
- [ ] Test automatic logout on token expiry
- [ ] Test manual logout button
- [ ] Test logout with network errors
- [ ] Verify SignalR disconnects properly
- [ ] Verify tokens cleared from localStorage
- [ ] Verify user redirected to login page with returnUrl

### Issue 2: Password Reset

- [ ] Fix "Forgot password?" link in login page
- [ ] Create `ForgotPasswordComponent` with email form
- [ ] Create `ResetPasswordComponent` with password form
- [ ] Add routes to `auth.routes.ts`
- [ ] Add password strength validator
- [ ] Add password match validator
- [ ] Add loading states and error handling
- [ ] Test forgot password flow (expect backend error)
- [ ] Test reset password flow (expect backend error)
- [ ] Add "Service unavailable" message for users
- [ ] **BACKEND:** Configure email service (SendGrid/SMTP)
- [ ] **BACKEND:** Implement token generation/storage
- [ ] **BACKEND:** Implement email sending logic
- [ ] **BACKEND:** Add token expiry (1 hour)
- [ ] **BACKEND:** Test email delivery
- [ ] End-to-end testing with real emails

---

## 🚨 Critical Impact

### Issue 1 Impact: HIGH

**Security Risk:** Users with expired tokens can continue using the app
**User Experience:** Confusing state - logged in but getting errors
**Data Risk:** Stale tokens may allow unauthorized access

### Issue 2 Impact: MEDIUM

**User Experience:** Users locked out cannot recover accounts
**Support Burden:** Manual password resets required
**Adoption Blocker:** Users hesitant to use app without password recovery

---

## 📊 Affected Files

### Files to Modify (Issue 1):

1. `src/app/core/interceptors/error.interceptor.ts` - Add auto-logout on 401
2. `src/app/core/services/auth.service.ts` - Fix revoke() method
3. `src/app/core/services/token.service.ts` - Add logging to clear()
4. `src/app/core/services/auth-state.service.ts` - **NEW** centralized logout
5. `src/app/layout/home-navbar.component.ts` - Use AuthStateService
6. `src/app/layout/admin-sidebar.component.ts` - Use AuthStateService
7. `src/app/components/my-offers/component.ts` - Use AuthStateService

### Files to Create (Issue 2):

1. `src/app/features/auth/forgot-password/forgot-password.component.ts`
2. `src/app/features/auth/forgot-password/forgot-password.component.html`
3. `src/app/features/auth/forgot-password/forgot-password.component.scss`
4. `src/app/features/auth/reset-password/reset-password.component.ts`
5. `src/app/features/auth/reset-password/reset-password.component.html`
6. `src/app/features/auth/reset-password/reset-password.component.scss`

### Files to Modify (Issue 2):

1. `src/app/components/login/component.html` - Fix forgot password link
2. `src/app/features/auth/auth.routes.ts` - Add new routes

---

## ✨ Success Criteria

### Issue 1 Success:

1. ✅ User with expired token automatically logged out
2. ✅ Tokens cleared from localStorage on 401
3. ✅ User redirected to login page with return URL
4. ✅ SignalR connection closed on logout
5. ✅ Manual logout button works reliably
6. ✅ Error handling for network failures during logout
7. ✅ Console logs confirm cleanup happened

### Issue 2 Success:

1. ✅ "Forgot password?" link navigates to forgot password page
2. ✅ Forgot password form validates email
3. ✅ Reset password form validates password strength
4. ✅ User sees clear message: "Email service not configured"
5. ✅ Forms have proper loading/error states
6. ✅ **BACKEND:** Emails sent successfully with reset links
7. ✅ **BACKEND:** Reset tokens expire after 1 hour
8. ✅ **BACKEND:** Used tokens cannot be reused

---

## 🔗 References

- **Auth Service:** `src/app/core/services/auth.service.ts`
- **Token Service:** `src/app/core/services/token.service.ts`
- **Error Interceptor:** `src/app/core/interceptors/error.interceptor.ts`
- **Session Store:** `src/app/core/state/session.store.ts`
- **Backend Spec:** `docs/BACKEND_ENDPOINTS_REQUIRED.md` (lines 387-445)
- **Integration Guide:** `docs/ANGULAR_BACKEND_INTEGRATION.md` (lines 34-38)

---

## 💬 Notes for Backend Team

**Email Service Requirements:**

- Use SendGrid, AWS SES, or SMTP server
- Store API keys in appsettings.json (not in code)
- Email template should be branded with DealHub logo
- Reset link format: `https://dealhub.com/auth/reset-password?token={TOKEN}&email={EMAIL}`
- Token should be secure (JWT or GUID), at least 32 characters
- Store tokens in database with user ID and expiry timestamp
- Implement token cleanup job to delete expired tokens daily

**Security Considerations:**

- Don't reveal whether email exists in database (return success anyway)
- Rate limit forgot-password endpoint (max 3 requests per hour per IP)
- Invalidate token after successful password reset
- Invalidate all user sessions after password reset
- Log all password reset attempts for audit trail
