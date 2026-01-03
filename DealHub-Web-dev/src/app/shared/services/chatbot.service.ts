import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface ChatQueryRequest {
  message: string;
  language?: 'ar' | 'en';
  limit?: number;
  filters?: {
    city?: string;
    governorate?: string;
  };
  sessionId?: string;
}

export interface OfferSummary {
  id: number;
  title: string;
  description?: string;
  discountPercentage?: number;
  originalPrice?: number;
  discountedPrice?: number;
  category?: string;
  merchantName?: string;
  governorate?: string;
  city: string;
  imageUrl: string;
  expiresAt?: string;
  activeHubsCount?: number;
  totalParticipantsCount?: number;
  isTrending?: boolean;
}

export interface ChatStatistics {
  totalCount: number;
  byCity: Record<string, number>;
  byGovernorate: Record<string, number>;
}

export interface ChatQueryResponse {
  message: string;
  offers: OfferSummary[];
  statistics: ChatStatistics;
  suggestions: string[];
  sessionId?: string;
  detectedIntent?: string;
  entities?: Record<string, unknown>;
  confidence?: number;
}

export interface ChatHistoryItem {
  id: number;
  message?: string;
  response?: string;
  userMessage?: string;
  assistantMessage?: string;
  createdAt: string;
  sessionId?: string;
}

export interface ChatHistoryResponse {
  items: ChatHistoryItem[];
  pageNumber: number;
  pageSize: number;
  totalPages?: number;
  totalCount?: number;
  hasPreviousPage?: boolean;
  hasNextPage?: boolean;
}

export interface ReindexResponse {
  status: string;
}

@Injectable({ providedIn: 'root' })
export class ChatbotService {
  private readonly baseUrl = `${environment.apiUrl}/chatbot`;

  constructor(private http: HttpClient) {}

  welcome(language: 'ar' | 'en' = 'ar', sessionId?: string): Observable<ChatQueryResponse> {
    const params: Record<string, string> = { language };
    if (sessionId) params['sessionId'] = sessionId;

    return this.http.get<ChatQueryResponse>(`${this.baseUrl}/welcome`, { params });
  }

  query(payload: ChatQueryRequest): Observable<ChatQueryResponse> {
    return this.http.post<ChatQueryResponse>(`${this.baseUrl}/query`, payload);
  }

  history(pageNumber = 1, pageSize = 10, sessionId?: string): Observable<ChatHistoryResponse> {
    const params: Record<string, string | number> = { pageNumber, pageSize };
    if (sessionId) params['sessionId'] = sessionId;

    return this.http.get<ChatHistoryResponse>(`${this.baseUrl}/history`, { params });
  }

  reindexOffers(): Observable<ReindexResponse> {
    return this.http.post<ReindexResponse>(`${environment.apiUrl}/admin/chatbot/reindex-offers`, {});
  }

}
