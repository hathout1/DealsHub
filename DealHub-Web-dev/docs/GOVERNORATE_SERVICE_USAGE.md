# Governorate Service - Usage Examples

## Service Overview

The `GovernorateService` provides typed methods for all Governorate API endpoints with full error handling.

**Base URL:** `https://localhost:7068/api/`

---

## Available Methods

### 1. Get All Governorates

```typescript
getGovernorates(): Observable<Governorate[]>
```

### 2. Get Governorate by ID

```typescript
getGovernorateById(id: number): Observable<Governorate>
```

### 3. Search Governorates

```typescript
searchGovernorates(searchName: string): Observable<Governorate[]>
```

### 4. Get Cities by Governorate ID

```typescript
getCitiesByGovernorateId(governorateId: number): Observable<City[]>
```

### 5. Get City by ID

```typescript
getCityById(cityId: number): Observable<City>
```

---

## Type Definitions

### Governorate Interface

```typescript
export interface Governorate {
  id: number;
  nameEn: string;
  nameAr: string;
  code: string;
}
```

### City Interface

```typescript
export interface City {
  id: number;
  nameEn: string;
  nameAr: string;
  governorateId: number;
}
```

---

## Component Usage Examples

### Example 1: Signup Form with Cascading Dropdowns

```typescript
import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { GovernorateService } from '../../core/services/governorate.service';
import { Governorate } from '../../core/models/governorate.model';
import { City } from '../../core/models/city.model';

@Component({
  selector: 'app-signup',
  templateUrl: './signup.component.html',
})
export class SignupComponent implements OnInit {
  private fb = inject(FormBuilder);
  private governorateService = inject(GovernorateService);

  signupForm!: FormGroup;
  governorates: Governorate[] = [];
  cities: City[] = [];
  loading = false;
  errorMessage: string | null = null;

  ngOnInit(): void {
    this.initForm();
    this.loadGovernorates();
  }

  private initForm(): void {
    this.signupForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(8)]],
      governorateId: [null, Validators.required],
      cityId: [null, Validators.required],
    });

    // Watch governorate changes to load cities
    this.signupForm.get('governorateId')?.valueChanges.subscribe((governorateId) => {
      if (governorateId) {
        this.loadCities(governorateId);
      } else {
        this.cities = [];
        this.signupForm.patchValue({ cityId: null });
      }
    });
  }

  /**
   * Load all governorates on component init
   */
  private loadGovernorates(): void {
    this.loading = true;
    this.errorMessage = null;

    this.governorateService.getGovernorates().subscribe({
      next: (governorates) => {
        this.governorates = governorates;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = error.message;
        this.loading = false;
        console.error('Failed to load governorates:', error);
      },
    });
  }

  /**
   * Load cities when governorate is selected
   */
  private loadCities(governorateId: number): void {
    this.loading = true;
    this.cities = [];
    this.signupForm.patchValue({ cityId: null });

    this.governorateService.getCitiesByGovernorateId(governorateId).subscribe({
      next: (cities) => {
        this.cities = cities;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = error.message;
        this.loading = false;
        console.error('Failed to load cities:', error);
      },
    });
  }

  /**
   * Submit signup form
   */
  onSubmit(): void {
    if (this.signupForm.invalid) {
      Object.keys(this.signupForm.controls).forEach((key) => {
        this.signupForm.get(key)?.markAsTouched();
      });
      return;
    }

    const formData = this.signupForm.getRawValue();
    console.log('Signup data:', formData);
    // Call your signup API here
  }
}
```

---

### Example 2: Search Governorates with Autocomplete

```typescript
import { Component, inject } from '@angular/core';
import { FormControl } from '@angular/forms';
import { GovernorateService } from '../../core/services/governorate.service';
import { Governorate } from '../../core/models/governorate.model';
import { debounceTime, distinctUntilChanged, switchMap, catchError } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-governorate-search',
  template: `
    <input
      type="text"
      [formControl]="searchControl"
      placeholder="Search governorate..."
      class="form-input"
    />

    <div *ngIf="loading" class="loading-spinner">Searching...</div>

    <div *ngIf="errorMessage" class="error-message">
      {{ errorMessage }}
    </div>

    <ul class="search-results">
      <li *ngFor="let gov of searchResults" (click)="selectGovernorate(gov)">
        {{ gov.nameEn }} ({{ gov.nameAr }})
      </li>
    </ul>
  `,
})
export class GovernorateSearchComponent {
  private governorateService = inject(GovernorateService);

  searchControl = new FormControl('');
  searchResults: Governorate[] = [];
  loading = false;
  errorMessage: string | null = null;

  constructor() {
    // Setup search with debounce
    this.searchControl.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((searchTerm) => {
          if (!searchTerm || searchTerm.length < 2) {
            return of([]);
          }

          this.loading = true;
          this.errorMessage = null;

          return this.governorateService.searchGovernorates(searchTerm).pipe(
            catchError((error) => {
              this.errorMessage = error.message;
              return of([]);
            })
          );
        })
      )
      .subscribe({
        next: (results) => {
          this.searchResults = results;
          this.loading = false;
        },
      });
  }

  selectGovernorate(governorate: Governorate): void {
    console.log('Selected governorate:', governorate);
    // Handle selection logic here
  }
}
```

---

### Example 3: Display Single Governorate Details

```typescript
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { GovernorateService } from '../../core/services/governorate.service';
import { Governorate } from '../../core/models/governorate.model';
import { City } from '../../core/models/city.model';

@Component({
  selector: 'app-governorate-details',
  template: `
    <div *ngIf="loading" class="loading">Loading...</div>

    <div *ngIf="errorMessage" class="error">{{ errorMessage }}</div>

    <div *ngIf="governorate" class="governorate-details">
      <h2>{{ governorate.nameEn }}</h2>
      <p>Arabic Name: {{ governorate.nameAr }}</p>
      <p>Code: {{ governorate.code }}</p>

      <h3>Cities ({{ cities.length }})</h3>
      <ul>
        <li *ngFor="let city of cities">{{ city.nameEn }} ({{ city.nameAr }})</li>
      </ul>
    </div>
  `,
})
export class GovernorateDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private governorateService = inject(GovernorateService);

  governorate: Governorate | null = null;
  cities: City[] = [];
  loading = false;
  errorMessage: string | null = null;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.loadGovernorateDetails(id);
    }
  }

  private loadGovernorateDetails(id: number): void {
    this.loading = true;
    this.errorMessage = null;

    // Load governorate and its cities in parallel
    this.governorateService.getGovernorateById(id).subscribe({
      next: (governorate) => {
        this.governorate = governorate;
        this.loadCities(id);
      },
      error: (error) => {
        this.errorMessage = error.message;
        this.loading = false;
      },
    });
  }

  private loadCities(governorateId: number): void {
    this.governorateService.getCitiesByGovernorateId(governorateId).subscribe({
      next: (cities) => {
        this.cities = cities;
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = error.message;
        this.loading = false;
      },
    });
  }
}
```

---

### Example 4: Get City Details by ID

```typescript
import { Component, OnInit, inject } from '@angular/core';
import { GovernorateService } from '../../core/services/governorate.service';
import { City } from '../../core/models/city.model';

@Component({
  selector: 'app-city-details',
  template: `
    <div *ngIf="city">
      <h3>{{ city.nameEn }}</h3>
      <p>Arabic: {{ city.nameAr }}</p>
      <p>Governorate ID: {{ city.governorateId }}</p>
    </div>
  `,
})
export class CityDetailsComponent implements OnInit {
  private governorateService = inject(GovernorateService);

  city: City | null = null;

  ngOnInit(): void {
    this.loadCity(5); // Example city ID
  }

  private loadCity(cityId: number): void {
    this.governorateService.getCityById(cityId).subscribe({
      next: (city) => {
        this.city = city;
      },
      error: (error) => {
        console.error('Failed to load city:', error);
      },
    });
  }
}
```

---

## HTML Template Example (Signup Form)

```html
<form [formGroup]="signupForm" (ngSubmit)="onSubmit()">
  <!-- Name Fields -->
  <div class="form-group">
    <label>First Name</label>
    <input type="text" formControlName="firstName" class="form-control" />
    <span
      *ngIf="signupForm.get('firstName')?.invalid && signupForm.get('firstName')?.touched"
      class="error"
    >
      First name is required
    </span>
  </div>

  <div class="form-group">
    <label>Last Name</label>
    <input type="text" formControlName="lastName" class="form-control" />
    <span
      *ngIf="signupForm.get('lastName')?.invalid && signupForm.get('lastName')?.touched"
      class="error"
    >
      Last name is required
    </span>
  </div>

  <!-- Email & Password -->
  <div class="form-group">
    <label>Email</label>
    <input type="email" formControlName="email" class="form-control" />
    <span
      *ngIf="signupForm.get('email')?.invalid && signupForm.get('email')?.touched"
      class="error"
    >
      Valid email is required
    </span>
  </div>

  <div class="form-group">
    <label>Password</label>
    <input type="password" formControlName="password" class="form-control" />
    <span
      *ngIf="signupForm.get('password')?.invalid && signupForm.get('password')?.touched"
      class="error"
    >
      Password must be at least 8 characters
    </span>
  </div>

  <!-- Governorate Dropdown -->
  <div class="form-group">
    <label>Governorate *</label>
    <select formControlName="governorateId" class="form-control">
      <option [value]="null">Select governorate</option>
      <option *ngFor="let gov of governorates" [value]="gov.id">{{ gov.nameEn }}</option>
    </select>
    <span
      *ngIf="signupForm.get('governorateId')?.invalid && signupForm.get('governorateId')?.touched"
      class="error"
    >
      Governorate is required
    </span>
  </div>

  <!-- City Dropdown (Cascading) -->
  <div class="form-group">
    <label>City *</label>
    <select
      formControlName="cityId"
      class="form-control"
      [disabled]="!signupForm.get('governorateId')?.value || cities.length === 0"
    >
      <option [value]="null">
        {{ cities.length === 0 ? 'Select governorate first' : 'Select city' }}
      </option>
      <option *ngFor="let city of cities" [value]="city.id">{{ city.nameEn }}</option>
    </select>
    <span
      *ngIf="signupForm.get('cityId')?.invalid && signupForm.get('cityId')?.touched"
      class="error"
    >
      City is required
    </span>
  </div>

  <!-- Loading & Error States -->
  <div *ngIf="loading" class="loading-indicator">Loading...</div>
  <div *ngIf="errorMessage" class="error-message">{{ errorMessage }}</div>

  <!-- Submit Button -->
  <button type="submit" [disabled]="signupForm.invalid || loading" class="btn-primary">
    Sign Up
  </button>
</form>
```

---

## Error Handling

The service automatically handles errors with retry logic (1 retry) and provides meaningful error messages:

- **400:** Bad request
- **404:** Resource not found
- **500:** Server error
- **Network errors:** Network connectivity issues

Example error handling in component:

```typescript
this.governorateService.getGovernorates().subscribe({
  next: (data) => {
    // Success handling
    this.governorates = data;
  },
  error: (error: Error) => {
    // Error handling
    this.errorMessage = error.message;
    console.error('Error:', error);
  },
});
```

---

## Best Practices

1. **Unsubscribe:** Use `takeUntil` or `async` pipe to prevent memory leaks
2. **Loading States:** Always show loading indicators during API calls
3. **Error Messages:** Display user-friendly error messages
4. **Cascading Dropdowns:** Reset dependent fields when parent changes
5. **Validation:** Use Angular's built-in validators
6. **Type Safety:** Leverage TypeScript interfaces for all data

---

## Testing

```typescript
import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { GovernorateService } from './governorate.service';
import { Governorate } from '../models/governorate.model';

describe('GovernorateService', () => {
  let service: GovernorateService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [GovernorateService],
    });

    service = TestBed.inject(GovernorateService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should fetch governorates', () => {
    const mockGovernorates: Governorate[] = [
      { id: 1, nameEn: 'Cairo', nameAr: 'القاهرة', code: 'C' },
    ];

    service.getGovernorates().subscribe((governorates) => {
      expect(governorates).toEqual(mockGovernorates);
    });

    const req = httpMock.expectOne('https://localhost:7068/api/Governorates');
    expect(req.request.method).toBe('GET');
    req.flush(mockGovernorates);
  });
});
```

---

**Last Updated:** December 1, 2025  
**Status:** ✅ Production Ready
