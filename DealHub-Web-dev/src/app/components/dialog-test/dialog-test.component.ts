import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ConfirmDialogService } from '../../shared/services/confirm-dialog.service';

@Component({
  selector: 'app-dialog-test',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-gray-100 p-8">
      <div class="max-w-2xl mx-auto">
        <h1 class="text-3xl font-bold mb-8">Dialog Test Page</h1>

        <div class="bg-white rounded-lg p-6 shadow-md space-y-4">
          <h2 class="text-xl font-semibold mb-4">Test All Dialog Types</h2>

          <button
            (click)="testError()"
            class="w-full px-4 py-3 bg-red-500 text-white rounded-lg hover:bg-red-600 font-semibold"
          >
            Test Error Dialog (Red)
          </button>

          <button
            (click)="testWarning()"
            class="w-full px-4 py-3 bg-amber-500 text-white rounded-lg hover:bg-amber-600 font-semibold"
          >
            Test Warning Dialog (Amber)
          </button>

          <button
            (click)="testInfo()"
            class="w-full px-4 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 font-semibold"
          >
            Test Info Dialog (Blue)
          </button>

          <button
            (click)="testDelete()"
            class="w-full px-4 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-800 font-semibold"
          >
            Test Delete Confirmation
          </button>

          <button
            (click)="testWithReason()"
            class="w-full px-4 py-3 bg-purple-500 text-white rounded-lg hover:bg-purple-600 font-semibold"
          >
            Test Dialog with Reason Input
          </button>

          <div class="mt-6 p-4 bg-blue-50 rounded-lg">
            <p class="text-sm text-gray-700">
              <strong>Note:</strong> After clicking any button, you should see a beautiful dialog
              with:
            </p>
            <ul class="mt-2 text-sm text-gray-600 space-y-1 list-disc list-inside">
              <li>Circular colored icon at the top</li>
              <li>Centered title and message</li>
              <li>Full-width buttons</li>
              <li>Smooth scale-up animation</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class DialogTestComponent {
  private dialog = inject(ConfirmDialogService);

  async testError() {
    const result = await this.dialog.showError(
      'Delete article',
      'Are you sure you want to delete this article? This action cannot be undone.'
    );
    console.log('Error dialog result:', result);
  }

  async testWarning() {
    const result = await this.dialog.showWarning(
      'Unsaved Changes',
      'You have unsaved changes. Are you sure you want to leave this page without saving?'
    );
    console.log('Warning dialog result:', result);
  }

  async testInfo() {
    const result = await this.dialog.showInfo(
      'Feature Coming Soon',
      'This feature is currently under development and will be available in the next release. Stay tuned!'
    );
    console.log('Info dialog result:', result);
  }

  async testDelete() {
    const result = await this.dialog.confirmDelete('Summer Sale Offer', 'offer');
    if (result.confirmed) {
      console.log('User confirmed deletion');
      // Perform delete action
    } else {
      console.log('User cancelled deletion');
    }
  }

  async testWithReason() {
    const result = await this.dialog.confirmSuspend('john.doe@example.com');
    if (result.confirmed && result.reason) {
      console.log('User confirmed with reason:', result.reason);
    } else {
      console.log('User cancelled');
    }
  }
}
