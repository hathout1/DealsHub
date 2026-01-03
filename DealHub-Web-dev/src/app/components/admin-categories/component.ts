import { Component, signal, inject, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AdminService } from '../../core/services/admin.service';
import {
  AdminCategoryDto,
  CreateCategoryRequest,
  UpdateCategoryRequest,
} from '../../core/models/admin.models';
import { ToastService } from '../../shared/services/toast.service';
import { ConfirmDialogService } from '../../shared/services/confirm-dialog.service';
import { LoadingSpinnerComponent } from '../../shared/components/loading-spinner/loading-spinner.component';

interface CategoryForm {
  name: string;
  description: string;
  icon: string;
  displayOrder: number;
}

@Component({
  standalone: true,
  selector: 'dh-admin-categories',
  imports: [CommonModule, FormsModule, LoadingSpinnerComponent],
  template: `
    <div class="space-y-6">
      <!-- Header -->
      <div class="flex items-center justify-between">
        <div>
          <h1 class="text-3xl font-bold text-slate-900 dark:text-gray-700">
            Categories Management
          </h1>
          <p class="text-slate-600 dark:text-slate-400 mt-1">Manage offer categories</p>
        </div>
        <div class="flex gap-2">
          <button
            (click)="loadCategories()"
            [disabled]="isLoading()"
            class="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg font-medium transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Refresh categories"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
            Refresh
          </button>
          <button
            (click)="openCreateModal()"
            class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition flex items-center gap-2"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 4v16m8-8H4"
              />
            </svg>
            Add Category
          </button>
        </div>
      </div>

      <!-- Loading State -->
      @if (isLoading()) {
      <div class="flex justify-center py-12">
        <app-loading-spinner size="lg" text="Loading categories..."></app-loading-spinner>
      </div>
      } @else if (error()) {
      <!-- Error State -->
      <div
        class="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-6 text-center"
      >
        <p class="text-red-600 dark:text-red-400 mb-4">{{ error() }}</p>
        <button
          (click)="loadCategories()"
          class="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
        >
          Retry
        </button>
      </div>
      } @else if (categories().length === 0) {
      <div
        class="text-center py-12 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700"
      >
        <svg
          class="w-16 h-16 mx-auto text-slate-400 mb-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
          />
        </svg>
        <p class="text-slate-500 dark:text-slate-400 text-lg mb-4">No categories yet</p>
        <button
          (click)="openCreateModal()"
          class="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
        >
          Create First Category
        </button>
      </div>
      } @else {
      <!-- Categories Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        @for (category of sortedCategories(); track category.id) {
        <div
          class="bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 p-5 hover:shadow-lg transition"
        >
          <div class="flex items-start justify-between mb-3 gap-2">
            <div class="flex items-center gap-3 flex-1 min-w-0">
              <!-- Category Icon -->
              <div
                class="w-14 h-14 flex-shrink-0 rounded-xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg overflow-hidden"
              >
                @if (category.icon) {
                <span
                  class="material-icons text-white select-none"
                  style="font-size: 32px; line-height: 1;"
                  >{{ category.icon }}</span
                >
                } @else {
                <span
                  class="material-icons text-white select-none"
                  style="font-size: 32px; line-height: 1;"
                  >category</span
                >
                }
              </div>
              <div class="flex-1 min-w-0">
                <h3 class="font-semibold text-slate-900 dark:text-white truncate">
                  {{ category.name }}
                </h3>
                <span class="text-xs text-slate-500 dark:text-slate-400"
                  >Order: {{ category.displayOrder }}</span
                >
              </div>
            </div>

            <!-- Status Badge -->
            <span
              class="flex-shrink-0"
              [class]="
                category.isActive
                  ? 'px-2 py-1 bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 rounded-full text-xs font-medium'
                  : 'px-2 py-1 bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-400 rounded-full text-xs font-medium'
              "
            >
              {{ category.isActive ? 'Active' : 'Inactive' }}
            </span>
          </div>

          <!-- Description -->
          @if (category.description) {
          <p class="text-sm text-slate-600 dark:text-slate-400 mb-4 line-clamp-2">
            {{ category.description }}
          </p>
          }

          <!-- Stats -->
          <div
            class="flex items-center justify-between py-3 border-t border-slate-200 dark:border-slate-700"
          >
            <div class="text-center">
              <p class="text-lg font-bold text-slate-900 dark:text-white">
                {{ category.offersCount || 0 }}
              </p>
              <p class="text-xs text-slate-500 dark:text-slate-400">Offers</p>
            </div>
            <div class="text-center">
              <p class="text-sm text-slate-500 dark:text-slate-400">Created</p>
              <p class="text-xs font-medium text-slate-900 dark:text-white">
                {{ category.createdAt | date : 'shortDate' }}
              </p>
            </div>
          </div>

          <!-- Actions -->
          <div class="flex gap-2 mt-3">
            <button
              (click)="openEditModal(category)"
              class="flex-1 px-3 py-2 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-300 
                         text-sm rounded-lg font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition"
            >
              Edit
            </button>
            <button
              (click)="toggleActive(category)"
              [class]="
                category.isActive
                  ? 'flex-1 px-3 py-2 border border-amber-300 text-amber-700 text-sm rounded-lg font-medium hover:bg-amber-50 transition'
                  : 'flex-1 px-3 py-2 border border-green-300 text-green-700 text-sm rounded-lg font-medium hover:bg-green-50 transition'
              "
            >
              {{ category.isActive ? 'Deactivate' : 'Activate' }}
            </button>
          </div>
        </div>
        }
      </div>
      }

      <!-- Create/Edit Modal -->
      @if (isModalOpen()) {
      <div
        class="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        (click)="closeModal()"
      >
        <div
          class="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] flex flex-col"
          (click)="$event.stopPropagation()"
        >
          <!-- Modal Header -->
          <div
            class="px-6 py-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between"
          >
            <h3 class="text-lg font-semibold text-slate-900 dark:text-white">
              {{ editingCategory() ? 'Edit Category' : 'Create Category' }}
            </h3>
            <button
              (click)="closeModal()"
              class="p-1 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-full transition"
            >
              <svg
                class="w-5 h-5 text-slate-500"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>

          <!-- Modal Body -->
          <form (ngSubmit)="saveCategory()" class="px-6 py-4 space-y-4 flex-1 overflow-y-auto pr-1">
            <!-- Name -->
            <div>
              <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Name <span class="text-red-500">*</span>
              </label>
              <input
                type="text"
                [(ngModel)]="formData.name"
                name="name"
                required
                class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg 
                         bg-white dark:bg-slate-700 text-slate-900 dark:text-white
                         focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="e.g., Electronics"
              />
            </div>

            <!-- Description -->
            <div>
              <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Description
              </label>
              <textarea
                [(ngModel)]="formData.description"
                name="description"
                rows="3"
                class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg 
                         bg-white dark:bg-slate-700 text-slate-900 dark:text-white
                         focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                placeholder="Brief description of this category..."
              ></textarea>
            </div>

            <!-- Icon -->
            <div>
              <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">
                Category Icon
              </label>

              <!-- Search Icon -->
              <div class="mb-3">
                <input
                  type="text"
                  [(ngModel)]="iconSearchQuery"
                  name="iconSearch"
                  class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg 
                           bg-white dark:bg-slate-700 text-slate-900 dark:text-white
                           focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Search Material Icons... (e.g., shopping_cart, home, sports)"
                />
                <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Type an icon name or browse below. Visit
                  <a
                    href="https://fonts.google.com/icons"
                    target="_blank"
                    class="text-blue-600 hover:underline"
                    >Google Material Icons</a
                  >
                  for full list.
                </p>
              </div>

              <!-- Icon Preview -->
              @if (formData.icon) {
              <div
                class="flex items-center gap-3 mb-3 p-3 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-slate-800 dark:to-slate-900 rounded-xl border border-blue-200 dark:border-slate-700"
              >
                <div
                  class="w-14 h-14 flex-shrink-0 rounded-xl bg-gradient-to-br from-blue-500 via-purple-500 to-pink-500 flex items-center justify-center shadow-lg overflow-hidden"
                >
                  <span
                    class="material-icons text-white select-none"
                    style="font-size: 32px; line-height: 1;"
                    >{{ formData.icon }}</span
                  >
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-sm font-semibold text-slate-700 dark:text-slate-300">
                    Icon Preview
                  </p>
                  <p
                    class="text-xs text-slate-500 dark:text-slate-400 font-mono bg-white dark:bg-slate-800 px-2 py-1 rounded mt-1 truncate"
                  >
                    {{ formData.icon }}
                  </p>
                </div>
                <button
                  type="button"
                  (click)="formData.icon = ''"
                  class="flex-shrink-0 p-2 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition"
                  title="Clear icon"
                >
                  <span
                    class="material-icons text-red-500 select-none"
                    style="font-size: 20px; line-height: 1;"
                    >close</span
                  >
                </button>
              </div>
              }

              <!-- Material Icons Grid -->
              <div
                class="max-h-48 overflow-y-auto border border-slate-200 dark:border-slate-700 rounded-lg p-2 bg-slate-50 dark:bg-slate-900"
              >
                <div class="grid grid-cols-5 gap-2">
                  @for (icon of filteredMaterialIcons(); track icon.name) {
                  <button
                    type="button"
                    (click)="formData.icon = icon.name"
                    [class]="
                      formData.icon === icon.name
                        ? 'flex flex-col items-center gap-1 p-2 rounded-lg bg-blue-500 text-white hover:bg-blue-600 transition group'
                        : 'flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition group'
                    "
                    [title]="icon.label"
                  >
                    <span
                      class="material-icons select-none"
                      [class.text-white]="formData.icon === icon.name"
                      [class.text-slate-700]="formData.icon !== icon.name"
                      [class.dark:text-slate-300]="formData.icon !== icon.name"
                      style="font-size: 24px; line-height: 1;"
                    >
                      {{ icon.name }}
                    </span>
                    <span
                      class="text-[8px] font-medium text-center line-clamp-1 w-full"
                      [class.text-white]="formData.icon === icon.name"
                      [class.text-slate-600]="formData.icon !== icon.name"
                      [class.dark:text-slate-400]="formData.icon !== icon.name"
                    >
                      {{ icon.label }}
                    </span>
                  </button>
                  }
                </div>
                @if (filteredMaterialIcons().length === 0) {
                <div class="text-center py-8 text-slate-500 dark:text-slate-400">
                  <span class="material-icons text-4xl mb-2">search_off</span>
                  <p class="text-sm">No icons found matching "{{ iconSearchQuery }}"</p>
                </div>
                }
              </div>
            </div>

            <!-- Display Order -->
            <div>
              <label class="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
                Display Order
              </label>
              <input
                type="number"
                [(ngModel)]="formData.displayOrder"
                name="displayOrder"
                min="0"
                class="w-full px-4 py-2 border border-slate-300 dark:border-slate-600 rounded-lg 
                         bg-white dark:bg-slate-700 text-slate-900 dark:text-white
                         focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="0"
              />
              <p class="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Lower numbers appear first
              </p>
            </div>
          </form>

          <!-- Modal Footer -->
          <div
            class="px-6 py-4 border-t border-slate-200 dark:border-slate-700 flex justify-end gap-3"
          >
            <button
              (click)="closeModal()"
              class="px-4 py-2 bg-slate-100 dark:bg-slate-700 hover:bg-slate-200 dark:hover:bg-slate-600 
                       text-slate-700 dark:text-slate-300 rounded-lg font-medium transition"
            >
              Cancel
            </button>
            <button
              (click)="saveCategory()"
              [disabled]="isSaving() || !formData.name.trim()"
              class="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition
                       disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              @if (isSaving()) {
              <app-loading-spinner size="sm"></app-loading-spinner>
              }
              {{ editingCategory() ? 'Save Changes' : 'Create Category' }}
            </button>
          </div>
        </div>
      </div>
      }
    </div>
  `,
})
export class AdminCategoriesComponent implements OnInit {
  private adminService = inject(AdminService);
  private toast = inject(ToastService);
  private confirmDialog = inject(ConfirmDialogService);

  // State
  categories = signal<AdminCategoryDto[]>([]);
  isLoading = signal(true);
  error = signal<string | null>(null);

  // Modal state
  isModalOpen = signal(false);
  editingCategory = signal<AdminCategoryDto | null>(null);
  isSaving = signal(false);
  iconSearchQuery = '';

  // Form data
  formData: CategoryForm = {
    name: '',
    description: '',
    icon: '',
    displayOrder: 0,
  };

  // Common emojis for quick selection
  materialIcons = [
    { name: 'shopping_cart', label: 'Shopping' },
    { name: 'shopping_bag', label: 'Shopping Bag' },
    { name: 'local_mall', label: 'Mall' },
    { name: 'storefront', label: 'Store' },
    { name: 'store', label: 'Shop' },
    { name: 'computer', label: 'Electronics' },
    { name: 'laptop', label: 'Laptop' },
    { name: 'phone_iphone', label: 'Phone' },
    { name: 'devices', label: 'Devices' },
    { name: 'watch', label: 'Watch' },
    { name: 'home', label: 'Home' },
    { name: 'weekend', label: 'Furniture' },
    { name: 'chair', label: 'Chair' },
    { name: 'bed', label: 'Bed' },
    { name: 'kitchen', label: 'Kitchen' },
    { name: 'directions_car', label: 'Car' },
    { name: 'two_wheeler', label: 'Motorcycle' },
    { name: 'directions_bike', label: 'Bike' },
    { name: 'checkroom', label: 'Clothing' },
    { name: 'style', label: 'Fashion' },
    { name: 'restaurant', label: 'Restaurant' },
    { name: 'fastfood', label: 'Fast Food' },
    { name: 'local_dining', label: 'Dining' },
    { name: 'local_pizza', label: 'Pizza' },
    { name: 'local_cafe', label: 'Cafe' },
    { name: 'sports_esports', label: 'Gaming' },
    { name: 'sports_soccer', label: 'Sports' },
    { name: 'fitness_center', label: 'Fitness' },
    { name: 'sports_basketball', label: 'Basketball' },
    { name: 'book', label: 'Books' },
    { name: 'menu_book', label: 'Reading' },
    { name: 'face', label: 'Beauty' },
    { name: 'spa', label: 'Spa' },
    { name: 'brush', label: 'Makeup' },
    { name: 'music_note', label: 'Music' },
    { name: 'headphones', label: 'Audio' },
    { name: 'flight', label: 'Travel' },
    { name: 'luggage', label: 'Luggage' },
    { name: 'hotel', label: 'Hotel' },
    { name: 'redeem', label: 'Gift' },
    { name: 'card_giftcard', label: 'Gift Card' },
    { name: 'palette', label: 'Art' },
    { name: 'camera_alt', label: 'Camera' },
    { name: 'movie', label: 'Movies' },
    { name: 'theaters', label: 'Entertainment' },
    { name: 'local_hospital', label: 'Health' },
    { name: 'medical_services', label: 'Medical' },
    { name: 'school', label: 'Education' },
    { name: 'engineering', label: 'Tools' },
    { name: 'construction', label: 'Construction' },
    { name: 'build', label: 'Build' },
    { name: 'pets', label: 'Pets' },
    { name: 'child_care', label: 'Kids' },
    { name: 'toys', label: 'Toys' },
    { name: 'celebration', label: 'Party' },
    { name: 'cake', label: 'Bakery' },
    { name: 'emoji_events', label: 'Trophy' },
    { name: 'military_tech', label: 'Premium' },
    { name: 'stars', label: 'Special' },
    { name: 'workspace_premium', label: 'Premium' },
    { name: 'category', label: 'Category' },
    { name: 'sell', label: 'Sales' },
    { name: 'discount', label: 'Discount' },
    { name: 'local_offer', label: 'Offer' },
  ];

  filteredMaterialIcons = computed(() => {
    const query = this.iconSearchQuery.toLowerCase().trim();
    if (!query) return this.materialIcons;

    return this.materialIcons.filter(
      (icon) => icon.name.toLowerCase().includes(query) || icon.label.toLowerCase().includes(query)
    );
  });

  sortedCategories = computed(() => {
    return [...this.categories()].sort((a, b) => a.displayOrder - b.displayOrder);
  });

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    console.log('🔄 Loading categories...');
    this.isLoading.set(true);
    this.error.set(null);

    this.adminService.getCategories().subscribe({
      next: (categories) => {
        console.log('✅ Categories loaded:', categories.length, 'categories');
        this.categories.set(categories);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to load categories', err);
        this.error.set(err.error?.message || 'Failed to load categories. Please try again.');
        this.isLoading.set(false);
        this.toast.error('Failed to load categories');
      },
    });
  }

  openCreateModal(): void {
    this.editingCategory.set(null);
    this.formData = {
      name: '',
      description: '',
      icon: '',
      displayOrder: this.categories().length, // Next order number
    };
    this.iconSearchQuery = '';
    this.isModalOpen.set(true);
  }

  openEditModal(category: AdminCategoryDto): void {
    this.editingCategory.set(category);
    this.formData = {
      name: category.name,
      description: category.description || '',
      icon: category.icon || '',
      displayOrder: category.displayOrder,
    };
    this.iconSearchQuery = '';
    this.isModalOpen.set(true);
  }

  closeModal(): void {
    this.isModalOpen.set(false);
    this.editingCategory.set(null);
  }

  saveCategory(): void {
    if (!this.formData.name.trim()) {
      this.toast.warning('Please enter a category name');
      return;
    }

    this.isSaving.set(true);

    const editing = this.editingCategory();

    if (editing) {
      // Update existing category
      const updateRequest: UpdateCategoryRequest = {
        nameEn: this.formData.name.trim(),
        nameAr: this.formData.name.trim(),
        iconUrl: this.formData.icon.trim() || undefined,
        isActive: editing.isActive, // Preserve current active status
      };

      console.log('📤 Updating category with:', updateRequest);

      this.adminService.updateCategory(editing.id, updateRequest).subscribe({
        next: () => {
          this.toast.success('Category updated successfully');
          this.closeModal();
          this.loadCategories();
          this.isSaving.set(false);
        },
        error: (err) => {
          console.error('Failed to update category', err);
          console.error('Error response:', JSON.stringify(err.error, null, 2));

          let errorMessage = 'Failed to update category';
          if (err.error?.errors) {
            const errors = Object.entries(err.error.errors)
              .map(([key, value]) => `${key}: ${value}`)
              .join(', ');
            errorMessage = `Validation errors: ${errors}`;
          } else if (err.error?.message) {
            errorMessage = err.error.message;
          } else if (err.error?.title) {
            errorMessage = err.error.title;
          }

          this.toast.error(errorMessage);
          this.isSaving.set(false);
        },
      });
    } else {
      // Create new category
      const createRequest: CreateCategoryRequest = {
        name: this.formData.name.trim(),
        nameEn: this.formData.name.trim(), // Backend requires nameEn (English name)
        nameAr: this.formData.name.trim(), // Backend requires nameAr (Arabic name)
        description: this.formData.description.trim() || undefined,
        icon: this.formData.icon.trim() || undefined,
        displayOrder: this.formData.displayOrder,
      };

      console.log('📤 Creating category with:', createRequest);

      this.adminService.createCategory(createRequest).subscribe({
        next: () => {
          this.toast.success('Category created successfully');
          this.closeModal();
          this.loadCategories();
          this.isSaving.set(false);
        },
        error: (err) => {
          console.error('❌ Failed to create category', err);
          console.error('Error response:', JSON.stringify(err.error, null, 2));
          console.error('Status:', err.status);
          console.error('Status text:', err.statusText);
          console.error('Full error object:', err);

          let errorMessage = 'Failed to create category';
          if (err.error?.message) {
            errorMessage = err.error.message;
          } else if (err.error?.errors) {
            // Validation errors
            const errors = Object.entries(err.error.errors)
              .map(([key, value]) => `${key}: ${value}`)
              .join(', ');
            errorMessage = `Validation errors: ${errors}`;
            console.error('Validation errors:', err.error.errors);
          } else if (err.error?.title) {
            errorMessage = err.error.title;
          }

          this.toast.error(errorMessage);
          this.isSaving.set(false);
        },
      });
    }
  }
  async toggleActive(category: AdminCategoryDto): Promise<void> {
    const action = category.isActive ? 'deactivate' : 'activate';

    const result = await this.confirmDialog.confirm({
      title: `${action.charAt(0).toUpperCase() + action.slice(1)} Category`,
      message: `Are you sure you want to ${action} "${category.name}"?`,
      confirmText: action.charAt(0).toUpperCase() + action.slice(1),
      cancelText: 'Cancel',
      confirmButtonClass: category.isActive ? 'warning' : 'primary',
    });

    if (!result.confirmed) return;

    const updateRequest: UpdateCategoryRequest = {
      name: category.name,
      nameEn: category.name,
      nameAr: category.name,
      description: category.description,
      iconUrl: category.icon || undefined,
      displayOrder: category.displayOrder,
      isActive: !category.isActive,
    };

    console.log(`🔄 ${action}ing category ${category.id}:`, updateRequest);

    this.adminService.updateCategory(category.id, updateRequest).subscribe({
      next: (response) => {
        console.log(`✅ Category ${action}d successfully:`, response);
        this.toast.success(`Category ${action}d successfully`);
        this.loadCategories();
      },
      error: (err) => {
        console.error(`❌ Failed to ${action} category`, err);
        console.error('Error response:', JSON.stringify(err.error, null, 2));
        console.error('Status:', err.status);
        console.error('URL attempted:', err.url);

        let errorMessage = `Failed to ${action} category`;
        if (err.error?.errors) {
          const errors = Object.entries(err.error.errors)
            .map(([key, value]) => `${key}: ${value}`)
            .join(', ');
          errorMessage = `Validation errors: ${errors}`;
        } else if (err.error?.message) {
          errorMessage = err.error.message;
        } else if (err.status === 0) {
          errorMessage = 'Cannot connect to server. Please check if the backend is running.';
        }

        this.toast.error(errorMessage);
      },
    });
  }

  async deleteCategory(category: AdminCategoryDto): Promise<void> {
    if (category.offersCount && category.offersCount > 0) {
      this.toast.warning(
        `Cannot delete "${category.name}" - it has ${category.offersCount} offer(s) assigned`
      );
      return;
    }

    const result = await this.confirmDialog.confirmDelete(category.name, 'category');

    if (!result.confirmed) return;

    console.log('🗑️ Deleting category:', category.id);

    this.adminService.deleteCategory(category.id).subscribe({
      next: (response) => {
        console.log('✅ Category deleted successfully:', response);
        this.toast.success(`Category "${category.name}" deleted successfully`);
        this.loadCategories();
      },
      error: (err) => {
        console.error('❌ Failed to delete category', err);
        console.error('Error response:', JSON.stringify(err.error, null, 2));
        console.error('Status:', err.status);
        console.error('URL attempted:', err.url);

        let errorMessage = 'Failed to delete category';
        if (err.error?.message) {
          errorMessage = err.error.message;
        } else if (err.error?.title) {
          errorMessage = err.error.title;
        } else if (err.status === 0) {
          errorMessage = 'Cannot connect to server. Please check if the backend is running.';
        }

        this.toast.error(errorMessage);
      },
    });
  }
}
