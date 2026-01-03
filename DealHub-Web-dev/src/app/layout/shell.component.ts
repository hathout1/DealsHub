import { Component, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterOutlet, NavigationEnd } from '@angular/router';
import { HomeNavbarComponent } from './home-navbar.component';
import { AdminSidebarComponent } from './admin-sidebar.component';
import { SessionStore } from '../core/state/session.store';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'dh-shell',
  standalone: true,
  imports: [CommonModule, HomeNavbarComponent, AdminSidebarComponent, RouterOutlet],
  template: `
    <!-- Admin Sidebar - shows when user is admin and not on certain routes -->
    <dh-admin-sidebar
      *ngIf="isAdmin() && !isAdminRoute && !isHubChatRoute"
      [isCollapsed]="sidebarCollapsed()"
      (toggleSidebar)="onSidebarToggle()"
    />

    <!-- Navbar -->
    <dh-home-navbar *ngIf="!isHubChatRoute" />

    <!-- Main content -->
    <main
      [class]="getMainClasses()"
      [style.margin-left]="
        isAdmin() && !isAdminRoute && !isHubChatRoute ? (sidebarCollapsed() ? '64px' : '240px') : '0'
      "
      [style.transition]="'margin-left 0.3s ease'"
      [style.padding-top]="isHubChatRoute ? '0' : '64px'"
    >
      <router-outlet />
    </main>
  `,
  styles: [
    `
      :host {
        display: block;
        min-height: 100vh;
      }
      main {
        min-height: 100vh;
      }
    `,
  ],
})
export class ShellComponent {
  private session = inject(SessionStore);
  private router = inject(Router);

  user = this.session.user;
  isOfferUserRoute = false;
  isAdminRoute = false;
  isHubChatRoute = false;
  sidebarCollapsed = signal(false);

  isAdmin = computed(() => {
    const currentUser = this.user();
    return currentUser?.roles?.includes('Admin') ?? false;
  });

  onSidebarToggle() {
    this.sidebarCollapsed.update((val) => !val);
  }

  getMainClasses(): string {
    if (!this.user()) return '';
    // Remove py-6 to avoid double padding with padding-top: 80px
    if (this.isAdmin() && !this.isAdminRoute) return 'mx-auto max-w-7xl px-4';
    return '';
  }

  ngOnInit() {
    // Check initial route
    this.checkRoute(this.router.url);

    // Listen to route changes
    this.router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.checkRoute(event.url);
      });
  }

  private checkRoute(url: string) {
    this.isOfferUserRoute = url.startsWith('/offeruser');
    this.isAdminRoute = url.startsWith('/admin');
    // Hub chat is at /hubs/:hubCode (not /hubs/create, /hubs/my, /hubs/offer)
    this.isHubChatRoute = url.startsWith('/hubs/') && 
      !url.startsWith('/hubs/create') && 
      !url.startsWith('/hubs/my') && 
      !url.startsWith('/hubs/offer') &&
      url !== '/hubs' &&
      url !== '/hubs/';
  }
}
