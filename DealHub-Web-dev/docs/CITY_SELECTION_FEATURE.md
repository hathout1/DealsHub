# City Selection Feature Implementation

## Overview

Added city selection functionality to the Create Offer form, allowing users to specify which cities (within selected governorates) an offer is available in.

## API Endpoint

```
POST https://localhost:7068/api/Offers
```

### Request Body Example

```json
{
  "title": "Test Offer with Multiple Cities",
  "description": "Testing multiple cities",
  "originalPrice": 100,
  "discountedPrice": 75,
  "imageUrls": ["/uploads/offers/offer1.jpg"],
  "categoryId": 1,
  "merchantName": "Test Merchant",
  "merchantContactInfo": "01234567890",
  "termsAndConditions": "Valid for limited time",
  "validFrom": "2025-12-03T00:00:00Z",
  "validUntil": "2025-12-31T23:59:59Z",
  "governorateIds": [1, 2],
  "cityIds": [1, 2, 3]
}
```

## Changes Made

### 1. Component TypeScript (`create-offer/component.ts`)

- ✅ **Imported Services**: Added `GovernorateService` and `City` model
- ✅ **Added Form Field**: `cityIds: [[] as number[], [Validators.required, Validators.minLength(1)]]`
- ✅ **Added Signals**:
  - `cities = signal<City[]>([])` - stores available cities
  - `loadingCities = signal(false)` - loading state
- ✅ **Created Method**: `loadCitiesForSelectedGovernorates()` - fetches cities when governorates change
- ✅ **Added Helper Methods**:
  - `toggleCity(cityId: number)` - select/deselect cities
  - `isCitySelected(cityId: number)` - check if city is selected
- ✅ **Updated Methods**:
  - `toggleGovernorate()` - now triggers city loading
  - `populateFormWithOffer()` - loads cities in edit mode
  - `createOffer()` - includes `cityIds` in request
  - `updateOffer()` - includes `cityIds` in request

### 2. Component Template (`create-offer/component.html`)

Added city selection UI after governorates section:

- ✅ Multi-select city buttons with green styling (to differentiate from blue governorate buttons)
- ✅ Loading spinner while fetching cities
- ✅ Empty state message when no governorates selected
- ✅ Responsive grid layout (3-4 columns)
- ✅ Scrollable container (max-height: 40)
- ✅ Validation error messages

### 3. DTOs (`core/models/offer.dto.ts`)

- ✅ Added `cityIds: number[]` to `CreateOfferRequest`
- ✅ Added `cityIds?: number[]` to `UpdateOfferRequest`

### 4. Offers Service (`features/offers/services/offers.service.ts`)

- ✅ Updated `buildOfferFormData()` to append cityIds to FormData:
  ```typescript
  if (offer.cityIds && offer.cityIds.length > 0) {
    offer.cityIds.forEach((id, index) => {
      formData.append(`CityIds[${index}]`, id.toString());
    });
  }
  ```

## User Flow

1. **Select Governorates** → User clicks blue governorate pills
2. **Cities Load Automatically** → System fetches cities for selected governorates using `forkJoin`
3. **Select Cities** → User clicks green city pills
4. **Form Validation** → Requires at least one governorate AND one city
5. **Submit** → `cityIds` array sent to backend with other offer data

## Features

### Smart City Management

- **Automatic Loading**: Cities load immediately when governorates are selected/deselected
- **Validation**: Clears invalid city selections when governorates change
- **Loading States**: Shows spinner while fetching cities from API
- **Empty States**: Helpful message when no governorates selected

### UI/UX Enhancements

- **Color Coding**:
  - 🔵 Blue = Governorates
  - 🟢 Green = Cities
- **Scrollable Lists**: Both governorate and city sections scroll independently
- **Responsive**: Works on mobile (3 columns) and desktop (4 columns)
- **Tooltips**: City names shown on hover (nameEn field)

### Edit Mode Support

- Loads existing `cityIds` when editing an offer
- Automatically fetches cities for pre-selected governorates
- Validates cities still match selected governorates

## Technical Details

### Dependencies

```typescript
import { forkJoin } from 'rxjs';
import { GovernorateService } from '../../core/services/governorate.service';
import { City } from '../../core/models/city.model';
```

### API Calls

- `GET /Governorates/{id}/cities` - Fetches cities for a specific governorate
- Multiple requests combined using `forkJoin` for efficiency

### Form Structure

```typescript
form = this.fb.nonNullable.group({
  // ... other fields
  governorateIds: [[] as number[], [Validators.required, Validators.minLength(1)]],
  cityIds: [[] as number[], [Validators.required, Validators.minLength(1)]],
});
```

### FormData Submission

```typescript
// Governorates
offer.governorateIds.forEach((id, index) => {
  formData.append(`GovernorateIds[${index}]`, id.toString());
});

// Cities
offer.cityIds.forEach((id, index) => {
  formData.append(`CityIds[${index}]`, id.toString());
});
```

## Testing

### Build Status

✅ **Build Successful** - No TypeScript errors
✅ **Dev Server Running** - http://localhost:4200/

### Test Scenarios

1. ✅ Create new offer with cities
2. ✅ Edit existing offer with cities
3. ✅ Change governorates (cities update automatically)
4. ✅ Validation (both fields required)
5. ✅ Multi-selection (multiple governorates → multiple cities)

## Files Modified

1. `src/app/components/create-offer/component.ts` - Logic implementation
2. `src/app/components/create-offer/component.html` - UI implementation
3. `src/app/core/models/offer.dto.ts` - Added cityIds to DTOs
4. `src/app/features/offers/services/offers.service.ts` - Added cityIds to FormData

## Next Steps (Optional)

- [ ] Add city names to offer display pages
- [ ] Add city filter to offer search/list pages
- [ ] Show selected cities in offer preview/details
- [ ] Add city-based offer recommendations

---

**Implementation Date**: December 3, 2025  
**Status**: ✅ Complete and Tested
