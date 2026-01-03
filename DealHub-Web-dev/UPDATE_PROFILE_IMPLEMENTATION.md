# Update Profile Component - Implementation Summary

## Overview

Complete implementation of the user profile editing component with reactive forms, image upload, and location selection.

## Files Created

### 1. `src/app/components/update-profile/component.ts`

**TypeScript Component**

- Standalone component with signals for reactive state management
- Reactive form with validators (email, phone pattern, required fields)
- Image upload with preview and validation (max 5MB, image types only)
- Cascading dropdowns (governorate → cities)
- Full CRUD integration with AuthService
- Error handling with timeout detection
- Change detection using ChangeDetectorRef

**Key Features:**

- `loadProfile()` - Fetches user profile via `authService.getProfile()`
- `loadGovernorates()` - Mock governorate data (TODO: replace with API)
- `loadCities(governorateId)` - Mock city data filtered by governorate (TODO: replace with API)
- `onImageSelected()` - Validates and previews selected image
- `uploadImage()` - Uploads profile photo via FormData
- `submit()` - Updates profile with validation and error handling

### 2. `src/app/components/update-profile/component.html`

**Template with Angular Control Flow**

- Profile photo section with upload/remove functionality
- Two-column responsive form layout (name fields, location dropdowns)
- Email, phone, governorate, city input fields
- Read-only stats section (hubs count, offers count, joined date)
- Error/success messages with animations
- Loading states with spinners
- Accessibility: labels, required indicators, disabled states

### 3. `src/app/components/update-profile/component.scss`

**Styling with SCSS**

- Gradient background matching login page design
- Card-based layout with glassmorphism header
- Responsive design (mobile-first grid system)
- Smooth animations (fadeInUp, fadeIn, shake, spin)
- Consistent color scheme (purple gradient #667eea → #764ba2)
- Form validation styling (error states, focus states)
- Button hover effects and disabled states

## Backend Integration

### Updated `src/app/core/models/auth.dto.ts`

Added new interfaces:

```typescript
export interface UserProfileDto {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  phoneNumber: string;
  governorateId: number;
  governorateName: string;
  cityId: number;
  cityName: string;
  profilePhotoUrl: string | null;
  hubsCount: number;
  offersCount: number;
  createdAt: string;
}

export interface UpdateProfileDto {
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  governorateId: number;
  cityId: number;
}
```

### Updated `src/app/core/services/auth.service.ts`

Added new methods:

1. **`getProfile(): Observable<UserProfileDto>`**

   - GET /api/User/profile
   - Fetches full user profile with extended information

2. **`updateProfile(payload: UpdateProfileDto): Observable<UserProfileDto>`**

   - PUT /api/User/profile
   - Updates user profile and returns updated data

3. **`uploadProfilePhoto(formData: FormData): Observable<{ photoUrl: string }>`**
   - POST /api/User/profile-photo
   - Uploads profile image with 30s timeout

All methods include:

- 10-30 second timeouts
- Error handling for offline backend
- Type-safe interfaces

## Usage

### Add to Routes

Add the component to your routing configuration:

```typescript
{
  path: 'profile/edit',
  component: UpdateProfileComponent,
  canActivate: [AuthGuard] // Protect with auth guard
}
```

### Navigate to Component

```typescript
this.router.navigate(['/profile/edit']);
```

### Example Link

```html
<a routerLink="/profile/edit">Edit Profile</a>
```

## TODO: Backend API Endpoints Needed

The component expects these endpoints to be implemented:

1. **GET /api/User/profile**

   - Returns: `UserProfileDto`
   - Description: Get current user's full profile

2. **PUT /api/User/profile**

   - Body: `UpdateProfileDto`
   - Returns: `UserProfileDto`
   - Description: Update user profile fields

3. **POST /api/User/profile-photo**

   - Body: FormData with 'file' field
   - Returns: `{ photoUrl: string }`
   - Description: Upload profile photo, return public URL

4. **GET /api/Governorates** (Currently using mock data)

   - Returns: `Governorate[]`
   - Description: List all governorates

5. **GET /api/Cities?governorateId={id}** (Currently using mock data)
   - Returns: `City[]`
   - Description: List cities filtered by governorate

## Mock Data Notes

Currently using hardcoded data for:

- Governorates: Cairo, Alexandria, Giza, Dakahlia, Red Sea
- Cities: Mapped to governorate IDs with mock names

Replace `loadGovernorates()` and `loadCities()` with actual API calls when backend endpoints are ready.

## Features Implemented

✅ Reactive form with validation
✅ Image upload with preview
✅ File size and type validation (max 5MB, images only)
✅ Cascading dropdown (governorate → cities)
✅ Loading states and spinners
✅ Error and success messages
✅ Responsive design (mobile-friendly)
✅ Accessibility (labels, required indicators)
✅ Profile statistics display (read-only)
✅ Full API integration (awaiting backend endpoints)
✅ Timeout detection for offline backend
✅ Change detection with signals

## Testing

To test the component:

1. Ensure backend is running on https://localhost:7068
2. Navigate to `/profile/edit` (add route first)
3. Form should load with current user data
4. Try uploading an image (preview should appear)
5. Change form fields and submit
6. Verify error handling by:
   - Stopping backend (should show timeout error)
   - Submitting invalid data (should show validation errors)
   - Uploading large file (should show size error)

## Design Consistency

The component matches the existing design language:

- Same purple gradient background as login page
- Consistent form styling and animations
- Matching button styles and hover effects
- Same error/success message styling
- Mobile-responsive breakpoints at 640px
