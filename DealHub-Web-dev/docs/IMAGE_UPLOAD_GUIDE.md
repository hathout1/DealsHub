# Image Upload Best Practices - Angular + ASP.NET Core

## Current Issue Summary

### Problem

When creating offers with images, the images are returning as empty strings in the API response despite the frontend correctly sending the files.

### Root Cause Analysis

1. **Frontend sends**: `FormData` with field name `'Images'` (PascalCase)
2. **Backend expects**: Likely `IFormFile` or `IFormCollection` parameter with specific naming
3. **Mismatch**: Field name or binding configuration causing images not to be processed

### Evidence

```typescript
// Frontend - offers.service.ts
images.forEach((image, index) => {
  formData.append('Images', image, image.name); // ✅ PascalCase used
});

// Response shows empty strings
{
  "images": ["", "", ""]  // ❌ Not processed by backend
}
```

---

## Angular Best Practices for Image Uploads

### 1. **FormData Construction**

#### ✅ **Correct Approach**

```typescript
buildFormData(data: any, files: File[]): FormData {
  const formData = new FormData();

  // 1. Append simple fields
  formData.append('Title', data.title);
  formData.append('Description', data.description);
  formData.append('Price', data.price.toString());

  // 2. Append files with consistent naming
  files.forEach((file) => {
    formData.append('Images', file, file.name); // Use same key for multiple files
  });

  return formData;
}
```

#### ❌ **Common Mistakes**

```typescript
// DON'T: Use indexed keys for multiple files
files.forEach((file, index) => {
  formData.append(`Images[${index}]`, file); // Backend may not bind correctly
});

// DON'T: Use lowercase when backend expects PascalCase
formData.append('images', file); // Won't match ASP.NET Core [FromForm] parameters

// DON'T: Append without filename
formData.append('Images', file); // Missing third parameter
```

---

### 2. **Field Naming Conventions**

#### ASP.NET Core Binding Rules

- **PascalCase**: Match C# property names exactly (`Title`, `Description`, `Images`)
- **Case-sensitive**: `images` ≠ `Images` in ASP.NET Core model binding
- **Multiple files**: Use same key name repeatedly for `List<IFormFile>`

#### Example Backend Model

```csharp
public class CreateOfferRequest
{
    public string Title { get; set; }
    public string Description { get; set; }
    public List<IFormFile> Images { get; set; }  // Match this: 'Images'
}
```

#### Matching Frontend

```typescript
formData.append('Title', title); // ✅ Matches Title property
formData.append('Description', description); // ✅ Matches Description property
formData.append('Images', file1); // ✅ Matches Images property
formData.append('Images', file2); // ✅ Same key for collection
```

---

### 3. **HTTP Request Configuration**

#### ✅ **Correct Setup**

```typescript
uploadWithImages(formData: FormData): Observable<any> {
  return this.http.post(`${this.apiUrl}/offers`, formData, {
    // DON'T set Content-Type - browser sets it automatically with boundary
    // headers: { 'Content-Type': 'multipart/form-data' } ❌
  });
}
```

#### Why No Content-Type Header?

```
// Browser automatically generates:
Content-Type: multipart/form-data; boundary=----WebKitFormBoundary7MA4YWxkTrZu0gW

// If you set manually, boundary is missing:
Content-Type: multipart/form-data  ❌
```

---

### 4. **File Validation**

#### Frontend Validation

```typescript
validateImages(files: File[]): string | null {
  const MAX_SIZE = 5 * 1024 * 1024; // 5MB
  const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
  const MAX_FILES = 10;

  if (files.length > MAX_FILES) {
    return `Maximum ${MAX_FILES} images allowed`;
  }

  for (const file of files) {
    if (!ALLOWED_TYPES.includes(file.type)) {
      return `Invalid file type: ${file.name}. Allowed: JPG, PNG, WebP, GIF`;
    }

    if (file.size > MAX_SIZE) {
      return `File too large: ${file.name}. Maximum 5MB per image`;
    }
  }

  return null; // Valid
}
```

#### Usage in Component

```typescript
onFileSelect(event: Event): void {
  const files = Array.from((event.target as HTMLInputElement).files || []);

  const error = this.validateImages(files);
  if (error) {
    this.toast.error(error);
    return;
  }

  this.selectedImages = files;
}
```

---

### 5. **Image Preview**

#### Safe Preview Generation

```typescript
generatePreviews(files: File[]): void {
  this.imagePreviews = [];

  files.forEach(file => {
    const reader = new FileReader();

    reader.onload = (e) => {
      this.imagePreviews.push({
        url: e.target?.result as string,
        name: file.name,
        size: file.size
      });
    };

    reader.onerror = () => {
      this.toast.error(`Failed to preview ${file.name}`);
    };

    reader.readAsDataURL(file);
  });
}

// Cleanup on destroy
ngOnDestroy(): void {
  // Revoke object URLs to prevent memory leaks
  this.imagePreviews.forEach(preview => {
    if (preview.url.startsWith('blob:')) {
      URL.revokeObjectURL(preview.url);
    }
  });
}
```

---

### 6. **Progress Tracking**

#### Upload with Progress

```typescript
uploadWithProgress(formData: FormData): Observable<HttpEvent<any>> {
  return this.http.post(`${this.apiUrl}/offers`, formData, {
    reportProgress: true,
    observe: 'events'
  });
}

// Component usage
createOffer(): void {
  const formData = this.buildFormData();

  this.offersService.uploadWithProgress(formData).subscribe({
    next: (event) => {
      if (event.type === HttpEventType.UploadProgress) {
        const progress = Math.round((100 * event.loaded) / event.total!);
        this.uploadProgress.set(progress);
      } else if (event.type === HttpEventType.Response) {
        this.toast.success('Offer created successfully');
        this.router.navigate(['/offers', event.body.id]);
      }
    },
    error: (err) => {
      this.toast.error('Upload failed');
      this.uploadProgress.set(0);
    }
  });
}
```

---

### 7. **Error Handling**

#### Comprehensive Error Handler

```typescript
handleUploadError(error: HttpErrorResponse): string {
  console.error('Upload error:', error);

  // Network error
  if (error.status === 0) {
    return 'Network error. Check your connection and ensure backend is running.';
  }

  // Validation errors
  if (error.status === 400 && error.error?.errors) {
    const errors = Object.entries(error.error.errors)
      .map(([field, messages]) => `${field}: ${messages}`)
      .join(', ');
    return `Validation failed: ${errors}`;
  }

  // File size error
  if (error.status === 413) {
    return 'Files too large. Maximum 5MB per image.';
  }

  // Unsupported media type
  if (error.status === 415) {
    return 'Invalid file type. Only JPG, PNG, WebP, and GIF allowed.';
  }

  // Server error
  if (error.status >= 500) {
    return 'Server error. Please try again later.';
  }

  return error.error?.message || 'Upload failed. Please try again.';
}
```

---

## Debugging Checklist

### Frontend Verification

- [ ] FormData field names match backend exactly (case-sensitive)
- [ ] Files appended with filename: `formData.append('Images', file, file.name)`
- [ ] No Content-Type header set manually
- [ ] File validation passed before upload
- [ ] Network tab shows files in request payload

### Backend Verification

- [ ] Controller accepts `[FromForm]` attribute
- [ ] Parameter name matches FormData key
- [ ] File size limits configured in `appsettings.json`
- [ ] Multipart form parsing enabled
- [ ] CORS allows file uploads

### Network Inspection

```javascript
// Log FormData contents for debugging
for (let [key, value] of formData.entries()) {
  console.log(key, value);
}
// Expected output:
// Title: "Sample Offer"
// Description: "..."
// Images: File { name: "photo1.jpg", size: 123456 }
// Images: File { name: "photo2.jpg", size: 234567 }
```

---

## Common Backend Issues

### Issue 1: Images Not Binding

**Symptoms**: Images array is null or empty in controller

**Solution**: Check parameter attribute

```csharp
// ❌ Wrong
public IActionResult Create(CreateOfferRequest request)

// ✅ Correct
public IActionResult Create([FromForm] CreateOfferRequest request)
```

### Issue 2: File Size Limit

**Symptoms**: 413 Request Entity Too Large

**Solution**: Configure limits

```csharp
// Program.cs or Startup.cs
builder.Services.Configure<FormOptions>(options =>
{
    options.MultipartBodyLengthLimit = 50 * 1024 * 1024; // 50MB
});
```

### Issue 3: Field Name Mismatch

**Symptoms**: Other fields work but images don't

**Solution**: Match exactly

```typescript
// Frontend
formData.append('Images', file);  // Must match backend property name exactly

// Backend
public List<IFormFile> Images { get; set; }  // PascalCase 'Images'
```

---

## Testing Strategy

### Unit Test Example

```typescript
describe('OffersService - Image Upload', () => {
  it('should build FormData with correct field names', () => {
    const files = [
      new File([''], 'test1.jpg', { type: 'image/jpeg' }),
      new File([''], 'test2.jpg', { type: 'image/jpeg' }),
    ];

    const formData = service.buildOfferFormData(
      {
        title: 'Test',
        description: 'Test desc',
      },
      files
    );

    const images = formData.getAll('Images');
    expect(images.length).toBe(2);
    expect(images[0]).toBeInstanceOf(File);
  });
});
```

### Integration Test

```typescript
it('should successfully upload offer with images', fakeAsync(() => {
  const mockResponse = { id: 1, images: ['url1', 'url2'] };

  service.createOffer(formData).subscribe((response) => {
    expect(response.images.length).toBe(2);
    expect(response.images[0]).not.toBe(''); // Should have actual URLs
  });

  const req = httpMock.expectOne(`${apiUrl}/offers`);
  expect(req.request.method).toBe('POST');
  expect(req.request.body).toBeInstanceOf(FormData);

  req.flush(mockResponse);
  tick();
}));
```

---

## Quick Fix for Current Issue

### Step 1: Verify Backend Endpoint

Contact backend team to confirm:

1. What field name does the controller expect? (`Images`, `images`, `files`?)
2. Is `[FromForm]` attribute present?
3. What's the parameter type? (`List<IFormFile>`, `IFormFile[]`, `IFormFileCollection`?)

### Step 2: Add Debug Logging

```typescript
buildOfferFormData(data: CreateOfferData, images: File[]): FormData {
  const formData = new FormData();

  // Append fields...

  console.log('📦 FormData being sent:');
  for (let [key, value] of formData.entries()) {
    if (value instanceof File) {
      console.log(`  ${key}: File(${value.name}, ${value.size} bytes, ${value.type})`);
    } else {
      console.log(`  ${key}: ${value}`);
    }
  }

  return formData;
}
```

### Step 3: Check Network Tab

1. Open DevTools → Network
2. Find the POST request to `/api/offers`
3. Check "Request Headers" → Should show `Content-Type: multipart/form-data; boundary=...`
4. Check "Request Payload" → Should show files listed

### Step 4: Try Alternative Field Name

If backend uses different convention:

```typescript
// Try lowercase
formData.append('images', file, file.name);

// Or try singular with index
files.forEach((file, index) => {
  formData.append(`image${index}`, file, file.name);
});
```

---

## Recommended Solution

Based on ASP.NET Core conventions, use this proven approach:

```typescript
// offers.service.ts
buildOfferFormData(data: CreateOfferData, images: File[]): FormData {
  const formData = new FormData();

  // Text fields (PascalCase to match C# properties)
  formData.append('Title', data.title);
  formData.append('Description', data.description);
  formData.append('Price', data.price.toString());
  formData.append('CategoryId', data.categoryId.toString());
  formData.append('Discount', (data.discount || 0).toString());
  formData.append('IsActive', data.isActive.toString());

  // Multiple images with same key
  images.forEach((image) => {
    formData.append('Images', image, image.name);
  });

  return formData;
}
```

This matches the standard ASP.NET Core model binding for `List<IFormFile> Images`.
