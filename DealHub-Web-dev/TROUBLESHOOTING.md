# DealHub Authentication Troubleshooting Guide

## Issues Fixed

### 1. ✅ Token Key Mismatch

**Problem:** Home navbar was checking for `'token'` but TokenService stores it as `'dh_access_token'`
**Fixed:** Updated token check to use correct key

### 2. ✅ Login Error Handling

**Problem:** Login component didn't distinguish between different error types
**Fixed:** Added specific handling for:

- 401 Unauthorized (wrong credentials)
- Network errors/timeout (backend offline)
- Other errors

### 3. ✅ Loading State

**Problem:** Loading spinner didn't stop on error
**Fixed:** Loading state is now properly reset in error handler

## Current Status

The console shows:

```
POST http://localhost:4200/api/Auth/login 401 (Unauthorized)
```

This means:

1. ✅ Frontend is running correctly
2. ✅ Proxy is configured correctly (request goes to `/api/Auth/login`)
3. ❌ Backend returned 401 - **Invalid credentials or backend issue**

## What 401 Means

A **401 Unauthorized** response means the backend received the request but rejected the credentials. This could be:

1. **Wrong email/password** - Most common cause
2. **Backend validation issue** - Backend expects different format
3. **Database not seeded** - User doesn't exist in database
4. **Backend authentication logic bug**

## Testing Steps

### Step 1: Verify Backend is Running

```bash
# Check if backend is running on https://localhost:7068
curl https://localhost:7068/api/Auth/login -k
# Should return 405 Method Not Allowed (GET instead of POST) - means backend is alive
```

### Step 2: Test Backend Directly (Bypass Frontend)

```bash
# Test with curl (replace with actual credentials)
curl -X POST https://localhost:7068/api/Auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"nada@gmail.com","password":"YourPassword"}' \
  -k

# Expected success response:
# {
#   "accessToken": "...",
#   "refreshToken": "...",
#   "expiresAt": 1234567890,
#   "user": { "id": 9, "email": "nada@gmail.com", ... }
# }
```

### Step 3: Check Backend Logs

Look at your .NET backend console output for:

- Login attempt logs
- Validation errors
- Database connection issues
- Password hash comparison failures

### Step 4: Verify User Exists in Database

```sql
-- Connect to your database
SELECT * FROM Users WHERE Email = 'nada@gmail.com';
-- Check if:
-- 1. User exists
-- 2. Email is exact match (case-sensitive?)
-- 3. PasswordHash is populated
```

## Common Backend Issues

### Issue 1: Password Hash Mismatch

**Symptom:** 401 error with correct credentials
**Cause:** Backend hashing algorithm doesn't match registration
**Fix:** Check backend `PasswordHasher` configuration

### Issue 2: Case-Sensitive Email

**Symptom:** Works with some emails, not others
**Cause:** Database email comparison is case-sensitive
**Fix:** Backend should normalize emails to lowercase

### Issue 3: Missing User Roles

**Symptom:** Login succeeds but no roles returned
**Cause:** User-Role relationship not loaded
**Fix:** Check backend EF Core `.Include(u => u.Roles)`

## Frontend Request Details

The frontend sends:

```json
POST /api/Auth/login
Content-Type: application/json

{
  "email": "nada@gmail.com",
  "password": "user_entered_password"
}
```

Expected backend response (200 OK):

```json
{
  "accessToken": "eyJhbGci...",
  "refreshToken": "def502...",
  "expiresAt": 1733097600,
  "user": {
    "id": 9,
    "email": "nada@gmail.com",
    "fullName": "nada qandel",
    "firstName": "nada",
    "lastName": "qandel"
  }
}
```

## Next Debugging Steps

1. **Enable backend debug logging:**

   ```csharp
   // In your AuthController Login method
   _logger.LogInformation($"Login attempt for: {request.Email}");
   _logger.LogInformation($"User found: {user != null}");
   _logger.LogInformation($"Password verified: {passwordValid}");
   ```

2. **Check backend validation:**

   - Does backend validate email format?
   - Does backend trim whitespace?
   - Does backend check for locked accounts?

3. **Test with known working credentials:**
   - Create a fresh user via registration
   - Immediately try to login with same credentials
   - If registration works but login fails → backend password hashing issue

## Google Sign-In Issue

The "Signing in..." message appears because:

1. Google OAuth redirects to `/auth/callback?token=...`
2. AuthCallbackComponent extracts token
3. Calls `authService.handleGoogleCallback(token)`
4. Should save token and redirect to `/home`

**Check:**

- Does `handleGoogleCallback` method exist in AuthService?
- Does backend `/api/Auth/google-callback` endpoint exist?
- Check browser Network tab for the callback request

## Quick Fixes

### Fix 1: Use Mock Authentication (Temporary)

```typescript
// In src/app/components/login/component.ts
const USE_MOCK = true; // Change to true
```

This bypasses backend completely for testing frontend flow.

### Fix 2: Add More Error Details

```typescript
// In login component error handler
error: (err) => {
  console.log('Full error object:', err);
  console.log('Error status:', err.status);
  console.log('Error message:', err.error);
  this.loading = false;
  // ... rest of error handling
};
```

### Fix 3: Test Backend Health

Add a health check endpoint in backend:

```csharp
[HttpGet("health")]
public IActionResult Health() => Ok(new { status = "healthy" });
```

Then test: `http://localhost:4200/api/Auth/health`

## Files Modified

1. ✅ `src/app/layout/home-navbar.component.ts` - Fixed token key check
2. ✅ `src/app/components/login/component.ts` - Enhanced error handling

## Summary

The authentication flow is working correctly on the frontend. The 401 error indicates a **backend issue** with credentials validation. Check:

1. Backend logs for specific error message
2. Database to verify user exists
3. Backend password verification logic
4. Backend CORS/proxy configuration

The frontend will now show proper error messages for different scenarios.
