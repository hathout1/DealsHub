import { Component, OnInit, signal, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { UserService } from '../../core/services/user.service';
import { UserProfileDto } from '../../core/models/user.dto';
import { SessionStore } from '../../core/state/session.store';
import { AppUser } from '../../core/services/token.service';
import { GovernorateService } from '../../core/services/governorate.service';

interface Governorate {
  id: number;
  name: string;
}

interface City {
  id: number;
  name: string;
  governorateId: number;
}

@Component({
  selector: 'app-update-profile',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './component.html',
  styleUrls: ['./component.scss'],
})
export class UpdateProfileComponent implements OnInit {
  private fb = inject(FormBuilder);
  private userService = inject(UserService);
  private router = inject(Router);
  private cdr = inject(ChangeDetectorRef);
  private session = inject(SessionStore);
  private governorateService = inject(GovernorateService);

  form!: FormGroup;
  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);

  userProfile = signal<UserProfileDto | null>(null);
  governorates = signal<Governorate[]>([]);
  cities = signal<City[]>([]);

  selectedImageFile: File | null = null;
  imagePreview = signal<string | null>(null);

  ngOnInit(): void {
    this.initForm();
    this.loadProfile();
    this.loadGovernorates();
  }

  private initForm(): void {
    this.form = this.fb.group({
      email: ['', [Validators.email]],
      firstName: [''],
      lastName: [''],
      phoneNumber: ['', [Validators.pattern(/^[0-9]{10,15}$/)]],
      governorateId: [null],
      cityId: [null],
      bio: [''],
    });

    // Watch for governorate changes to load cities
    this.form.get('governorateId')?.valueChanges.subscribe((govId) => {
      if (govId) {
        this.loadCities(govId);
        this.form.patchValue({ cityId: null });
      } else {
        this.cities.set([]);
      }
    });
  }

  private loadProfile(): void {
    this.loading.set(true);
    this.error.set(null);

    this.userService.getProfile().subscribe({
      next: (profile) => {
        this.userProfile.set(profile);
        this.form.patchValue({
          email: profile.email,
          firstName: profile.firstName,
          lastName: profile.lastName,
          phoneNumber: profile.phoneNumber,
          governorateId: profile.governorateId,
          cityId: profile.cityId,
          bio: profile.bio || '',
        });

        if (profile.profilePhotoUrl) {
          this.imagePreview.set(profile.profilePhotoUrl);
        }

        this.loading.set(false);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to load profile:', err);

        // Use mock data as fallback for development
        const mockProfile: UserProfileDto = {
          id: 1,
          email: 'user@example.com',
          firstName: 'John',
          lastName: 'Doe',
          fullName: 'John Doe',
          phoneNumber: '01234567890',
          governorateId: 1,
          governorateName: 'Cairo',
          cityId: 1,
          cityName: 'Nasr City',
          profilePhotoUrl: '',
          role: 'User',
          emailConfirmed: false,
          bio: '',
          hubsCount: 5,
          offersCount: 3,
          createdAt: new Date().toISOString(),
        };

        this.userProfile.set(mockProfile);
        this.form.patchValue({
          email: mockProfile.email,
          firstName: mockProfile.firstName,
          lastName: mockProfile.lastName,
          phoneNumber: mockProfile.phoneNumber,
          governorateId: mockProfile.governorateId,
          cityId: mockProfile.cityId,
          bio: mockProfile.bio || '',
        });

        this.loading.set(false);
        this.cdr.detectChanges();
      },
    });
  }

  private loadGovernorates(): void {
    this.governorates.set([]);
    this.governorateService.getGovernorates().subscribe({
      next: (items) => {
        const mapped = (items || []).map((gov) => ({
          id: gov.id,
          name: gov.nameEn || gov.nameAr || gov.code,
        }));
        this.governorates.set(mapped);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to load governorates:', err);
        this.error.set('Unable to load governorates. Please try again later.');
        this.cdr.detectChanges();
      },
    });
  }

  private loadCities(governorateId: number): void {
    this.cities.set([]);
    this.governorateService.getCitiesByGovernorateId(governorateId).subscribe({
      next: (items) => {
        const mapped = (items || []).map((city) => ({
          id: city.id,
          name: city.nameEn || city.nameAr,
          governorateId: city.governorateId,
        }));
        this.cities.set(mapped);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(`Failed to load cities for governorate ${governorateId}:`, err);
        this.error.set('Unable to load cities. Please try again later.');
        this.cdr.detectChanges();
      },
    });
  }

  onImageSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];

      // Validate file type
      if (!file.type.startsWith('image/')) {
        this.error.set('Please select a valid image file.');
        this.cdr.detectChanges();
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.error.set('Image size must be less than 5MB.');
        this.cdr.detectChanges();
        return;
      }

      // Show preview immediately before upload
      this.selectedImageFile = file;
      const reader = new FileReader();
      reader.onload = () => {
        this.imagePreview.set(reader.result as string);
        this.cdr.detectChanges();
      };
      reader.readAsDataURL(file);

      // Upload immediately
      this.uploadPhoto(file);
    }

    // Allow selecting the same file again
    if (input) {
      input.value = '';
    }
  }

  removeImage(): void {
    this.loading.set(true);
    this.error.set(null);

    this.userService.deleteProfilePhoto().subscribe({
      next: () => {
        this.selectedImageFile = null;
        this.imagePreview.set(null);
        this.success.set('Profile photo removed successfully!');
        this.loading.set(false);

        // Update user profile
        const currentProfile = this.userProfile();
        if (currentProfile) {
          this.userProfile.set({
            ...currentProfile,
            profilePhotoUrl: '',
          });
          this.updateSessionUser(this.userProfile());
        }

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Failed to delete profile photo:', err);
        this.error.set('Failed to remove profile photo. Please try again.');
        this.loading.set(false);
        this.cdr.detectChanges();
      },
    });
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Please correct the validation errors.');
      this.cdr.detectChanges();
      return;
    }

    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);

    // Update profile (photo is handled separately by upload button)
    const formData = this.form.value;

    this.userService.updateProfile(formData).subscribe({
      next: (updatedProfile) => {
        this.success.set('Profile updated successfully!');
        this.userProfile.set(updatedProfile);
        this.updateSessionUser(updatedProfile);
        this.loading.set(false);
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Profile update error:', err);
        const errorMessage = err.error?.message || 'Failed to update profile. Please try again.';
        this.error.set(errorMessage);
        this.loading.set(false);
        this.cdr.detectChanges();
      },
    });
  }

  private uploadPhoto(file: File): void {
    this.loading.set(true);
    this.error.set(null);

    this.userService.updateProfilePhoto(file).subscribe({
      next: (response: { profilePhotoUrl: string }) => {
        this.imagePreview.set(response.profilePhotoUrl);
        this.selectedImageFile = null;
        this.success.set('Profile photo uploaded successfully!');
        this.loading.set(false);

        // Update user profile
        const currentProfile = this.userProfile();
        if (currentProfile) {
          this.userProfile.set({
            ...currentProfile,
            profilePhotoUrl: response.profilePhotoUrl,
          });
          this.updateSessionUser(this.userProfile());
        }

        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error('Photo upload error:', err);
        const errorMessage = err.error?.message || 'Failed to upload photo. Please try again.';
        this.error.set(errorMessage);
        this.loading.set(false);
        this.selectedImageFile = null;
        this.cdr.detectChanges();
      },
    });
  }

  private updateSessionUser(profile: UserProfileDto | null): void {
    if (!profile) return;
    const fullName =
      profile.fullName || `${profile.firstName || ''} ${profile.lastName || ''}`.trim();
    const sessionUser: AppUser = {
      id: String(profile.id),
      email: profile.email,
      name: fullName || profile.email,
      firstName: profile.firstName,
      lastName: profile.lastName,
      fullName: profile.fullName,
      profilePhotoUrl: profile.profilePhotoUrl,
      roles: profile.role ? [profile.role] : undefined,
    };
    this.session.setUser(sessionUser);
  }

  cancel(): void {
    this.router.navigate(['/home']);
  }
}
