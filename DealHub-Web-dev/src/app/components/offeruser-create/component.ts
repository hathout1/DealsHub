import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { OffersApi } from '../../features/offers/services/offers.api';
import { CategoryService } from '../../core/services/category.service';
import { GovernorateService } from '../../core/services/governorate.service';
import { CategoryDto } from '../../core/models/category.dto';
import { Governorate } from '../../core/models/governorate.model';
import { City } from '../../core/models/city.model';

@Component({
  standalone: true,
  selector: 'dh-offeruser-create',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './component.html',
  styleUrls: ['./component.scss'],
})
export class OfferUserCreateComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(OffersApi);
  private router = inject(Router);
  private categoryService = inject(CategoryService);
  private governorateService = inject(GovernorateService);

  loading = false;
  categories: CategoryDto[] = [];
  governorates: Governorate[] = [];
  cities: City[] = [];

  // Image handling
  selectedImage: File | null = null;
  imagePreviewUrl: string | null = null;
  additionalImages: File[] = [];
  additionalPreviewUrls: string[] = [];

  // Validation errors
  imageError: string | null = null;
  formError: string | null = null;
  successMessage: string | null = null;

  form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', [Validators.required, Validators.maxLength(500)]],
    price: [null as number | null, [Validators.required, Validators.min(0)]],
    originalPrice: [null as number | null, [Validators.min(0)]],
    categoryId: [null as number | null, [Validators.required]],
    governorateId: [null as number | null, [Validators.required]],
    cityId: [null as number | null, [Validators.required]],
    totalSpots: [null as number | null, [Validators.required, Validators.min(2)]],
    expirationDays: [null as number | null, [Validators.required, Validators.min(1)]],
  });

  ngOnInit(): void {
    this.loadCategories();
    this.loadGovernorates();

    // Watch governorate changes to load cities
    this.form.get('governorateId')?.valueChanges.subscribe((governorateId) => {
      if (governorateId) {
        this.loadCities(governorateId);
        this.form.patchValue({ cityId: null });
      } else {
        this.cities = [];
        this.form.patchValue({ cityId: null });
      }
    });
  }

  private loadCategories(): void {
    this.categoryService.getCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
      },
      error: (error) => {
        console.error('Failed to load categories:', error);
      },
    });
  }

  private loadGovernorates(): void {
    this.governorateService.getGovernorates().subscribe({
      next: (governorates) => {
        this.governorates = governorates;
      },
      error: (error) => {
        console.error('Failed to load governorates:', error);
      },
    });
  }

  private loadCities(governorateId: number): void {
    this.governorateService.getCitiesByGovernorateId(governorateId).subscribe({
      next: (cities) => {
        this.cities = cities;
      },
      error: (error) => {
        console.error('Failed to load cities:', error);
      },
    });
  }

  onMainImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const file = input.files[0];
    this.imageError = null;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      this.imageError = 'Only JPG, JPEG, PNG, and WebP images are allowed';
      return;
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      this.imageError = 'Image size must be less than 5MB';
      return;
    }

    this.selectedImage = file;

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      this.imagePreviewUrl = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }

  onAdditionalImagesSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    const files = Array.from(input.files);
    this.imageError = null;

    // Check total count (max 5 additional images)
    if (this.additionalImages.length + files.length > 5) {
      this.imageError = 'Maximum 5 additional images allowed';
      return;
    }

    for (const file of files) {
      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(file.type)) {
        this.imageError = 'Only JPG, JPEG, PNG, and WebP images are allowed';
        continue;
      }

      // Validate file size (5MB max)
      const maxSize = 5 * 1024 * 1024;
      if (file.size > maxSize) {
        this.imageError = 'Each image must be less than 5MB';
        continue;
      }

      this.additionalImages.push(file);

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        this.additionalPreviewUrls.push(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }

    // Clear input
    input.value = '';
  }

  removeMainImage(): void {
    this.selectedImage = null;
    this.imagePreviewUrl = null;
    this.imageError = null;
  }

  removeAdditionalImage(index: number): void {
    this.additionalImages.splice(index, 1);
    this.additionalPreviewUrls.splice(index, 1);
  }

  submit(): void {
    this.formError = null;
    this.successMessage = null;

    // Validate form
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach((key) => {
        this.form.get(key)?.markAsTouched();
      });
      this.formError = 'Please fill in all required fields correctly';
      return;
    }

    // Validate main image
    if (!this.selectedImage) {
      this.imageError = 'Please select a main image for your offer';
      return;
    }

    this.loading = true;

    const formValue = this.form.getRawValue();

    // Calculate offer price if originalPrice is provided
    let offerPrice = formValue.price!;
    if (formValue.originalPrice && formValue.originalPrice > formValue.price!) {
      // Use the lower price as the actual offer price
      offerPrice = formValue.price!;
    }

    this.api
      .createOffer({
        title: formValue.title,
        description: formValue.description,
        price: offerPrice,
        originalPrice: formValue.originalPrice ?? undefined,
        categoryId: formValue.categoryId!,
        governorateId: formValue.governorateId!,
        cityId: formValue.cityId!,
        totalSpots: formValue.totalSpots!,
        expirationDays: formValue.expirationDays!,
        image: this.selectedImage,
        additionalImages: this.additionalImages.length > 0 ? this.additionalImages : undefined,
      })
      .subscribe({
        next: (response) => {
          this.loading = false;
          this.successMessage = response.message || 'Offer created successfully!';

          // Navigate to offer details or my offers after 1.5 seconds
          setTimeout(() => {
            if (response.offerId) {
              this.router.navigate(['/offeruser', response.offerId]);
            } else {
              this.router.navigate(['/offeruser']);
            }
          }, 1500);
        },
        error: (error) => {
          this.loading = false;
          console.error('Create offer error:', error);

          // Handle backend validation errors
          if (error.error?.errors) {
            const errorMessages = Object.values(error.error.errors).flat();
            this.formError = errorMessages.join(', ');
          } else if (error.error?.message) {
            this.formError = error.error.message;
          } else {
            this.formError = 'Failed to create offer. Please try again.';
          }
        },
      });
  }

  cancel(): void {
    this.router.navigate(['/offeruser']);
  }

  get titleCharCount(): number {
    return this.form.get('title')?.value?.length || 0;
  }

  get descriptionCharCount(): number {
    return this.form.get('description')?.value?.length || 0;
  }

  get discountPercentage(): number {
    const original = this.form.get('originalPrice')?.value;
    const offer = this.form.get('price')?.value;
    if (!original || !offer || original <= offer) return 0;
    return Math.round(((original - offer) / original) * 100);
  }
}
