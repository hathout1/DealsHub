import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { trigger, transition, style, animate, query, stagger } from '@angular/animations';
import { AuthService } from '../../core/services/auth.service';
import { GovernorateService } from '../../core/services/governorate.service';
import { Governorate } from '../../core/models/governorate.model';
import { City } from '../../core/models/city.model';

@Component({
  standalone: true,
  selector: 'dh-register',
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './component.html',
  styleUrls: ['./component.scss'],
  animations: [
    trigger('fadeInUp', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(30px)' }),
        animate('800ms 200ms ease-out', style({ opacity: 1, transform: 'translateY(0)' })),
      ]),
    ]),
    trigger('fadeIn', [
      transition(':enter', [
        style({ opacity: 0 }),
        animate('600ms ease-out', style({ opacity: 1 })),
      ]),
    ]),
    trigger('slideIn', [
      transition(':enter', [
        query(
          '.form-field',
          [
            style({ transform: 'translateX(-30px)', opacity: 0 }),
            stagger(80, [
              animate('400ms ease-out', style({ transform: 'translateX(0)', opacity: 1 })),
            ]),
          ],
          { optional: true }
        ),
      ]),
    ]),
    trigger('buttonPulse', [
      transition(':enter', [
        style({ transform: 'scale(0.9)', opacity: 0 }),
        animate('300ms 400ms ease-out', style({ transform: 'scale(1)', opacity: 1 })),
      ]),
    ]),
  ],
})
export class RegisterComponent implements OnInit {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private router = inject(Router);
  private governorateService = inject(GovernorateService);

  showPassword = false;
  showConfirmPassword = false;
  loading = false;
  loadingGovernorates = false;
  loadingCities = false;
  error: string | null = null;
  success = false;

  selectedFile: File | null = null;
  previewUrl: string | null = null;
  fileError: string | null = null;

  governorates: Governorate[] = [];
  cities: City[] = [];

  form = this.fb.nonNullable.group(
    {
      firstName: [
        '',
        [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(50),
          Validators.pattern(/^[a-zA-Z\s]+$/),
        ],
      ],
      lastName: [
        '',
        [
          Validators.required,
          Validators.minLength(2),
          Validators.maxLength(50),
          Validators.pattern(/^[a-zA-Z\s]+$/),
        ],
      ],
      email: [
        '',
        [
          Validators.required,
          Validators.email,
          Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/),
        ],
      ],
      password: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.pattern(
            /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/
          ),
        ],
      ],
      confirmPassword: ['', [Validators.required]],
      phoneNumber: ['', [Validators.required, Validators.pattern(/^(\+20|0)?1[0125][0-9]{8}$/)]],
      governorateId: [{ value: '', disabled: false }, [Validators.required]],
      cityId: [{ value: '', disabled: true }, [Validators.required]],
      agreeToTerms: [false, [Validators.requiredTrue]],
    },
    {
      validators: this.passwordMatchValidator,
    }
  );

  ngOnInit(): void {
    this.loadGovernorates();
    this.setupGovernorateChangeListener();
  }

  loadGovernorates(): void {
    this.loadingGovernorates = true;
    this.governorateService.getGovernorates().subscribe({
      next: (data) => {
        this.governorates = data;
        this.loadingGovernorates = false;
      },
      error: (err) => {
        console.error('Error loading governorates:', err);
        this.loadingGovernorates = false;
        this.error = 'Failed to load governorates. Please refresh the page.';
      },
    });
  }

  setupGovernorateChangeListener(): void {
    this.form.get('governorateId')?.valueChanges.subscribe((governorateId) => {
      const cityControl = this.form.get('cityId');
      if (governorateId) {
        this.loadCities(+governorateId);
        cityControl?.setValue('');
        cityControl?.enable();
      } else {
        this.cities = [];
        cityControl?.setValue('');
        cityControl?.disable();
      }
    });
  }

  loadCities(governorateId: number): void {
    this.loadingCities = true;
    this.cities = [];
    this.governorateService.getCitiesByGovernorateId(governorateId).subscribe({
      next: (data) => {
        this.cities = data;
        this.loadingCities = false;
      },
      error: (err) => {
        console.error('Error loading cities:', err);
        this.loadingCities = false;
        this.error = 'Failed to load cities. Please try again.';
      },
    });
  }

  passwordMatchValidator(form: any) {
    const password = form.get('password')?.value;
    const confirmPassword = form.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  get passwordsMatch(): boolean {
    return !this.form.hasError('passwordMismatch');
  }

  // Validation error getters
  get firstNameErrors(): string | null {
    const control = this.form.get('firstName');
    if (control?.hasError('required')) return 'First name is required';
    if (control?.hasError('minlength')) return 'First name must be at least 2 characters';
    if (control?.hasError('maxlength')) return 'First name must not exceed 50 characters';
    if (control?.hasError('pattern')) return 'First name can only contain letters and spaces';
    return null;
  }

  get lastNameErrors(): string | null {
    const control = this.form.get('lastName');
    if (control?.hasError('required')) return 'Last name is required';
    if (control?.hasError('minlength')) return 'Last name must be at least 2 characters';
    if (control?.hasError('maxlength')) return 'Last name must not exceed 50 characters';
    if (control?.hasError('pattern')) return 'Last name can only contain letters and spaces';
    return null;
  }

  get emailErrors(): string | null {
    const control = this.form.get('email');
    if (control?.hasError('required')) return 'Email is required';
    if (control?.hasError('email') || control?.hasError('pattern'))
      return 'Please enter a valid email address';
    return null;
  }

  get passwordErrors(): string | null {
    const control = this.form.get('password');
    if (control?.hasError('required')) return 'Password is required';
    if (control?.hasError('minlength')) return 'Password must be at least 8 characters';
    if (control?.hasError('pattern'))
      return 'Password must contain uppercase, lowercase, number and special character';
    return null;
  }

  get phoneErrors(): string | null {
    const control = this.form.get('phoneNumber');
    if (control?.hasError('required')) return 'Phone number is required';
    if (control?.hasError('pattern'))
      return 'Invalid Egyptian phone number (e.g., +201234567890 or 01234567890)';
    return null;
  }

  onFileSelected(event: Event) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      this.fileError = null;

      // Validate file type
      const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
      if (!validTypes.includes(file.type)) {
        this.fileError = 'Only JPEG, PNG, GIF, and WebP images are allowed';
        input.value = '';
        return;
      }

      // Validate file size (5MB)
      const maxSize = 5 * 1024 * 1024;
      if (file.size > maxSize) {
        this.fileError = 'File size must not exceed 5MB';
        input.value = '';
        return;
      }

      this.selectedFile = file;
      const reader = new FileReader();
      reader.onload = (e) => {
        this.previewUrl = e.target?.result as string;
      };
      reader.readAsDataURL(this.selectedFile);
    }
  }

  triggerFileInput() {
    const fileInput = document.getElementById('profilePicture') as HTMLInputElement;
    fileInput?.click();
  }

  submit() {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.loading = true;
    this.error = null;

    const formValues = this.form.getRawValue();

    // If profile photo is uploaded, use registerWithPhoto endpoint
    if (this.selectedFile) {
      const formData = new FormData();
      formData.append('firstName', formValues.firstName);
      formData.append('lastName', formValues.lastName);
      formData.append('email', formValues.email);
      formData.append('password', formValues.password);
      formData.append('confirmPassword', formValues.confirmPassword);
      if (formValues.phoneNumber) {
        formData.append('phoneNumber', formValues.phoneNumber);
      }
      if (formValues.governorateId) {
        formData.append('governorateId', formValues.governorateId.toString());
      }
      if (formValues.cityId) {
        formData.append('cityId', formValues.cityId.toString());
      }
      formData.append('profilePhoto', this.selectedFile);

      this.authService.registerWithPhoto(formData).subscribe({
        next: () => {
          this.loading = false;
          this.success = true;
          setTimeout(() => {
            this.router.navigate(['/auth/login']);
          }, 1500);
        },
        error: (err: any) => {
          this.loading = false;
          this.error =
            err?.error?.message || err?.message || 'Registration failed. Please try again.';
        },
      });
    } else {
      // No profile photo, use standard register endpoint
      const registerDto: any = {
        firstName: formValues.firstName,
        lastName: formValues.lastName,
        email: formValues.email,
        password: formValues.password,
        confirmPassword: formValues.confirmPassword,
      };

      if (formValues.phoneNumber) {
        registerDto.phoneNumber = formValues.phoneNumber;
      }
      if (formValues.governorateId) {
        registerDto.governorateId = +formValues.governorateId;
      }
      if (formValues.cityId) {
        registerDto.cityId = +formValues.cityId;
      }

      this.authService.register(registerDto).subscribe({
        next: () => {
          this.loading = false;
          this.success = true;
          setTimeout(() => {
            this.router.navigate(['/auth/login']);
          }, 1500);
        },
        error: (err: any) => {
          this.loading = false;
          this.error =
            err?.error?.message || err?.message || 'Registration failed. Please try again.';
        },
      });
    }
  }
}
