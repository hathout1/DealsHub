# Create Offer API Integration - Complete Implementation Guide

## 📋 Overview

This document provides step-by-step instructions for integrating the **POST /api/Offer/create** endpoint in the Angular frontend, specifically for the Create Offer form at `http://localhost:4200/offeruser/create`.

---

## 🎯 Backend Endpoint Specification

### Endpoint Details

```http
POST /api/Offer/create
Authorization: Bearer {token}
Content-Type: multipart/form-data
```

### Required Form Fields

| Field              | Type    | Validation              | Description                                 |
| ------------------ | ------- | ----------------------- | ------------------------------------------- |
| `title`            | string  | Required, max 100 chars | Offer title                                 |
| `description`      | string  | Required, max 500 chars | Detailed description                        |
| `price`            | decimal | Required, ≥ 0           | Offer price                                 |
| `originalPrice`    | decimal | Optional, ≥ 0           | Original price (for discount calculation)   |
| `categoryId`       | int     | Required                | Category ID from `/api/Category/list`       |
| `governorateId`    | int     | Required                | Governorate ID from `/api/Governorate/list` |
| `cityId`           | int     | Required                | City ID from `/api/Governorate/{id}/cities` |
| `totalSpots`       | int     | Required, ≥ 2           | Maximum number of participants              |
| `expirationDays`   | int     | Required, ≥ 1           | Number of days offer remains active         |
| `image`            | file    | Required, max 5MB       | Main offer image (JPG, JPEG, PNG, WebP)     |
| `additionalImages` | file[]  | Optional, max 5 images  | Additional images (each max 5MB)            |

### Success Response (200 OK)

```json
{
  "success": true,
  "message": "Offer created successfully",
  "offerId": 124,
  "offer": {
    "id": 124,
    "title": "New Offer Title",
    "description": "...",
    "imageUrl": "https://storage.dealhub.com/offers/124/main.jpg",
    "price": 1000,
    "spotsLeft": 10,
    "totalSpots": 10,
    "daysLeft": 30,
    "expiresAt": "2025-12-29T00:00:00Z"
  }
}
```

### Error Response (400 Bad Request)

```json
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "title": ["Title is required", "Title must be less than 100 characters"],
    "image": ["Image is required"],
    "totalSpots": ["Total spots must be at least 2"]
  },
  "statusCode": 400
}
```

---

## 🔧 Frontend Implementation

### 1. TypeScript DTO (Already Implemented)

**File:** `src/app/core/models/offer.dto.ts`

```typescript
export interface CreateOfferDto {
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  categoryId: number;
  governorateId: number;
  cityId: number;
  totalSpots: number;
  expirationDays: number;
  image: File;
  additionalImages?: File[];
}

export interface CreateOfferResponse {
  success: boolean;
  message: string;
  offerId: number;
  offer: {
    id: number;
    title: string;
    description: string;
    imageUrl: string;
    price: number;
    spotsLeft: number;
    totalSpots: number;
    daysLeft: number;
    expiresAt: string;
  };
}
```

### 2. API Service Method (Already Implemented)

**File:** `src/app/features/offers/services/offers.api.ts`

```typescript
createOffer(dto: {
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  categoryId: number;
  governorateId: number;
  cityId: number;
  totalSpots: number;
  expirationDays: number;
  image: File;
  additionalImages?: File[];
}): Observable<CreateOfferResponse> {
  const formData = new FormData();

  // Append text fields as strings
  formData.append('title', dto.title);
  formData.append('description', dto.description);
  formData.append('price', dto.price.toString());

  if (dto.originalPrice) {
    formData.append('originalPrice', dto.originalPrice.toString());
  }

  formData.append('categoryId', dto.categoryId.toString());
  formData.append('governorateId', dto.governorateId.toString());
  formData.append('cityId', dto.cityId.toString());
  formData.append('totalSpots', dto.totalSpots.toString());
  formData.append('expirationDays', dto.expirationDays.toString());

  // Append main image (required)
  formData.append('image', dto.image, dto.image.name);

  // Append additional images (optional, max 5)
  if (dto.additionalImages && dto.additionalImages.length > 0) {
    dto.additionalImages.slice(0, 5).forEach((file) => {
      formData.append('additionalImages', file, file.name);
    });
  }

  // HTTP POST with Bearer token (auto-added by interceptor)
  return this.http.post<CreateOfferResponse>('/api/Offer/create', formData);
}
```

### 3. Component Implementation (Already Implemented)

**File:** `src/app/components/offeruser-create/component.ts`

Key features implemented:

- ✅ Reactive form with all required validators
- ✅ Dynamic category dropdown (fetched from backend)
- ✅ Cascading location dropdowns (governorate → cities)
- ✅ Main image upload with preview
- ✅ Multiple additional images (max 5)
- ✅ File validation (type, size)
- ✅ Real-time character counters
- ✅ Discount percentage calculation
- ✅ Loading states
- ✅ Error handling with user-friendly messages
- ✅ Success navigation

---

## 📝 Frontend Validation Rules

### Client-Side Validation

```typescript
form = this.fb.nonNullable.group({
  title: ['', [Validators.required, Validators.maxLength(100)]],
  description: ['', [Validators.required, Validators.maxLength(500)]],
  price: [null, [Validators.required, Validators.min(0)]],
  originalPrice: [null, [Validators.min(0)]],
  categoryId: [null, [Validators.required]],
  governorateId: [null, [Validators.required]],
  cityId: [null, [Validators.required]],
  totalSpots: [null, [Validators.required, Validators.min(2)]],
  expirationDays: [null, [Validators.required, Validators.min(1)]],
});
```

### Image Validation

```typescript
// File type validation
const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
if (!allowedTypes.includes(file.type)) {
  this.imageError = 'Only JPG, JPEG, PNG, and WebP images are allowed';
  return;
}

// File size validation (5MB max)
const maxSize = 5 * 1024 * 1024;
if (file.size > maxSize) {
  this.imageError = 'Image size must be less than 5MB';
  return;
}

// Main image required
if (!this.selectedImage) {
  this.imageError = 'Please select a main image for your offer';
  return;
}

// Max 5 additional images
if (this.additionalImages.length + files.length > 5) {
  this.imageError = 'Maximum 5 additional images allowed';
  return;
}
```

---

## 🔄 Request Flow

### Step-by-Step Execution

1. **User Fills Form**

   - Enter title, description
   - Upload main image + optional additional images
   - Select category from dropdown
   - Select governorate → cities populate → select city
   - Enter price, optional original price
   - Set total spots (min 2)
   - Set expiration days (min 1)

2. **Form Validation**

   - Client-side: Angular validators check all fields
   - Image validation: Type, size, required main image
   - Disable submit button if form invalid

3. **Submit Request**

   ```typescript
   this.api
     .createOffer({
       title: formValue.title,
       description: formValue.description,
       price: formValue.price,
       originalPrice: formValue.originalPrice ?? undefined,
       categoryId: formValue.categoryId,
       governorateId: formValue.governorateId,
       cityId: formValue.cityId,
       totalSpots: formValue.totalSpots,
       expirationDays: formValue.expirationDays,
       image: this.selectedImage,
       additionalImages: this.additionalImages,
     })
     .subscribe({
       next: (response) => {
         /* Handle success */
       },
       error: (error) => {
         /* Handle error */
       },
     });
   ```

4. **Handle Response**
   - **Success:** Show success message → Navigate to offer details or list
   - **Error:** Display backend validation errors to user

---

## 🎨 UI Features

### Loading States

```typescript
// Button shows spinner during API call
<button [disabled]="form.invalid || !selectedImage || loading">
  <span *ngIf="!loading">Create Offer</span>
  <span *ngIf="loading">
    <svg class="spinner">...</svg>
    Creating...
  </span>
</button>
```

### Success Feedback

```html
<div *ngIf="successMessage" class="alert alert-success">
  <svg class="alert-icon">...</svg>
  <span>{{ successMessage }}</span>
</div>
```

### Error Feedback

```html
<!-- Form-level error -->
<div *ngIf="formError" class="alert alert-error">
  <svg class="alert-icon">...</svg>
  <span>{{ formError }}</span>
</div>

<!-- Field-level errors -->
<span *ngIf="form.get('title')?.invalid && form.get('title')?.touched">
  Title is required (max 100 characters)
</span>
```

### Real-Time Feedback

- **Character Counters:** Title (100), Description (500)
- **Discount Preview:** Shows calculated discount % when originalPrice > price
- **Image Previews:** Thumbnails of uploaded images
- **Cascading Dropdowns:** Cities load when governorate selected

---

## 🐛 Error Handling

### Backend Validation Errors

```typescript
error: (error) => {
  // Parse backend error response
  if (error.error?.errors) {
    const errorMessages = Object.values(error.error.errors).flat();
    this.formError = errorMessages.join(', ');
  } else if (error.error?.message) {
    this.formError = error.error.message;
  } else {
    this.formError = 'Failed to create offer. Please try again.';
  }
};
```

### Common Error Scenarios

| Error Code | Scenario           | Frontend Handling              |
| ---------- | ------------------ | ------------------------------ |
| 400        | Validation failure | Display field-specific errors  |
| 401        | Unauthorized       | Redirect to login              |
| 413        | Payload too large  | Show "Image too large" message |
| 500        | Server error       | Show generic error message     |

---

## 🧪 Testing Checklist

### Manual Testing

- [ ] Submit with all required fields → Success
- [ ] Submit without main image → Error shown
- [ ] Submit with image > 5MB → Error shown
- [ ] Submit with invalid file type → Error shown
- [ ] Upload 5 additional images → Accepted
- [ ] Upload 6 additional images → Error shown
- [ ] Select governorate → Cities populate
- [ ] Enter title > 100 chars → Error shown
- [ ] Enter description > 500 chars → Error shown
- [ ] Set totalSpots < 2 → Error shown
- [ ] Set expirationDays < 1 → Error shown
- [ ] Enter originalPrice > price → Discount % shown
- [ ] Backend returns 400 error → Error message displayed
- [ ] Success response → Navigate to offer details

---

## 📊 Example Request

### FormData Structure

```
Content-Type: multipart/form-data; boundary=----WebKitFormBoundary...
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

------WebKitFormBoundary...
Content-Disposition: form-data; name="title"

iPhone 15 Pro - Group Buy Deal
------WebKitFormBoundary...
Content-Disposition: form-data; name="description"

Get the new iPhone 15 Pro at a discounted price through our group buying program. Limited spots available!
------WebKitFormBoundary...
Content-Disposition: form-data; name="price"

999.00
------WebKitFormBoundary...
Content-Disposition: form-data; name="originalPrice"

1199.00
------WebKitFormBoundary...
Content-Disposition: form-data; name="categoryId"

1
------WebKitFormBoundary...
Content-Disposition: form-data; name="governorateId"

1
------WebKitFormBoundary...
Content-Disposition: form-data; name="cityId"

5
------WebKitFormBoundary...
Content-Disposition: form-data; name="totalSpots"

10
------WebKitFormBoundary...
Content-Disposition: form-data; name="expirationDays"

30
------WebKitFormBoundary...
Content-Disposition: form-data; name="image"; filename="iphone15pro.jpg"
Content-Type: image/jpeg

<binary image data>
------WebKitFormBoundary...
Content-Disposition: form-data; name="additionalImages"; filename="iphone15pro-back.jpg"
Content-Type: image/jpeg

<binary image data>
------WebKitFormBoundary...--
```

---

## 🚀 Deployment Notes

### Environment Configuration

Ensure API base URL is configured in `environment.ts`:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:5000', // Backend API URL
};
```

### HTTP Interceptor

The `AuthInterceptor` automatically adds the Bearer token:

```typescript
intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
  const token = this.tokenService.getToken();
  if (token) {
    req = req.clone({
      setHeaders: { Authorization: `Bearer ${token}` }
    });
  }
  return next.handle(req);
}
```

---

## ✅ Implementation Status

| Component           | Status      | Notes                                   |
| ------------------- | ----------- | --------------------------------------- |
| DTO Interfaces      | ✅ Complete | `CreateOfferDto`, `CreateOfferResponse` |
| API Service         | ✅ Complete | `createOffer()` method with FormData    |
| Component Logic     | ✅ Complete | Form, validation, file handling         |
| HTML Template       | ✅ Complete | Full form with all fields               |
| SCSS Styling        | ✅ Complete | Responsive, modern design               |
| Category Service    | ✅ Complete | Fetches from backend                    |
| Governorate Service | ✅ Complete | Fetches governorates and cities         |
| Error Handling      | ✅ Complete | User-friendly error messages            |
| Loading States      | ✅ Complete | Spinner, disabled states                |
| Success Navigation  | ✅ Complete | Redirect after creation                 |

---

## 📞 Support

For backend API issues, contact the .NET backend team.  
For frontend implementation questions, refer to this document or the codebase comments.

---

**Last Updated:** December 1, 2025  
**Status:** ✅ Production Ready
