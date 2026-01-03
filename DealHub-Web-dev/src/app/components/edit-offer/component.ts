import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';
import { OffersService } from '../../features/offers/services/offers.service';
import { FeedService } from '../../core/services/feed.service';
import { ToastService } from '../../shared/services/toast.service';
import { GovernorateService } from '../../core/services/governorate.service';
import { City } from '../../core/models/city.model';
import { UpdateOfferRequest, OfferDetailsDto } from '../../core/models/offer.dto';
import { FeedCategoryDto, FeedGovernorateDto } from '../../core/models/feed.dto';

@Component({
  standalone: true,
  selector: 'dh-edit-offer',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './component.html',
  styleUrls: ['./component.scss'],
})
export class EditOfferComponent implements OnInit {
  private fb = inject(FormBuilder);
  private offersService = inject(OffersService);
  private feedService = inject(FeedService);
  private toastService = inject(ToastService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private governorateService = inject(GovernorateService);

  // State signals
  loading = signal(false);
  loadingOffer = signal(true);
  offerId = signal<number | null>(null);
  existingOffer = signal<OfferDetailsDto | null>(null);

  // Image handling
  existingImageUrls = signal<string[]>([]);
  imageError = signal<string | null>(null);
  readonly maxImages = 5;
  displayImageUrls = computed(() =>
    this.existingImageUrls()
      .map((url) => url.trim())
      .filter((url) => url.length > 0)
  );

  // Categories and Governorates from API
  categories = signal<FeedCategoryDto[]>([]);
  governorates = signal<FeedGovernorateDto[]>([]);
  cities = signal<City[]>([]);
  loadingCategories = signal(false);
  loadingGovernorates = signal(false);
  loadingCities = signal(false);

  form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(100)]],
    description: ['', [Validators.required, Validators.maxLength(2000)]],
    categoryId: [null as number | null, [Validators.required]],
    governorateIds: [[] as number[], [Validators.required, Validators.minLength(1)]],
    cityIds: [[] as number[], [Validators.required, Validators.minLength(1)]],
    merchantName: ['', [Validators.required, Validators.maxLength(100)]],
    merchantContactInfo: ['', [Validators.maxLength(200)]],
    termsAndConditions: ['', [Validators.maxLength(2000)]],
    originalPrice: [null as number | null, [Validators.required, Validators.min(0.01)]],
    discountedPrice: [null as number | null, [Validators.required, Validators.min(0.01)]],
    minParticipants: [2, [Validators.required, Validators.min(2)]],
    maxParticipants: [null as number | null, [Validators.min(2)]],
    validFromDate: ['', [Validators.required]],
    validFromTime: ['', [Validators.required]],
    validUntilDate: ['', [Validators.required]],
    validUntilTime: ['', [Validators.required]],
  });

  // Computed values
  discountPercentage = computed(() => {
    const original = this.form.get('originalPrice')?.value;
    const discounted = this.form.get('discountedPrice')?.value;
    if (original && discounted && original > 0 && original > discounted) {
      return Math.round(((original - discounted) / original) * 100);
    }
    return 0;
  });

  ngOnInit(): void {
    // Get offer ID from route
    const id = this.route.snapshot.params['id'];
    if (!id) {
      this.toastService.error('Invalid offer ID');
      this.router.navigate(['/offeruser/my-offers']);
      return;
    }

    this.offerId.set(parseInt(id));
    this.loadData();
  }

  private loadData(): void {
    // Load categories, governorates, and offer details in parallel
    this.loadingCategories.set(true);
    this.loadingGovernorates.set(true);

    forkJoin({
      categories: this.feedService.getCategories(),
      governorates: this.feedService.getGovernorates(),
      offer: this.offersService.getOfferById(this.offerId()!),
    }).subscribe({
      next: ({ categories, governorates, offer }) => {
        this.categories.set(categories);
        this.governorates.set(governorates);
        this.existingOffer.set(offer);
        const normalizedImages =
          offer.imageUrls && offer.imageUrls.length > 0 ? offer.imageUrls : [''];
        this.existingImageUrls.set(normalizedImages);
        this.imageError.set(null);

        this.loadingCategories.set(false);
        this.loadingGovernorates.set(false);
        this.loadingOffer.set(false);

        // Populate form with existing data
        this.populateForm(offer);

        // Load cities for selected governorates
        if (offer.governorates && offer.governorates.length > 0) {
          const cityIdsFromOffer = offer.cityIds?.length
            ? offer.cityIds
            : offer.cities?.map((city) => city.id) || [];

          this.loadCitiesForGovernorates(
            offer.governorates.map((g) => g.id),
            cityIdsFromOffer
          );
        }
      },
      error: (err) => {
        console.error('Failed to load data:', err);
        this.toastService.error('Failed to load offer details');
        this.loadingCategories.set(false);
        this.loadingGovernorates.set(false);
        this.loadingOffer.set(false);
        this.router.navigate(['/offeruser/my-offers']);
      },
    });
  }

  private populateForm(offer: OfferDetailsDto): void {
    // Helpers to avoid timezone shifts
    const formatDateOnly = (dateStr: string) => {
      const date = new Date(dateStr);
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}`;
    };

    const formatTimeOnly = (dateStr: string) => {
      const date = new Date(dateStr);
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      return `${hours}:${minutes}`;
    };

    this.form.patchValue({
      title: offer.title,
      description: offer.description,
      categoryId: offer.categoryId,
      governorateIds: offer.governorates?.map((g) => g.id) || [],
      cityIds:
        offer.cityIds?.length && offer.cityIds.length > 0
          ? offer.cityIds
          : offer.cities?.map((city) => city.id) || [],
      merchantName: offer.merchantName,
      merchantContactInfo: offer.merchantContactInfo,
      termsAndConditions: offer.termsAndConditions,
      originalPrice: offer.originalPrice,
      discountedPrice: offer.discountedPrice,
      minParticipants: offer.minParticipants,
      maxParticipants: offer.maxParticipants,
      validFromDate: formatDateOnly(offer.validFrom),
      validFromTime: formatTimeOnly(offer.validFrom),
      validUntilDate: formatDateOnly(offer.validUntil),
      validUntilTime: formatTimeOnly(offer.validUntil),
    });
  }

  onGovernorateChange(): void {
    const selectedGovIds = this.form.get('governorateIds')?.value || [];
    if (selectedGovIds.length > 0) {
      this.loadCitiesForGovernorates(selectedGovIds);
    } else {
      this.cities.set([]);
      this.form.patchValue({ cityIds: [] });
    }
  }

  private loadCitiesForGovernorates(govIds: number[], selectedCityIds?: number[]): void {
    this.loadingCities.set(true);

    const cityRequests = govIds.map((id) => this.governorateService.getCitiesByGovernorateId(id));

    forkJoin(cityRequests).subscribe({
      next: (citiesArrays) => {
        const allCities = citiesArrays.flat();
        this.cities.set(allCities);
        this.loadingCities.set(false);

        // Keep only valid city IDs
        const currentCityIds = selectedCityIds ?? (this.form.get('cityIds')?.value || []);
        const validCityIds = currentCityIds.filter((id) =>
          allCities.some((city) => city.id === id)
        );
        this.form.patchValue({ cityIds: validCityIds });
      },
      error: (err) => {
        console.error('Failed to load cities:', err);
        this.loadingCities.set(false);
        this.cities.set([]);
      },
    });
  }

  toggleGovernorate(govId: number): void {
    const current = this.form.get('governorateIds')?.value || [];
    const updated = current.includes(govId)
      ? current.filter((id) => id !== govId)
      : [...current, govId];
    this.form.patchValue({ governorateIds: updated });
    this.onGovernorateChange();
  }

  toggleCity(cityId: number): void {
    const current = this.form.get('cityIds')?.value || [];
    const updated = current.includes(cityId)
      ? current.filter((id) => id !== cityId)
      : [...current, cityId];
    this.form.patchValue({ cityIds: updated });
  }

  addImageField(): void {
    if (this.existingImageUrls().length >= this.maxImages) {
      this.toastService.warning(`You can add up to ${this.maxImages} images`);
      return;
    }

    this.imageError.set(null);
    const updated = [...this.existingImageUrls(), ''];
    this.existingImageUrls.set(updated);
  }

  removeImage(index: number): void {
    const updated = [...this.existingImageUrls()];
    updated.splice(index, 1);

    if (updated.length === 0) {
      updated.push('');
    }

    this.existingImageUrls.set(updated);
    this.imageError.set(null);
  }

  onImageUrlChange(index: number, value: string): void {
    const updated = [...this.existingImageUrls()];
    updated[index] = value;
    this.existingImageUrls.set(updated);
    this.imageError.set(null);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.toastService.error('Please fill in all required fields correctly');
      return;
    }

    if (!this.offerId()) {
      this.toastService.error('Invalid offer ID');
      return;
    }

    // Validate prices
    const original = this.form.get('originalPrice')?.value;
    const discounted = this.form.get('discountedPrice')?.value;
    if (original && discounted && discounted >= original) {
      this.toastService.error('Discounted price must be less than original price');
      return;
    }

    // Validate dates
    const validFrom = new Date(
      `${this.form.get('validFromDate')?.value}T${this.form.get('validFromTime')?.value}`
    );
    const validUntil = new Date(
      `${this.form.get('validUntilDate')?.value}T${this.form.get('validUntilTime')?.value}`
    );
    if (validFrom >= validUntil) {
      this.toastService.error('Valid from date must be before valid until date');
      return;
    }

    this.updateOffer();
  }

  canSubmit(): boolean {
    // Allow clicking as long as we have images and not loading; form validity will be re-checked on submit
    return !this.loading() && this.getCleanedImageUrls().length > 0;
  }

  private getCleanedImageUrls(): string[] {
    return this.existingImageUrls()
      .map((url) => url.trim())
      .filter((url) => url.length > 0);
  }

  private updateOffer(): void {
    const cleanedImageUrls = this.getCleanedImageUrls();

    if (cleanedImageUrls.length === 0) {
      this.imageError.set('Please add at least one image URL to keep your offer images.');
      return;
    }

    this.imageError.set(null);
    this.loading.set(true);

    const formValues = this.form.getRawValue();
    const validFromIso = new Date(
      `${formValues.validFromDate}T${formValues.validFromTime}`
    ).toISOString();
    const validUntilIso = new Date(
      `${formValues.validUntilDate}T${formValues.validUntilTime}`
    ).toISOString();

    const request: UpdateOfferRequest = {
      title: formValues.title,
      description: formValues.description,
      originalPrice: formValues.originalPrice!,
      discountedPrice: formValues.discountedPrice!,
      categoryId: formValues.categoryId!,
      merchantName: formValues.merchantName,
      merchantContactInfo: formValues.merchantContactInfo || undefined,
      termsAndConditions: formValues.termsAndConditions || undefined,
      validFrom: validFromIso,
      validUntil: validUntilIso,
      governorateIds: formValues.governorateIds,
      cityIds: formValues.cityIds,
      imageUrls: cleanedImageUrls,
      minParticipants: formValues.minParticipants,
      maxParticipants: formValues.maxParticipants || undefined,
    };

    this.offersService.updateOffer(this.offerId()!, request).subscribe({
      next: (offer) => {
        this.loading.set(false);
        this.toastService.success('Offer updated successfully! Status reset to Pending Approval.');
        this.router.navigate(['/offeruser/my-offers']);
      },
      error: (err) => {
        this.loading.set(false);
        console.error('Failed to update offer:', err);
        this.toastService.error(err.error?.message || 'Failed to update offer');
      },
    });
  }

  cancel(): void {
    this.router.navigate(['/offeruser/my-offers']);
  }

  getErrorMessage(fieldName: string): string {
    const control = this.form.get(fieldName);
    if (!control || !control.errors || !control.touched) return '';

    if (control.errors['required']) return 'This field is required';
    if (control.errors['min']) return `Minimum value is ${control.errors['min'].min}`;
    if (control.errors['maxLength'])
      return `Maximum length is ${control.errors['maxLength'].requiredLength}`;
    if (control.errors['minLength']) return 'Please select at least one option';

    return 'Invalid value';
  }
}
