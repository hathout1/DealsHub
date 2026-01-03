import { Component, OnInit, signal, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { HubService } from '../../../core/services/hub.service';
import { FeedService } from '../../../core/services/feed.service';
import { CreateHubDto } from '../../../core/models/hub.models';
import { ConfirmDialogService } from '../../../shared/services/confirm-dialog.service';
import { SuspensionNoticeService } from '../../../shared/services/suspension-notice.service';
import { FriendlyErrorService } from '../../../shared/services/friendly-error.service';
import { GovernorateService } from '../../../core/services/governorate.service';

/**
 * Hub Create Component
 * Form for creating new hubs with offer selection, location, date, and privacy settings
 */
@Component({
  selector: 'app-hub-create',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './hub-create.component.html',
  styleUrls: ['./hub-create.component.scss'],
})
export class HubCreateComponent implements OnInit {
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private hubService = inject(HubService);
  private feedService = inject(FeedService);
  private governorateService = inject(GovernorateService);
  private dialog = inject(ConfirmDialogService);
  private suspensionNotice = inject(SuspensionNoticeService);
  private friendlyErrors = inject(FriendlyErrorService);
  private router = inject(Router);

  // Form
  createForm!: FormGroup;
  isSubmitting = signal(false);

  // Rate limiting
  rateLimitError = signal<string | null>(null);
  nextAvailableTime = signal<Date | null>(null);
  timeUntilNextHub = signal<string>('');

  // Dropdown data
  governorates = signal<any[]>([]);
  cities = signal<any[]>([]);
  offers = signal<any[]>([]);

  // Loading states
  isLoadingGovernorates = signal(false);
  isLoadingCities = signal(false);
  isLoadingOffers = signal(false);

  // Computed
  selectedGovernorateId = computed(() => this.createForm?.get('governorateId')?.value);

  ngOnInit() {
    this.initForm();
    this.loadGovernorates();
    this.loadUserOffers();
    this.watchGovernorateChanges();
    this.handleQueryParams();
  }

  /**
   * Handle query params (e.g., offerId from Offer Hubs page)
   */
  private handleQueryParams() {
    this.route.queryParams.subscribe((params) => {
      if (params['offerId']) {
        const offerId = parseInt(params['offerId'], 10);
        if (!isNaN(offerId)) {
          this.createForm.patchValue({ offerId });
        }
      }
    });
  }

  /**
   * Initialize form
   */
  private initForm() {
    this.createForm = this.fb.group({
      offerId: ['', Validators.required],
      title: ['', [Validators.required, Validators.maxLength(100)]],
      governorateId: ['', Validators.required],
      cityId: [{ value: '', disabled: true }],
      maxParticipants: [10, [Validators.required, Validators.min(2), Validators.max(50)]],
      isPrivate: [false],
      meetupDate: [''],
      meetupLocation: ['', Validators.maxLength(200)],
      notes: ['', Validators.maxLength(500)],
    });
  }

  /**
   * Load governorates
   */
  private loadGovernorates() {
    this.isLoadingGovernorates.set(true);
    this.governorateService.getGovernorates().subscribe({
      next: (governorates: any) => {
        this.governorates.set(governorates);
        this.isLoadingGovernorates.set(false);
      },
      error: (err: any) => {
        console.error('Failed to load governorates:', err);
        this.friendlyErrors.present(err, {
          action: 'load the governorate list',
          entity: 'governorates list',
          fallbackMessage: "We couldn't load the governorates right now. Please try again.",
        });
        this.isLoadingGovernorates.set(false);
      },
    });
  }

  /**
   * Load ALL active offers (not just user's offers)
   * Users can create hubs for any active offer
   */
  private loadUserOffers() {
    this.isLoadingOffers.set(true);
    this.feedService.getFeed({ pageSize: 100 }).subscribe({
      next: (response) => {
        // Map feed offers to dropdown format
        this.offers.set(
          response.items?.map((o: any) => ({
            id: o.id,
            title: o.title,
          })) || []
        );
        this.isLoadingOffers.set(false);
      },
      error: (err: any) => {
        console.error('Failed to load offers:', err);
        this.friendlyErrors.present(err, {
          action: 'load the offers list',
          entity: 'offers list',
          fallbackMessage: "We couldn't load the available offers right now. Please try again.",
        });
        this.isLoadingOffers.set(false);
      },
    });
  }

  /**
   * Watch governorate changes to load cities
   */
  private watchGovernorateChanges() {
    this.createForm.get('governorateId')?.valueChanges.subscribe((governorateId) => {
      if (governorateId) {
        this.createForm.get('cityId')?.enable();
        this.loadCities(governorateId);
      } else {
        this.cities.set([]);
        this.createForm.patchValue({ cityId: '' });
        this.createForm.get('cityId')?.disable();
      }
    });
  }

  /**
   * Load cities for selected governorate
   */
  private loadCities(governorateId: number) {
    this.isLoadingCities.set(true);
    this.governorateService.getCitiesByGovernorateId(governorateId).subscribe({
      next: (cities: any) => {
        this.cities.set(cities);
        this.isLoadingCities.set(false);
      },
      error: (err: any) => {
        console.error('Failed to load cities:', err);
        this.friendlyErrors.present(err, {
          action: 'load cities',
          entity: 'city list',
          fallbackMessage:
            "We couldn't load the cities for that governorate right now. Please try again.",
        });
        this.isLoadingCities.set(false);
      },
    });
  }

  /**
   * Submit form
   */
  async onSubmit() {
    if (this.createForm.invalid) {
      this.markFormGroupTouched(this.createForm);
      return;
    }

    this.isSubmitting.set(true);
    this.rateLimitError.set(null);
    this.nextAvailableTime.set(null);
    this.timeUntilNextHub.set('');
    const formValue = this.createForm.value;

    const dto: CreateHubDto = {
      offerId: formValue.offerId,
      title: formValue.title,
      governorateId: formValue.governorateId,
      maxParticipants: formValue.maxParticipants,
      isPrivate: formValue.isPrivate,
    };

    // Add optional fields only if they have values
    if (formValue.cityId) {
      dto.cityId = formValue.cityId;
    }
    if (formValue.meetupDate) {
      dto.meetupDate = new Date(formValue.meetupDate).toISOString();
    }
    if (formValue.meetupLocation?.trim()) {
      dto.meetupLocation = formValue.meetupLocation.trim();
    }
    if (formValue.notes?.trim()) {
      dto.notes = formValue.notes.trim();
    }

    console.log('📤 Creating hub with DTO:', dto);

    this.hubService.createHub(dto).subscribe({
      next: async (hub) => {
        console.log('✅ Hub created successfully:', hub);
        await this.dialog.showInfo('Success', 'Hub created successfully!');
        this.router.navigate(['/hubs', hub.hubCode]);
      },
      error: async (err) => {
        console.error('❌ Failed to create hub:', err);
        console.error('❌ Error status:', err.status);
        console.error('❌ Error body:', err.error);
        console.error('❌ Full error details:', JSON.stringify(err.error, null, 2));

        if (await this.handleSuspension(err)) {
          this.isSubmitting.set(false);
          return;
        }

        const notice = this.friendlyErrors.present(err, {
          action: 'create this hub',
          entity: 'hub',
          fallbackMessage: "We couldn't create this hub right now. Please try again.",
          showToast: false,
        });

        if (notice.isValidation) {
          this.markFormGroupTouched(this.createForm);
        }

        // Check if error message contains rate limit keywords (even if status is 500)
        const errorMessage =
          err.error?.detail || err.error?.message || err.error?.title || notice.message || '';
        const isRateLimitError =
          notice.isRateLimited ||
          errorMessage.toLowerCase().includes('rate limit') ||
          errorMessage.toLowerCase().includes('24 hours') ||
          errorMessage.toLowerCase().includes('one hub per') ||
          errorMessage.toLowerCase().includes('only create one hub');

        // Show error in dialog instead of toast
        console.log('🔍 Error notice:', notice);
        console.log('🔍 Is rate limited:', notice.isRateLimited);
        console.log('🔍 Is validation:', notice.isValidation);
        console.log('🔍 Error message:', errorMessage);
        console.log('🔍 Detected as rate limit:', isRateLimitError);

        if (isRateLimitError) {
          const displayMessage = errorMessage;
          this.rateLimitError.set(displayMessage);

          // Parse time remaining from message like "Please wait 23 hours and 43 minutes"
          const timeMatch = displayMessage.match(/(\d+)\s+hours?\s+and\s+(\d+)\s+minutes?/i);
          if (timeMatch) {
            const hours = parseInt(timeMatch[1], 10);
            const minutes = parseInt(timeMatch[2], 10);

            // Calculate next available time
            const now = new Date();
            const nextTime = new Date(now.getTime() + hours * 60 * 60 * 1000 + minutes * 60 * 1000);
            this.nextAvailableTime.set(nextTime);
          }

          // Get initial time remaining
          const timeRemaining = this.updateTimeRemaining();
          const customMessage = `You can't create Hub now, you can create one Hub every 24 hours.\nTime Remaining: ${timeRemaining}`;

          console.log('📊 Showing rate limit dialog with message:', customMessage);
          await this.dialog.showWarning('Rate Limit Reached', customMessage);

          // Update countdown every second
          const intervalId = setInterval(() => {
            const remaining = this.updateTimeRemaining();
            if (!remaining) {
              clearInterval(intervalId);
            }
          }, 1000);
        } else if (notice.isValidation) {
          await this.dialog.showWarning('Validation Error', notice.message);
        } else {
          console.log('📊 Showing generic error dialog');
          await this.dialog.showError('Failed to Create Hub', notice.message);
        }

        this.isSubmitting.set(false);
      },
    });
  }

  /**
   * Extract next available time from rate limit error message
   * Example: "Hub creation rate limit exceeded. Free users can create one hub per 24 hours. Next available: 2025-12-04T16:00:00Z"
   */
  private extractNextAvailableTime(message: string) {
    const match = message.match(/Next available:\s*([\d\-T:.Z]+)/);
    if (match && match[1]) {
      const nextTime = new Date(match[1]);
      this.nextAvailableTime.set(nextTime);
      this.updateTimeRemaining();
    }
  }

  /**
   * Handle suspension responses from backend to block hub creation.
   */
  private async handleSuspension(err: any): Promise<boolean> {
    const notice = this.suspensionNotice.handleError(err, {
      action: 'create hubs',
      fallbackMessage:
        'Your ability to create hubs is temporarily suspended. Please contact support for help.',
    });

    if (notice) {
      await this.dialog.showError('Account Suspended', notice.message);
      return true;
    }
    return false;
  }

  /**
   * Calculate and format time remaining until next hub creation
   */
  private updateTimeRemaining(): string {
    const next = this.nextAvailableTime();
    if (!next) return '';

    const now = new Date();
    const diffMs = next.getTime() - now.getTime();

    if (diffMs <= 0) {
      this.timeUntilNextHub.set('You can now create a new hub!');
      this.rateLimitError.set(null);
      return '';
    }

    const hours = Math.floor(diffMs / (1000 * 60 * 60));
    const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diffMs % (1000 * 60)) / 1000);

    // Format as hh:mm:ss
    const formattedTime = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(
      2,
      '0'
    )}:${String(seconds).padStart(2, '0')}`;
    this.timeUntilNextHub.set(formattedTime);
    return formattedTime;
  }

  /**
   * Cancel and go back
   */
  onCancel() {
    this.router.navigate(['/hubs']);
  }

  /**
   * Mark all form fields as touched to show validation errors
   */
  private markFormGroupTouched(formGroup: FormGroup) {
    Object.keys(formGroup.controls).forEach((key) => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  /**
   * Check if field has error
   */
  hasError(fieldName: string, errorType: string): boolean {
    const control = this.createForm.get(fieldName);
    return !!(control?.hasError(errorType) && control?.touched);
  }

  /**
   * Get error message for field
   */
  getErrorMessage(fieldName: string): string {
    const control = this.createForm.get(fieldName);
    if (!control?.errors || !control.touched) return '';

    if (control.hasError('required')) return `${fieldName} is required`;
    if (control.hasError('maxlength')) {
      const maxLength = control.getError('maxlength').requiredLength;
      return `Maximum ${maxLength} characters`;
    }
    if (control.hasError('min')) {
      const min = control.getError('min').min;
      return `Minimum value is ${min}`;
    }
    if (control.hasError('max')) {
      const max = control.getError('max').max;
      return `Maximum value is ${max}`;
    }

    return 'Invalid value';
  }
}
