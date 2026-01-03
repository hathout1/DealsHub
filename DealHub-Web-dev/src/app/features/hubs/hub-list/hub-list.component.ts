import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { HubService } from '../../../core/services/hub.service';
import { GovernorateService } from '../../../core/services/governorate.service';
import { FriendlyErrorService } from '../../../shared/services/friendly-error.service';
import { TokenService } from '../../../core/services/token.service';
import { HubDto, HubStatus, PaginatedResult } from '../../../core/models/hub.models';
import { Governorate } from '../../../core/models/governorate.model';

@Component({
  selector: 'app-hub-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './hub-list.component.html',
  styleUrls: ['./hub-list.component.scss'],
})
export class HubListComponent implements OnInit {
  private hubService = inject(HubService);
  private governorateService = inject(GovernorateService);
  private tokenService = inject(TokenService);
  private router = inject(Router);
  private friendlyErrors = inject(FriendlyErrorService);

  // Auth
  isAuthenticated = computed(() => this.tokenService.getUser() !== null);

  // State
  hubs = signal<HubDto[]>([]);
  governorates = signal<Governorate[]>([]);
  isLoading = signal(false);
  error = signal<string | null>(null);

  // Filters
  searchQuery = signal('');
  selectedGovernorate = signal<number | null>(null);
  selectedStatus = signal<HubStatus | null>(null);

  // Pagination
  currentPage = signal(1);
  pageSize = signal(20);
  totalCount = signal(0);
  totalPages = computed(() => Math.ceil(this.totalCount() / this.pageSize()));
  hasMore = computed(() => this.currentPage() < this.totalPages());

  ngOnInit(): void {
    this.loadGovernorates();
    this.loadHubs();
  }

  private loadGovernorates() {
    this.governorateService.getGovernorates().subscribe({
      next: (governorates: Governorate[]) => {
        this.governorates.set(governorates);
      },
      error: (err: any) => {
        console.error('Failed to load governorates:', err);
      },
    });
  }

  loadHubs(): void {
    if (this.isLoading()) return;

    this.isLoading.set(true);
    this.error.set(null);

    const params: any = {
      pageNumber: this.currentPage(),
      pageSize: this.pageSize(),
      sortBy: 'CreatedAt',
      sortDirection: 'desc',
    };

    if (this.selectedGovernorate()) {
      params.governorateId = this.selectedGovernorate();
    }

    if (this.selectedStatus() !== null) {
      params.status = this.selectedStatus();
    }

    const query = this.searchQuery().trim();
    const request = query
      ? this.hubService.search(query, {
          governorateId: params.governorateId,
          page: params.pageNumber,
          pageSize: params.pageSize,
        })
      : this.hubService.getAll(params);

    request.subscribe({
      next: (result) => {
        console.log('📦 Hubs API response:', result);
        console.log('📦 First hub:', result.items?.[0]);
        console.log(
          '📦 First hub keys:',
          result.items?.[0] ? Object.keys(result.items[0]) : 'no items'
        );
        if (this.currentPage() === 1) {
          this.hubs.set(result.items);
        } else {
          this.hubs.set([...this.hubs(), ...result.items]);
        }
        this.totalCount.set(result.totalCount);
        this.isLoading.set(false);
      },
      error: (err) => {
        console.error('Failed to load hubs:', err);
        const notice = this.friendlyErrors.present(err, {
          action: 'load hubs',
          entity: 'hub list',
          fallbackMessage: "We couldn't load hubs right now. Please try again.",
        });
        this.error.set(notice.message);
        this.isLoading.set(false);
      },
    });
  }

  onSearch(): void {
    this.currentPage.set(1);
    this.loadHubs();
  }

  onFilterChange(): void {
    this.currentPage.set(1);
    this.loadHubs();
  }

  loadMore(): void {
    if (this.hasMore() && !this.isLoading()) {
      this.currentPage.set(this.currentPage() + 1);
      this.loadHubs();
    }
  }

  openHub(hubCode: string): void {
    console.log('🔗 Opening hub with code:', hubCode);
    this.router.navigate(['/hubs', hubCode]);
  }

  createHub(): void {
    this.router.navigate(['/hubs/create']);
  }

  getStatusLabel(status: HubStatus): string {
    const s = (status || '').toLowerCase();
    switch (s) {
      case 'open':
        return 'Open';
      case 'full':
        return 'Full';
      case 'completed':
        return 'Completed';
      case 'cancelled':
        return 'Cancelled';
      default:
        return status || 'Unknown';
    }
  }

  getStatusClass(status: HubStatus): string {
    const s = (status || '').toLowerCase();
    switch (s) {
      case 'open':
        return 'status-open';
      case 'full':
        return 'status-full';
      case 'completed':
        return 'status-completed';
      case 'cancelled':
        return 'status-cancelled';
      default:
        return 'status-unknown';
    }
  }

  isFull(hub: HubDto): boolean {
    return hub.currentParticipants >= hub.maxParticipants;
  }

  goBack(): void {
    this.router.navigate(['/home']);
  }

  goToMyHubs(): void {
    this.router.navigate(['/hubs/my']);
  }
}
