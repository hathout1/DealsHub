import {
  Component,
  inject,
  Output,
  EventEmitter,
  OnInit,
  Input,
  signal,
  computed,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { forkJoin } from 'rxjs';
import { OffersService } from '../../features/offers/services/offers.service';
import { FeedService } from '../../core/services/feed.service';
import { ToastService } from '../../shared/services/toast.service';
import { SuspensionNoticeService } from '../../shared/services/suspension-notice.service';
import { FriendlyErrorService } from '../../shared/services/friendly-error.service';
import { ConfirmDialogService } from '../../shared/services/confirm-dialog.service';
import { GovernorateService } from '../../core/services/governorate.service';
import { City } from '../../core/models/city.model';
import {
  CreateOfferRequest,
  UpdateOfferRequest,
  OfferDetailsDto,
} from '../../core/models/offer.dto';
import { FeedCategoryDto, FeedGovernorateDto } from '../../core/models/feed.dto';

@Component({
  standalone: true,
  selector: 'dh-create-offer',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './component.html',
  styleUrls: ['./component.scss'],
})
export class CreateOfferComponent implements OnInit {
  private fb = inject(FormBuilder);
  private offersService = inject(OffersService);
  private feedService = inject(FeedService);
  private toastService = inject(ToastService);
  private suspensionNotice = inject(SuspensionNoticeService);
  private friendlyErrors = inject(FriendlyErrorService);
  private dialog = inject(ConfirmDialogService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private governorateService = inject(GovernorateService);

  @Input() offerId: number | null = null; // For edit mode
  @Output() closeModal = new EventEmitter<void>();
  @Output() offerCreated = new EventEmitter<OfferDetailsDto>();
  @Output() offerUpdated = new EventEmitter<OfferDetailsDto>();

  // State signals
  loading = signal(false);
  loadingOffer = signal(false);
  isEditMode = signal(false);
  existingOffer = signal<OfferDetailsDto | null>(null);

  // Image handling (single image only)
  selectedFile = signal<File | null>(null);
  imagePreview = signal<string | null>(null);
  existingImageUrl = signal<string | null>(null);
  dragOver = signal(false);

  // Categories and Governorates from API
  categories = signal<FeedCategoryDto[]>([]);
  governorates = signal<FeedGovernorateDto[]>([]);
  cities = signal<City[]>([]);
  loadingCategories = signal(false);
  loadingGovernorates = signal(false);
  loadingCities = signal(false);

  // Modal message box
  showMessageBox = false;
  messageBoxTitle = '';
  messageBoxMessage = '';
  messageBoxType: 'confirm' | 'alert' = 'alert';
  messageBoxCallback: (() => void) | null = null;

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

  hasImage = computed(() => {
    return this.selectedFile() !== null || this.existingImageUrl() !== null;
  });

  canAddImage = computed(() => {
    return !this.hasImage();
  });

  ngOnInit() {
    this.loadCategories();
    this.loadGovernorates();
    this.setDefaultDates();

    // Check for edit mode from route params
    const routeOfferId = this.route.snapshot.paramMap.get('id');
    if (routeOfferId) {
      this.offerId = parseInt(routeOfferId, 10);
    }

    if (this.offerId) {
      this.isEditMode.set(true);
      this.loadExistingOffer(this.offerId);
    }
  }

  private loadCategories() {
    this.loadingCategories.set(true);
    this.feedService.getCategories().subscribe({
      next: (cats) => {
        this.categories.set(cats);
        this.loadingCategories.set(false);
      },
      error: (err) => {
        console.error('Failed to load categories:', err);
        this.loadingCategories.set(false);
        this.toastService.error('Failed to load categories');
      },
    });
  }

  private loadGovernorates() {
    this.loadingGovernorates.set(true);
    this.feedService.getGovernorates().subscribe({
      next: (govs) => {
        this.governorates.set(govs);
        this.loadingGovernorates.set(false);
      },
      error: (err) => {
        console.error('Failed to load governorates:', err);
        this.loadingGovernorates.set(false);
        this.toastService.error('Failed to load governorates');
      },
    });
  }

  private loadCitiesForSelectedGovernorates() {
    const selectedGovIds = this.form.get('governorateIds')?.value || [];
    if (selectedGovIds.length === 0) {
      this.cities.set([]);
      this.form.patchValue({ cityIds: [] });
      return;
    }

    this.loadingCities.set(true);
    const cityRequests = selectedGovIds.map((govId) =>
      this.governorateService.getCitiesByGovernorateId(govId)
    );

    // Combine all city requests
    forkJoin(cityRequests).subscribe({
      next: (citiesArrays) => {
        const allCities = citiesArrays.flat();
        this.cities.set(allCities);
        this.loadingCities.set(false);

        // Remove any selected cities that are no longer in the list
        const currentCityIds = this.form.get('cityIds')?.value || [];
        const validCityIds = currentCityIds.filter((id) =>
          allCities.some((city) => city.id === id)
        );
        this.form.patchValue({ cityIds: validCityIds });
      },
      error: (err) => {
        console.error('Failed to load cities:', err);
        this.loadingCities.set(false);
        this.toastService.error('Failed to load cities');
      },
    });
  }

  private setDefaultDates() {
    const today = new Date();
    const nextMonth = new Date(today);
    nextMonth.setMonth(nextMonth.getMonth() + 1);

    this.form.patchValue({
      validFromDate: this.formatDateForInput(today),
      validFromTime: this.formatTimeForInput(today),
      validUntilDate: this.formatDateForInput(nextMonth),
      validUntilTime: this.formatTimeForInput(nextMonth),
    });
  }

  private formatDateForInput(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  private formatTimeForInput(date: Date): string {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  private loadExistingOffer(id: number) {
    this.loadingOffer.set(true);
    this.offersService.getOfferById(id).subscribe({
      next: (offer) => {
        this.existingOffer.set(offer);
        this.populateFormWithOffer(offer);
        this.loadingOffer.set(false);
      },
      error: (err) => {
        console.error('Failed to load offer:', err);
        this.loadingOffer.set(false);
        this.toastService.error('Failed to load offer for editing');
        // Check if we're in admin context
        const currentUrl = this.router.url;
        if (currentUrl.includes('/admin')) {
          this.router.navigate(['/admin/offers']);
        } else {
          this.router.navigate(['/offeruser/my-offers']);
        }
      },
    });
  }

  private populateFormWithOffer(offer: OfferDetailsDto) {
    // Get governorate IDs from the offer
    const governorateIds = offer.governorates?.map((g) => g.id) || offer.governorateIds || [];
    const cityIds = (offer as any).cityIds || [];

    this.form.patchValue({
      title: offer.title,
      description: offer.description,
      categoryId: offer.categoryId,
      governorateIds: governorateIds,
      cityIds: cityIds,
      merchantName: offer.merchantName,
      merchantContactInfo: offer.merchantContactInfo || '',
      termsAndConditions: offer.termsAndConditions || '',
      originalPrice: offer.originalPrice,
      discountedPrice: offer.discountedPrice,
      minParticipants: offer.minParticipants,
      maxParticipants: offer.maxParticipants || null,
      validFromDate: offer.validFrom.split('T')[0],
      validFromTime: this.formatTimeForInput(new Date(offer.validFrom)),
      validUntilDate: offer.validUntil.split('T')[0],
      validUntilTime: this.formatTimeForInput(new Date(offer.validUntil)),
    });

    // Load cities for selected governorates after setting governorateIds
    if (governorateIds.length > 0) {
      this.loadCitiesForSelectedGovernorates();
    }

    // Set existing image (first one only)
    if (offer.imageUrls && offer.imageUrls.length > 0) {
      this.existingImageUrl.set(offer.imageUrls[0]);
    }
  }

  // File handling methods
  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files) {
      this.addFiles(Array.from(input.files));
    }
    // Reset input to allow selecting same file again
    input.value = '';
  }

  onDragOver(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.dragOver.set(true);
  }

  onDragLeave(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.dragOver.set(false);
  }

  onDrop(event: DragEvent) {
    event.preventDefault();
    event.stopPropagation();
    this.dragOver.set(false);

    if (event.dataTransfer?.files) {
      this.addFiles(Array.from(event.dataTransfer.files));
    }
  }

  private addFiles(files: File[]) {
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (this.hasImage()) {
      this.toastService.warning('Only one image is allowed. Remove the existing image first.');
      return;
    }

    const file = files[0];
    if (!file) return;

    if (!validTypes.includes(file.type)) {
      this.toastService.warning('Invalid file type. Use PNG, JPG, GIF, or WebP');
      return;
    }
    if (file.size > maxSize) {
      this.toastService.warning('File too large. Maximum size is 5MB');
      return;
    }

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      const preview = e.target?.result as string;
      this.imagePreview.set(preview);
    };
    reader.readAsDataURL(file);

    this.selectedFile.set(file);
  }

  removeNewImage() {
    this.selectedFile.set(null);
    this.imagePreview.set(null);
  }

  removeExistingImage() {
    this.existingImageUrl.set(null);
  }

  // Form submission
  async onSubmit() {
    if (this.form.invalid) {
      Object.keys(this.form.controls).forEach((key) => {
        this.form.get(key)?.markAsTouched();
      });
      await this.dialog.showWarning(
        'Incomplete Form',
        'Please fill in all required fields before submitting your offer.'
      );
      return;
    }

    // Validate image
    if (!this.hasImage()) {
      await this.dialog.showWarning('Missing Image', 'Please add an image to showcase your offer.');
      return;
    }

    // Validate price logic
    const originalPrice = this.form.get('originalPrice')?.value;
    const discountedPrice = this.form.get('discountedPrice')?.value;
    if (discountedPrice && originalPrice && discountedPrice > originalPrice) {
      await this.dialog.showWarning(
        'Invalid Pricing',
        'The group buy price cannot be higher than the original price. Please check your pricing.'
      );
      return;
    }

    // Validate dates
    const validFrom = new Date(
      `${this.form.get('validFromDate')?.value}T${this.form.get('validFromTime')?.value}`
    );
    const validUntil = new Date(
      `${this.form.get('validUntilDate')?.value}T${this.form.get('validUntilTime')?.value}`
    );
    if (validUntil <= validFrom) {
      await this.dialog.showWarning(
        'Invalid Dates',
        'The end date must be after the start date. Please adjust your offer duration.'
      );
      return;
    }

    this.loading.set(true);

    if (this.isEditMode()) {
      this.updateOffer();
    } else {
      this.createOffer();
    }
  }

  private async createOffer() {
    const formValues = this.form.getRawValue();
    const validFromIso = new Date(
      `${formValues.validFromDate}T${formValues.validFromTime}`
    ).toISOString();
    const validUntilIso = new Date(
      `${formValues.validUntilDate}T${formValues.validUntilTime}`
    ).toISOString();

    // If we have a new image, use FormData endpoint
    const file = this.selectedFile();
    if (file) {
      const request: CreateOfferRequest = {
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
        minParticipants: formValues.minParticipants,
        maxParticipants: formValues.maxParticipants || undefined,
      };

      const formData = this.offersService.buildOfferFormData(request, [file]);

      // Debug: Log formData contents
      console.log('📤 Creating offer with data:', request);
      console.log('📤 FormData entries:');
      formData.forEach((value, key) => {
        if (value instanceof File) {
          console.log(`  ${key}: [File] ${value.name} (${value.size} bytes)`);
        } else {
          console.log(`  ${key}: ${value}`);
        }
      });

      this.offersService.createOfferWithImages(formData).subscribe({
        next: (offer) => {
          this.loading.set(false);
          console.log('✅ Offer created successfully:', offer);
          this.toastService.success('Offer created successfully!');
          this.offerCreated.emit(offer);
          this.resetAndClose();
        },
        error: async (err) => {
          this.loading.set(false);
          console.error('❌ Failed to create offer:', err);
          console.error('❌ Error status:', err.status);
          console.error('❌ Error body:', err.error);

          if (await this.handleSuspension(err)) {
            return;
          }
          const notice = this.friendlyErrors.present(err, {
            action: 'create this offer',
            entity: 'offer',
            fallbackMessage: "We couldn't create this offer right now. Please try again.",
            showToast: false,
          });

          // Show error in dialog instead of toast
          if (notice.isRateLimited) {
            await this.dialog.showWarning('Rate Limit Reached', notice.message);
          } else if (notice.isValidation) {
            this.form.markAllAsTouched();
            await this.dialog.showWarning('Validation Error', notice.message);
          } else {
            await this.dialog.showError('Failed to Create Offer', notice.message);
          }
        },
      });
    } else {
      // No image - use JSON endpoint (this shouldn't happen based on our validation)
      await this.dialog.showWarning('Missing Image', 'Please add an image to your offer.');
      this.loading.set(false);
    }
  }

  private async updateOffer() {
    if (!this.offerId) return;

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
      imageUrls: this.existingImageUrl() ? [this.existingImageUrl()!] : [], // Keep existing image
      minParticipants: formValues.minParticipants,
      maxParticipants: formValues.maxParticipants || undefined,
    };

    // Note: For now, updates use JSON. If backend supports FormData for update,
    // we'd need to handle new images separately or combine them

    this.offersService.updateOffer(this.offerId, request).subscribe({
      next: (offer) => {
        this.loading.set(false);
        this.toastService.success('Offer updated successfully! Status reset to Pending Approval.');
        this.offerUpdated.emit(offer);
        this.resetAndClose();
      },
      error: async (err) => {
        this.loading.set(false);
        console.error('Failed to update offer:', err);
        if (await this.handleSuspension(err)) {
          return;
        }
        const notice = this.friendlyErrors.present(err, {
          action: 'update this offer',
          entity: 'offer',
          fallbackMessage: "We couldn't update this offer right now. Please try again.",
          showToast: false,
        });

        // Show error in dialog
        if (notice.isRateLimited) {
          await this.dialog.showWarning('Rate Limit Reached', notice.message);
        } else if (notice.isValidation) {
          this.form.markAllAsTouched();
          await this.dialog.showWarning('Validation Error', notice.message);
        } else {
          await this.dialog.showError('Failed to Update Offer', notice.message);
        }
      },
    });
  }

  /**
   * Handle suspension responses from backend (e.g., offer creation cooldown or ban)
   */
  private async handleSuspension(err: any): Promise<boolean> {
    const notice = this.suspensionNotice.handleError(err, {
      action: 'create or update offers',
      fallbackMessage:
        'Your ability to manage offers is temporarily suspended. Please reach out to support for assistance.',
      showToast: false,
    });

    if (notice) {
      await this.dialog.showWarning('Action Restricted', notice.message);
    }

    return !!notice;
  }

  private resetAndClose() {
    this.form.reset();
    this.selectedFile.set(null);
    this.imagePreview.set(null);
    this.existingImageUrl.set(null);

    if (this.closeModal.observed) {
      this.closeModal.emit();
    } else {
      // Check if we're in admin context
      const currentUrl = this.router.url;
      if (currentUrl.includes('/admin')) {
        this.router.navigate(['/admin/offers']);
      } else {
        this.router.navigate(['/offeruser/my-offers']);
      }
    }
  }

  // UI Event handlers
  onClose(event: MouseEvent) {
    event.stopPropagation();
    if (this.closeModal.observed) {
      this.closeModal.emit();
    } else {
      // Navigate to my offers page instead of home
      this.router.navigate(['/offeruser/my-offers']);
    }
  }

  onDiscard() {
    this.showConfirmMessage(
      'Discard Changes',
      'Are you sure you want to discard all changes?',
      () => this.resetAndClose()
    );
  }

  toggleGovernorate(govId: number) {
    const current = this.form.get('governorateIds')?.value || [];
    const index = current.indexOf(govId);
    if (index > -1) {
      this.form.patchValue({ governorateIds: current.filter((id) => id !== govId) });
    } else {
      this.form.patchValue({ governorateIds: [...current, govId] });
    }
    this.form.get('governorateIds')?.markAsTouched();

    // Load cities for selected governorates
    this.loadCitiesForSelectedGovernorates();
  }

  isGovernorateSelected(govId: number): boolean {
    const selected = this.form.get('governorateIds')?.value || [];
    return selected.includes(govId);
  }

  toggleCity(cityId: number) {
    const current = this.form.get('cityIds')?.value || [];
    const index = current.indexOf(cityId);
    if (index > -1) {
      this.form.patchValue({ cityIds: current.filter((id) => id !== cityId) });
    } else {
      this.form.patchValue({ cityIds: [...current, cityId] });
    }
    this.form.get('cityIds')?.markAsTouched();
  }

  isCitySelected(cityId: number): boolean {
    const selected = this.form.get('cityIds')?.value || [];
    return selected.includes(cityId);
  }

  // Helper methods
  get titleCharCount(): number {
    return this.form.get('title')?.value?.length || 0;
  }

  get descriptionCharCount(): number {
    return this.form.get('description')?.value?.length || 0;
  }

  showAlertMessage(title: string, message: string) {
    this.messageBoxTitle = title;
    this.messageBoxMessage = message;
    this.messageBoxType = 'alert';
    this.showMessageBox = true;
  }

  showConfirmMessage(title: string, message: string, callback: () => void) {
    this.messageBoxTitle = title;
    this.messageBoxMessage = message;
    this.messageBoxType = 'confirm';
    this.messageBoxCallback = callback;
    this.showMessageBox = true;
  }

  closeMessageBox() {
    this.showMessageBox = false;
    this.messageBoxCallback = null;
  }

  confirmMessageBox() {
    if (this.messageBoxCallback) {
      this.messageBoxCallback();
    }
    this.closeMessageBox();
  }
}
