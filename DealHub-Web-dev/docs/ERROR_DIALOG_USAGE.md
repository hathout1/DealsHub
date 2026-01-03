# Beautiful Error Dialog Usage Guide

## Overview

The application now features a beautiful, modern error dialog system that matches the design standards shown in the reference UI. All confirmation and error dialogs now feature:

- **Centered icon** with colored background (red for errors, amber for warnings, blue for info)
- **Clean typography** with bold title and descriptive message
- **Smooth animations** (scale-up effect on open)
- **Modern button styling** with hover and active states
- **Full-width buttons** for better mobile UX
- **Backdrop blur** for visual hierarchy

## Components

### ConfirmDialogService

**Location:** `src/app/shared/services/confirm-dialog.service.ts`

The main service for showing all types of dialogs.

### ConfirmDialogComponent

**Location:** `src/app/shared/components/confirm-dialog/confirm-dialog.component.ts`

The visual component that renders the beautiful dialog UI.

## Usage Examples

### 1. Show Error Dialog

```typescript
import { inject } from '@angular/core';
import { ConfirmDialogService } from '@shared/services/confirm-dialog.service';

export class MyComponent {
  private dialog = inject(ConfirmDialogService);

  async showErrorMessage() {
    await this.dialog.showError(
      'Cannot Delete Item',
      'This item is currently in use and cannot be deleted. Please remove all dependencies first.'
    );
  }
}
```

### 2. Show Warning Dialog

```typescript
async showWarning() {
  await this.dialog.showWarning(
    'Unsaved Changes',
    'You have unsaved changes. Are you sure you want to leave this page?'
  );
}
```

### 3. Show Info Dialog

```typescript
async showInfo() {
  await this.dialog.showInfo(
    'Feature Coming Soon',
    'This feature is currently under development and will be available in the next release.'
  );
}
```

### 4. Confirm Delete Action

```typescript
async deleteItem(item: any) {
  const result = await this.dialog.confirmDelete(item.name, 'offer');

  if (result.confirmed) {
    // User confirmed - proceed with deletion
    this.performDelete(item.id);
  }
}
```

### 5. Custom Confirmation Dialog

```typescript
async customConfirm() {
  const result = await this.dialog.confirm({
    title: 'Publish Offer',
    message: 'Are you sure you want to publish this offer? It will be visible to all users.',
    confirmText: 'Publish',
    cancelText: 'Keep as Draft',
    confirmButtonClass: 'primary'
  });

  if (result.confirmed) {
    this.publishOffer();
  }
}
```

### 6. Dialog with Reason Input

```typescript
async suspendUser(userName: string) {
  const result = await this.dialog.confirmSuspend(userName);

  if (result.confirmed && result.reason) {
    // User provided reason in result.reason
    this.performSuspension(userName, result.reason);
  }
}
```

### 7. Reject Offer with Mandatory Reason

```typescript
async rejectOffer(offerTitle: string) {
  const result = await this.dialog.confirmReject(offerTitle);

  if (result.confirmed && result.reason) {
    // User must provide a reason (required field)
    this.performRejection(offerTitle, result.reason);
  }
}
```

## Dialog Types

### Error Dialog (Red)

```typescript
this.dialog.showError('Error Title', 'Error message...');
// or
this.dialog.confirmDelete('item name', 'item type');
```

**Features:**

- Red circular icon background
- Red confirm button
- Used for destructive actions

### Warning Dialog (Amber)

```typescript
this.dialog.showWarning('Warning Title', 'Warning message...');
// or
this.dialog.confirmSuspend('username');
```

**Features:**

- Amber circular icon background
- Amber confirm button
- Used for cautionary actions

### Info/Primary Dialog (Blue)

```typescript
this.dialog.showInfo('Info Title', 'Info message...');
// or
this.dialog.confirm({
  title: 'Title',
  message: 'Message',
  confirmButtonClass: 'primary',
});
```

**Features:**

- Blue circular icon background
- Blue confirm button
- Used for informational or positive actions

## Configuration Options

### ConfirmDialogConfig Interface

```typescript
interface ConfirmDialogConfig {
  title: string; // Dialog title (bold, larger text)
  message: string; // Dialog message (smaller, gray text)
  confirmText?: string; // Confirm button text (default: 'Confirm')
  cancelText?: string; // Cancel button text (default: 'Cancel')
  confirmButtonClass?: 'danger' | 'primary' | 'warning'; // Button color theme
  showReasonInput?: boolean; // Show textarea for reason input
  reasonLabel?: string; // Label for reason textarea
  reasonPlaceholder?: string; // Placeholder for reason textarea
  reasonRequired?: boolean; // Make reason input mandatory
}
```

### ConfirmDialogResult Interface

```typescript
interface ConfirmDialogResult {
  confirmed: boolean; // true if user clicked confirm, false if cancelled
  reason?: string; // User-provided reason (if showReasonInput was true)
}
```

## Visual Design

### Icon Colors

- **Error/Danger**: Red background (#fee2e2) with red icon (#dc2626)
- **Warning**: Amber background (#fef3c7) with amber icon (#d97706)
- **Info/Primary**: Blue background (#dbeafe) with blue icon (#2563eb)

### Button Colors

- **Error/Danger**: Red (#ef4444) hover (#dc2626)
- **Warning**: Amber (#f59e0b) hover (#d97706)
- **Info/Primary**: Blue (#2563eb) hover (#1d4ed8)

### Animations

- **Dialog entrance**: Scale-up animation (0.2s ease-out)
- **Button hover**: Scale to 102% (smooth transition)
- **Button active**: Scale to 98% (immediate feedback)

### Layout

- **Max width**: 28rem (448px)
- **Padding**: 2rem (32px) horizontal, varied vertical
- **Icon size**: 4rem × 4rem (64px × 64px)
- **Border radius**: 1rem (16px) for dialog, 0.5rem (8px) for buttons
- **Backdrop**: Black at 40% opacity with blur effect

## Best Practices

### 1. Use Appropriate Dialog Type

```typescript
// ✅ Good - Use error for destructive actions
await this.dialog.showError('Delete Failed', 'Cannot delete this item');

// ❌ Bad - Don't use info for errors
await this.dialog.showInfo('Error', 'Something went wrong');
```

### 2. Provide Clear Messaging

```typescript
// ✅ Good - Clear, actionable message
await this.dialog.confirmDelete('Summer Sale Offer', 'offer');
// Message: "Are you sure you want to delete "Summer Sale Offer"? This action cannot be undone."

// ❌ Bad - Vague message
await this.dialog.confirm({
  title: 'Confirm',
  message: 'Are you sure?',
});
```

### 3. Handle Results Properly

```typescript
// ✅ Good - Check result before proceeding
const result = await this.dialog.confirmDelete(item.name);
if (result.confirmed) {
  this.deleteItem(item.id);
}

// ❌ Bad - Not checking result
await this.dialog.confirmDelete(item.name);
this.deleteItem(item.id); // Always deletes!
```

### 4. Use Descriptive Button Text

```typescript
// ✅ Good - Action-specific button text
await this.dialog.confirm({
  title: 'Publish Offer',
  message: 'This offer will be visible to all users.',
  confirmText: 'Publish Now',
  cancelText: 'Save as Draft',
});

// ❌ Bad - Generic button text for important action
await this.dialog.confirm({
  title: 'Publish Offer',
  message: 'This offer will be visible to all users.',
  // Using defaults: 'Confirm' and 'Cancel'
});
```

### 5. Require Reasons for Administrative Actions

```typescript
// ✅ Good - Require reason for suspension
const result = await this.dialog.confirmSuspend(userName);
if (result.confirmed && result.reason) {
  this.suspendUser(userId, result.reason);
}

// ❌ Bad - No reason tracking for administrative action
const result = await this.dialog.confirmDelete(userName, 'user');
if (result.confirmed) {
  this.deleteUser(userId); // No audit trail!
}
```

## Integration with Error Handling

### Combine with FriendlyErrorService

```typescript
import { inject } from '@angular/core';
import { ConfirmDialogService } from '@shared/services/confirm-dialog.service';
import { FriendlyErrorService } from '@shared/services/friendly-error.service';

export class MyComponent {
  private dialog = inject(ConfirmDialogService);
  private friendlyErrors = inject(FriendlyErrorService);

  async performAction() {
    try {
      await this.apiService.doSomething();
    } catch (error: any) {
      // Get friendly error message
      const notice = this.friendlyErrors.present(error, { showToast: false });

      // Show in beautiful dialog instead of toast
      await this.dialog.showError('Action Failed', notice.message);
    }
  }
}
```

### Validation Errors in Dialog

```typescript
async submitForm() {
  if (this.form.invalid) {
    const errors = this.getValidationErrors();

    await this.dialog.showError(
      'Form Validation Failed',
      `Please fix the following errors:\n• ${errors.join('\n• ')}`
    );
    return;
  }

  // Proceed with submission
}
```

## Accessibility

The dialog component includes:

- **ARIA attributes**: `role="dialog"` and `aria-modal="true"`
- **Focus management**: Automatically traps focus within dialog
- **Keyboard navigation**: ESC key closes dialog
- **Screen reader support**: Proper labeling and descriptions

## Mobile Responsiveness

The dialog is fully responsive:

- **Padding**: 1rem on mobile devices
- **Max width**: 90% of viewport width
- **Full-width buttons**: Better tap targets on mobile
- **Smooth animations**: Optimized for touch devices

## Summary

The new error dialog system provides:

1. **Consistent UX**: All confirmations and errors use the same beautiful design
2. **Clear visual hierarchy**: Icon → Title → Message → Actions
3. **Appropriate styling**: Red for errors, amber for warnings, blue for info
4. **Smooth interactions**: Subtle animations and transitions
5. **Developer-friendly**: Simple service methods for common scenarios
6. **Flexible**: Fully configurable for custom use cases

All error dialogs throughout the app will now use this beautiful, modern design automatically!
