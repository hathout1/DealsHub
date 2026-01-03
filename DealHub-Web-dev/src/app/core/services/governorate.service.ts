import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, retry } from 'rxjs/operators';
import { Governorate } from '../models/governorate.model';
import { City } from '../models/city.model';
import { environment } from '../../../environments/environment';

/**
 * Service for managing Governorates and Cities API endpoints
 */
@Injectable({ providedIn: 'root' })
export class GovernorateService {
  private readonly baseUrl = `${environment.apiUrl}/governorates`;
  constructor(private http: HttpClient) {}

  /**
   * Get all governorates
   * GET /api/Governorates
   */
  getGovernorates(): Observable<Governorate[]> {
    return this.http.get<Governorate[]>(this.baseUrl).pipe(retry(1), catchError(this.handleError));
  }

  /**
   * Get a single governorate by ID
   * GET /api/Governorates/{id}
   */
  getGovernorateById(id: number): Observable<Governorate> {
    return this.http
      .get<Governorate>(`${this.baseUrl}/${id}`)
      .pipe(retry(1), catchError(this.handleError));
  }

  /**
   * Search governorates by name
   * GET /api/Governorates/search?q={searchname}
   */
  searchGovernorates(searchName: string): Observable<Governorate[]> {
    return this.http
      .get<Governorate[]>(`${this.baseUrl}/search?q=${encodeURIComponent(searchName)}`)
      .pipe(retry(1), catchError(this.handleError));
  }

  /**
   * Get all cities for a specific governorate
   * GET /api/Governorates/{id}/cities
   */
  getCitiesByGovernorateId(governorateId: number): Observable<City[]> {
    return this.http
      .get<City[]>(`${this.baseUrl}/${governorateId}/cities`)
      .pipe(retry(1), catchError(this.handleError));
  }

  /**
   * Get a single city by ID
   * GET /api/Governorates/cities/{cityId}
   */
  getCityById(cityId: number): Observable<City> {
    return this.http
      .get<City>(`${this.baseUrl}/cities/${cityId}`)
      .pipe(retry(1), catchError(this.handleError));
  }

  /**
   * Handle HTTP errors
   */
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An error occurred';

    if (error.error instanceof ErrorEvent) {
      errorMessage = `Network error: ${error.error.message}`;
    } else {
      switch (error.status) {
        case 400:
          errorMessage = 'Bad request. Please check your input.';
          break;
        case 404:
          errorMessage = 'Resource not found.';
          break;
        case 500:
          errorMessage = 'Server error. Please try again later.';
          break;
        default:
          errorMessage = `Error ${error.status}`;
      }
    }

    console.error('[GovernorateService]', errorMessage, error.status);
    return throwError(() => new Error(errorMessage));
  }
}
