import { Component, OnDestroy, OnInit, inject, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { SessionStore } from '../core/state/session.store';
import { AuthService } from '../core/services/auth.service';
import { ReportService } from '../core/services/report.service';
import { ReportStatus } from '../core/models/report.dto';
import { Subscription, interval, of } from 'rxjs';
import { catchError, startWith, switchMap } from 'rxjs/operators';

@Component({
  selector: 'dh-admin-sidebar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive],
  template: `
    <aside class="admin-sidebar" [class.collapsed]="isCollapsed()">
      <!-- Logo -->
      <div class="sidebar-logo">
        <div class="logo-icon">DH</div>
        <span class="logo-text">DealHub</span>
        <button class="toggle-btn" (click)="onToggle()" [class.collapsed]="isCollapsed()">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              [attr.d]="
                isCollapsed() ? 'M13 5l7 7-7 7M5 5l7 7-7 7' : 'M11 19l-7-7 7-7m8 14l-7-7 7-7'
              "
            />
          </svg>
        </button>
      </div>

      <!-- Navigation Menu -->
      <nav class="sidebar-nav">
        <a routerLink="/admin/dashboard" routerLinkActive="active" class="nav-item">
          <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>
          <span class="nav-label">Dashboard</span>
        </a>

        <a routerLink="/admin/offers" routerLinkActive="active" class="nav-item">
          <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
            />
          </svg>
          <span class="nav-label">Offers</span>
        </a>

        <a routerLink="/admin/users" routerLinkActive="active" class="nav-item">
          <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
            />
          </svg>
          <span class="nav-label">Users</span>
        </a>

        <a routerLink="/admin/reports" routerLinkActive="active" class="nav-item">
          <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <span class="nav-label">Reports</span>
          @if (pendingReports() > 0) {
          <span class="nav-badge">{{ pendingReports() }}</span>
          }
        </a>

        <a routerLink="/admin/hubs" routerLinkActive="active" class="nav-item">
          <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
            />
          </svg>
          <span class="nav-label">Hubs</span>
        </a>

        <a routerLink="/admin/categories" routerLinkActive="active" class="nav-item">
          <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
            />
          </svg>
          <span class="nav-label">Categories</span>
        </a>

        <a routerLink="/admin/chatbot" routerLinkActive="active" class="nav-item">
          <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4-.8l-4 1 1-3.6A7.964 7.964 0 013 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
            />
          </svg>
          <span class="nav-label">Chatbot</span>
        </a>

        <!-- Logout Button -->
        <button (click)="logout()" class="nav-item logout-nav-item">
          <svg class="nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
            />
          </svg>
          <span class="nav-label">Logout</span>
        </button>
      </nav>

      <!-- Admin Profile at Bottom -->
      <div class="sidebar-footer">
        <div class="admin-profile">
          <div class="profile-avatar-wrapper">
            @if (user()?.profilePhotoUrl) {
            <img [src]="user()!.profilePhotoUrl" [alt]="displayName()" class="profile-avatar" />
            } @else {
            <div class="profile-avatar-initials">
              {{ initials() }}
            </div>
            }
          </div>
          <div class="profile-info">
            <p class="profile-name">{{ displayName() }}</p>
            <p class="profile-email">{{ user()?.email || 'admin@dealhub.com' }}</p>
          </div>
        </div>
      </div>
    </aside>
  `,
  styles: [
    `
      .admin-sidebar {
        width: 240px;
        height: 100vh;
        background: white;
        border-right: 1px solid #e2e8f0;
        display: flex;
        flex-direction: column;
        position: fixed;
        left: 0;
        top: 0;
        z-index: 1000;
        transition: width 0.3s ease;
      }

      .admin-sidebar.collapsed {
        width: 64px;
      }
      .sidebar-logo {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 1.5rem 1.25rem;
        border-bottom: 1px solid #f1f5f9;
        position: relative;
      }

      .collapsed .sidebar-logo {
        justify-content: center;
        padding: 1.5rem 0.5rem;
      }
      .logo-icon {
        width: 2rem;
        height: 2rem;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border-radius: 0.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: 700;
        font-size: 0.875rem;
      }

      .logo-text {
        font-size: 1.125rem;
        font-weight: 700;
        color: #1e293b;
        transition: opacity 0.2s;
      }

      .collapsed .logo-text {
        opacity: 0;
        width: 0;
        overflow: hidden;
      }

      .toggle-btn {
        position: absolute;
        right: -14px;
        width: 28px;
        height: 28px;
        background: white;
        border: 2px solid #e2e8f0;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        transition: all 0.3s;
        box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
        z-index: 10;
      }

      .toggle-btn:hover {
        background: #3b82f6;
        border-color: #3b82f6;
        box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
        transform: scale(1.1);
      }

      .toggle-btn:hover svg {
        color: white;
      }

      .toggle-btn svg {
        width: 16px;
        height: 16px;
        color: #64748b;
        transition: color 0.3s;
      }
      .sidebar-nav {
        flex: 1;
        padding: 1rem 0.75rem;
        overflow-y: auto;
      }

      .nav-item {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.75rem 1rem;
        margin-bottom: 0.25rem;
        border-radius: 0.5rem;
        color: #64748b;
        text-decoration: none;
        font-size: 0.875rem;
        font-weight: 500;
        transition: all 0.2s;
        cursor: pointer;
      }

      .collapsed .nav-item {
        justify-content: center;
        padding: 0.75rem;
      }
      .nav-item:hover {
        background-color: #f8fafc;
        color: #1e293b;
      }

      .nav-item.active {
        background-color: #eff6ff;
        color: #2563eb;
        font-weight: 600;
      }

      .nav-badge {
        margin-left: auto;
        background: #ef4444;
        color: #fff;
        font-size: 0.7rem;
        font-weight: 700;
        padding: 0.15rem 0.45rem;
        border-radius: 9999px;
        line-height: 1;
      }

      .logout-nav-item {
        color: #dc2626;
        border: none;
        background: transparent;
        width: 100%;
        text-align: left;
        font-family: inherit;
      }

      .logout-nav-item:hover {
        background-color: #fef2f2;
        color: #b91c1c;
      }

      .nav-icon {
        width: 1.25rem;
        height: 1.25rem;
        flex-shrink: 0;
      }

      .nav-label {
        flex: 1;
        white-space: nowrap;
        transition: opacity 0.2s;
      }

      .collapsed .nav-label {
        opacity: 0;
        width: 0;
        overflow: hidden;
      }
      .sidebar-footer {
        border-top: 1px solid #e2e8f0;
        padding: 1rem;
        margin-top: auto;
      }

      .collapsed .sidebar-footer {
        padding: 0.5rem;
      }

      .admin-profile {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.5rem;
        border-radius: 0.5rem;
        transition: background-color 0.2s;
        cursor: pointer;
      }

      .collapsed .admin-profile {
        justify-content: center;
        padding: 0.5rem;
      }

      .admin-profile:hover {
        background-color: #f8fafc;
      }

      .profile-avatar-wrapper {
        flex-shrink: 0;
      }

      .profile-avatar-initials {
        width: 2.5rem;
        height: 2.5rem;
        border-radius: 50%;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: 600;
        font-size: 0.875rem;
        border: 2px solid #e2e8f0;
      }

      .profile-avatar {
        width: 2.5rem;
        height: 2.5rem;
        border-radius: 50%;
        object-fit: cover;
        border: 2px solid #e2e8f0;
        flex-shrink: 0;
      }

      .profile-info {
        flex: 1;
        min-width: 0;
        transition: opacity 0.2s;
      }

      .collapsed .profile-info {
        opacity: 0;
        width: 0;
        overflow: hidden;
      }
      .profile-name {
        font-size: 0.875rem;
        font-weight: 600;
        color: #1e293b;
        margin: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      .profile-email {
        font-size: 0.75rem;
        color: #64748b;
        margin: 0;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }

      /* Scrollbar Styling */
      .sidebar-nav::-webkit-scrollbar {
        width: 6px;
      }

      .sidebar-nav::-webkit-scrollbar-track {
        background: transparent;
      }

      .sidebar-nav::-webkit-scrollbar-thumb {
        background: #cbd5e1;
        border-radius: 3px;
      }

      .sidebar-nav::-webkit-scrollbar-thumb:hover {
        background: #94a3b8;
      }

      /* Mobile Responsive */
      @media (max-width: 768px) {
        .admin-sidebar {
          width: 64px;
        }

        .logo-text,
        .nav-label,
        .profile-info {
          display: none;
        }

        .sidebar-logo {
          justify-content: center;
          padding: 1rem;
        }

        .toggle-btn {
          display: none;
        }

        .nav-item {
          justify-content: center;
          padding: 0.75rem;
        }

        .sidebar-footer {
          padding: 0.5rem;
        }

        .admin-profile {
          justify-content: center;
          padding: 0.5rem;
        }

        .profile-avatar {
          width: 2rem;
          height: 2rem;
        }
      }
    `,
  ],
})
export class AdminSidebarComponent implements OnInit, OnDestroy {
  private session = inject(SessionStore);
  private auth = inject(AuthService);
  private router = inject(Router);
  private reportService = inject(ReportService);

  pendingReports = signal(0);
  private pollingSubscription?: Subscription;

  user = this.session.user;
  isCollapsed = input<boolean>(false);
  toggleSidebar = output<void>();

  ngOnInit(): void {
    this.startPendingReportsPolling();
  }

  ngOnDestroy(): void {
    this.pollingSubscription?.unsubscribe();
  }

  onToggle() {
    this.toggleSidebar.emit();
  }

  displayName = () => {
    const userData = this.user();
    if (userData?.fullName) return userData.fullName;
    if (userData?.firstName && userData?.lastName) {
      return `${userData.firstName} ${userData.lastName}`;
    }
    if (userData?.firstName) return userData.firstName;
    if (userData?.name) return userData.name;
    return 'Admin';
  };

  initials = () => {
    const name = this.displayName();
    if (!name) return 'A';
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) {
      return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  };

  logout(): void {
    this.auth.revoke().subscribe({
      next: () => {
        this.router.navigate(['/auth/login']);
      },
      error: () => {
        // Even if revoke fails, clear local state and redirect
        this.router.navigate(['/auth/login']);
      },
    });
  }

  private startPendingReportsPolling(): void {
    this.pollingSubscription = interval(60000)
      .pipe(
        startWith(0),
        switchMap(() =>
          this.reportService
            .getReports(ReportStatus.Pending, 1, 1)
            .pipe(
              catchError(() =>
                of({ items: [], totalCount: 0, page: 1, pageSize: 1, totalPages: 1 })
              )
            )
        )
      )
      .subscribe((response) => {
        this.pendingReports.set(response.totalCount || 0);
      });
  }
}
