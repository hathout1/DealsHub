import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../../core/services/user.service';
import { CategoryService } from '../../core/services/category.service';
import { CategoryDto } from '../../core/models/category.dto';

@Component({
  selector: 'app-user-preferences',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div
      class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4 sm:px-6 lg:px-8"
    >
      <div class="max-w-4xl mx-auto">
        <div class="text-center mb-8">
          <h2 class="text-3xl font-extrabold text-gray-900">Notification Preferences</h2>
          <p class="mt-2 text-sm text-gray-600">Manage how you receive notifications and alerts</p>
        </div>

        <div class="bg-white rounded-lg shadow-xl p-8">
          @if (isLoading()) {
          <div class="flex justify-center items-center py-12">
            <svg class="animate-spin h-10 w-10 text-blue-600" fill="none" viewBox="0 0 24 24">
              <circle
                class="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                stroke-width="4"
              ></circle>
              <path
                class="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              ></path>
            </svg>
          </div>
          } @else { @if (successMessage()) {
          <div class="mb-6 p-4 rounded-md bg-green-50 border border-green-200">
            <div class="flex">
              <svg class="h-5 w-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fill-rule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                  clip-rule="evenodd"
                />
              </svg>
              <p class="ml-3 text-sm text-green-800">{{ successMessage() }}</p>
            </div>
          </div>
          } @if (errorMessage()) {
          <div class="mb-6 p-4 rounded-md bg-red-50 border border-red-200">
            <div class="flex">
              <svg class="h-5 w-5 text-red-400" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fill-rule="evenodd"
                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                  clip-rule="evenodd"
                />
              </svg>
              <p class="ml-3 text-sm text-red-800">{{ errorMessage() }}</p>
            </div>
          </div>
          }

          <form [formGroup]="preferencesForm" (ngSubmit)="onSubmit()">
            <!-- Notification Channels -->
            <div class="mb-8">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">Notification Channels</h3>
              <div class="space-y-4">
                <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div class="flex-1">
                    <label class="text-sm font-medium text-gray-900">Email Notifications</label>
                    <p class="text-xs text-gray-500">Receive notifications via email</p>
                  </div>
                  <label class="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      formControlName="emailNotifications"
                      class="sr-only peer"
                    />
                    <div
                      class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"
                    ></div>
                  </label>
                </div>

                <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div class="flex-1">
                    <label class="text-sm font-medium text-gray-900">Push Notifications</label>
                    <p class="text-xs text-gray-500">Receive push notifications in browser</p>
                  </div>
                  <label class="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      formControlName="pushNotifications"
                      class="sr-only peer"
                    />
                    <div
                      class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"
                    ></div>
                  </label>
                </div>

                <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div class="flex-1">
                    <label class="text-sm font-medium text-gray-900">SMS Notifications</label>
                    <p class="text-xs text-gray-500">Receive SMS alerts for important updates</p>
                  </div>
                  <label class="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      formControlName="smsNotifications"
                      class="sr-only peer"
                    />
                    <div
                      class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"
                    ></div>
                  </label>
                </div>
              </div>
            </div>

            <!-- Alert Types -->
            <div class="mb-8">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">Alert Types</h3>
              <div class="space-y-4">
                <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div class="flex-1">
                    <label class="text-sm font-medium text-gray-900">New Offers</label>
                    <p class="text-xs text-gray-500">Get notified when new offers are posted</p>
                  </div>
                  <label class="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" formControlName="newOffersAlert" class="sr-only peer" />
                    <div
                      class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"
                    ></div>
                  </label>
                </div>

                <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div class="flex-1">
                    <label class="text-sm font-medium text-gray-900">Hub Activity</label>
                    <p class="text-xs text-gray-500">Get notified about activity in your hubs</p>
                  </div>
                  <label class="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      formControlName="hubActivityAlert"
                      class="sr-only peer"
                    />
                    <div
                      class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"
                    ></div>
                  </label>
                </div>

                <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div class="flex-1">
                    <label class="text-sm font-medium text-gray-900">Price Drops</label>
                    <p class="text-xs text-gray-500">
                      Get alerted when prices drop on followed offers
                    </p>
                  </div>
                  <label class="relative inline-flex items-center cursor-pointer">
                    <input type="checkbox" formControlName="priceDropAlert" class="sr-only peer" />
                    <div
                      class="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"
                    ></div>
                  </label>
                </div>
              </div>
            </div>

            <!-- Preferred Categories -->
            <div class="mb-8">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">Preferred Categories</h3>
              <p class="text-sm text-gray-600 mb-4">
                Select categories you're interested in to receive targeted notifications
              </p>

              @if (categoriesLoading()) {
              <div class="flex justify-center py-8">
                <svg class="animate-spin h-8 w-8 text-blue-600" fill="none" viewBox="0 0 24 24">
                  <circle
                    class="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    stroke-width="4"
                  ></circle>
                  <path
                    class="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  ></path>
                </svg>
              </div>
              } @else {
              <div class="grid grid-cols-2 md:grid-cols-3 gap-3">
                @for (category of categories(); track category.id) {
                <button
                  type="button"
                  (click)="toggleCategory(category.id)"
                  [class.bg-blue-600]="isCategorySelected(category.id)"
                  [class.text-white]="isCategorySelected(category.id)"
                  [class.bg-gray-100]="!isCategorySelected(category.id)"
                  [class.text-gray-700]="!isCategorySelected(category.id)"
                  class="px-4 py-3 rounded-lg font-medium text-sm transition-colors hover:shadow-md"
                >
                  {{ category.name }}
                </button>
                }
              </div>
              }
            </div>

            <!-- Actions -->
            <div class="flex items-center justify-between border-t pt-6">
              <button
                type="button"
                (click)="goBack()"
                class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                [disabled]="isSubmitting()"
                class="px-6 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                @if (isSubmitting()) {
                <span class="flex items-center">
                  <svg
                    class="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      class="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      stroke-width="4"
                    ></circle>
                    <path
                      class="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Saving...
                </span>
                } @else { Save Preferences }
              </button>
            </div>
          </form>
          }
        </div>
      </div>
    </div>
  `,
})
export class UserPreferencesComponent implements OnInit {
  preferencesForm: FormGroup;
  isLoading = signal(true);
  isSubmitting = signal(false);
  categoriesLoading = signal(true);
  successMessage = signal('');
  errorMessage = signal('');
  categories = signal<CategoryDto[]>([]);
  selectedCategoryIds = signal<number[]>([]);

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private categoryService: CategoryService,
    private router: Router
  ) {
    this.preferencesForm = this.fb.group({
      emailNotifications: [true],
      pushNotifications: [true],
      smsNotifications: [false],
      newOffersAlert: [true],
      hubActivityAlert: [true],
      priceDropAlert: [true],
    });
  }

  ngOnInit(): void {
    this.loadPreferences();
    this.loadCategories();
  }

  loadPreferences(): void {
    this.userService.getPreferences().subscribe({
      next: (prefs) => {
        this.preferencesForm.patchValue({
          emailNotifications: prefs.emailNotifications,
          pushNotifications: prefs.pushNotifications,
          smsNotifications: prefs.smsNotifications,
          newOffersAlert: prefs.newOffersAlert,
          hubActivityAlert: prefs.hubActivityAlert,
          priceDropAlert: prefs.priceDropAlert,
        });
        this.selectedCategoryIds.set(prefs.preferredCategoryIds || []);
        this.isLoading.set(false);
      },
      error: (error) => {
        console.error('Failed to load preferences:', error);
        this.errorMessage.set('Failed to load preferences');
        this.isLoading.set(false);
      },
    });
  }

  loadCategories(): void {
    this.categoryService.getCategories().subscribe({
      next: (cats) => {
        this.categories.set(cats);
        this.categoriesLoading.set(false);
      },
      error: (error) => {
        console.error('Failed to load categories:', error);
        this.categoriesLoading.set(false);
      },
    });
  }

  toggleCategory(categoryId: number): void {
    const current = this.selectedCategoryIds();
    if (current.includes(categoryId)) {
      this.selectedCategoryIds.set(current.filter((id) => id !== categoryId));
    } else {
      this.selectedCategoryIds.set([...current, categoryId]);
    }
  }

  isCategorySelected(categoryId: number): boolean {
    return this.selectedCategoryIds().includes(categoryId);
  }

  onSubmit(): void {
    if (this.preferencesForm.invalid) return;

    this.isSubmitting.set(true);
    this.successMessage.set('');
    this.errorMessage.set('');

    const preferences = {
      ...this.preferencesForm.value,
      preferredCategoryIds: this.selectedCategoryIds(),
    };

    this.userService.updatePreferences(preferences).subscribe({
      next: () => {
        this.isSubmitting.set(false);
        this.successMessage.set('Preferences saved successfully!');

        // Redirect after 2 seconds
        setTimeout(() => {
          this.router.navigate(['/update-profile']);
        }, 2000);
      },
      error: (error) => {
        this.isSubmitting.set(false);
        this.errorMessage.set(
          error.error?.message || 'Failed to save preferences. Please try again.'
        );
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/update-profile']);
  }
}
