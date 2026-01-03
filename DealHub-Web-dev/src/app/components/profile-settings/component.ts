import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TokenService } from '../../core/services/token.service';

@Component({
  selector: 'app-profile-settings',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <div class="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <!-- Header -->
      <div class="bg-white shadow">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div class="flex items-center justify-between">
            <div>
              <h1 class="text-3xl font-bold text-gray-900">Profile Settings</h1>
              <p class="mt-1 text-sm text-gray-600">Manage your account settings and preferences</p>
            </div>
            <button
              (click)="goToDashboard()"
              class="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              ← Back to Dashboard
            </button>
          </div>
        </div>
      </div>

      <!-- Content -->
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div class="grid md:grid-cols-4 gap-6">
          <!-- Sidebar Navigation -->
          <div class="md:col-span-1">
            <nav class="bg-white rounded-lg shadow-md overflow-hidden">
              <a
                routerLink="/update-profile"
                routerLinkActive="bg-blue-50 border-l-4 border-blue-600 text-blue-700"
                [routerLinkActiveOptions]="{ exact: true }"
                class="flex items-center px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                <svg class="h-5 w-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                  />
                </svg>
                Profile Information
              </a>

              <a
                routerLink="/user-preferences"
                routerLinkActive="bg-blue-50 border-l-4 border-blue-600 text-blue-700"
                class="flex items-center px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors border-t"
              >
                <svg class="h-5 w-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                  />
                </svg>
                Notifications
              </a>

              <a
                routerLink="/change-password"
                routerLinkActive="bg-blue-50 border-l-4 border-blue-600 text-blue-700"
                class="flex items-center px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors border-t"
              >
                <svg class="h-5 w-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                  />
                </svg>
                Security
              </a>

              <a
                routerLink="/subscription-status"
                routerLinkActive="bg-blue-50 border-l-4 border-blue-600 text-blue-700"
                class="flex items-center px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors border-t"
              >
                <svg class="h-5 w-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                  />
                </svg>
                Subscription
                <span class="ml-auto text-xs bg-yellow-100 text-yellow-800 px-2 py-0.5 rounded-full"
                  >Soon</span
                >
              </a>
            </nav>

            <!-- Quick Stats -->
            <div class="bg-white rounded-lg shadow-md p-4 mt-6">
              <h3 class="text-sm font-semibold text-gray-700 mb-3">Account Info</h3>
              <div class="space-y-2 text-sm">
                <div class="flex justify-between">
                  <span class="text-gray-600">Member since</span>
                  <span class="font-medium text-gray-900">{{ getMemberSince() }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">Plan</span>
                  <span class="font-medium text-gray-900">Free</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Main Content Area -->
          <div class="md:col-span-3">
            <router-outlet></router-outlet>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class ProfileSettingsComponent {
  constructor(private router: Router, private tokenService: TokenService) {}

  goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  getMemberSince(): string {
    // This would ideally come from the user profile
    const user = this.tokenService.getUser();
    if (user) {
      return new Date().getFullYear().toString();
    }
    return 'N/A';
  }
}
