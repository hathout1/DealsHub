import {
  Component,
  inject,
  signal,
  OnInit,
  OnDestroy,
  PLATFORM_ID,
  Inject,
  computed,
} from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Router, RouterLink, NavigationEnd } from '@angular/router';
import { Subject, takeUntil, filter } from 'rxjs';
import { SessionStore } from '../core/state/session.store';
import { AuthService } from '../core/services/auth.service';
import { NotificationService } from '../core/services/notification.service';
import { HubService } from '../core/services/hub.service';
import { SignalRService } from '../core/services/signalr.service';
import { TokenService } from '../core/services/token.service';
import {
  NotificationComponent,
  NotificationGroup,
  PendingRequest,
} from '../components/notification/component';

@Component({
  selector: 'dh-home-navbar',
  standalone: true,
  imports: [CommonModule, NotificationComponent, RouterLink],
  template: `
    <header class="header">
      <div class="header-content">
        <div class="logo" [style.cursor]="'pointer'" (click)="goHome()">
          <div class="logo-icon">DH</div>
          <span class="logo-text">DealHub</span>
        </div>

        <!-- @if (showBackButton()) {
        <button class="btn-back-home" (click)="goHome()">
          <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
        </button>
        } -->

        <div class="header-actions">
          <!-- Mobile Notification Button (visible only on mobile) -->
          <div class="mobile-notification-btn">
            <button class="icon-btn-mobile" (click)="toggleNotifications()">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
              </svg>
              @if (notificationData().pendingCount && notificationData().pendingCount > 0) {
              <span class="notification-badge">
                {{ notificationData().pendingCount }}
              </span>
              }
            </button>
          </div>

          <!-- Mobile Menu Button (visible only on mobile) -->
          <button class="mobile-menu-btn" (click)="toggleMobileMenu()">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
          </button>

          <!-- Home Icon Button (hidden on home page) -->
          @if (showBackButton()) {
          <button class="icon-pill" (click)="goHome()" title="Go to Home">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
              />
            </svg>
          </button>
          }

          <!-- Notification Bell -->
          <div class="relative">
            <button class="icon-pill" (click)="toggleNotifications()">
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
              </svg>
              @if (notificationData().pendingCount && notificationData().pendingCount > 0) {
              <span class="notification-badge">
                {{ notificationData().pendingCount }}
              </span>
              }
            </button>

            <!-- Notification Dropdown -->
            @if (notificationOpen()) {
            <div class="notification-dropdown">
              <dh-notification
                [notificationData]="notificationData()"
                (closeEvent)="closeNotifications()"
                (approveEvent)="handleApprove($event)"
                (rejectEvent)="handleReject($event)"
              />
            </div>
            }
          </div>

          <!-- Profile Menu -->
          <div class="relative">
            <button
              class="icon-pill"
              (click)="toggleProfileMenu()"
              [class.icon-pill-active]="menuOpen()"
            >
              <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            </button>

            <!-- Profile Dropdown Menu -->
            @if (menuOpen()) {
            <div
              class="profile-dropdown"
            >
              <a
                routerLink="/update-profile"
                class="profile-menu-item first:rounded-t-lg"
                (click)="closeProfileMenu()"
              >
                <span class="flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                    />
                  </svg>
                  Edit Profile
                </span>
              </a>
              <a
                routerLink="/user-preferences"
                class="profile-menu-item"
                (click)="closeProfileMenu()"
              >
                <span class="flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                    />
                  </svg>
                  Notifications
                </span>
              </a>
              <a
                routerLink="/change-password"
                class="profile-menu-item"
                (click)="closeProfileMenu()"
              >
                <span class="flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                  Security
                </span>
              </a>
              <a
                routerLink="/subscription-status"
                class="profile-menu-item"
                (click)="closeProfileMenu()"
              >
                <span class="flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                    />
                  </svg>
                  Subscription
                  <span
                    class="ml-auto text-xs bg-yellow-100 text-yellow-800 px-1.5 py-0.5 rounded-full"
                    >Soon</span
                  >
                </span>
              </a>
              <button
                (click)="logout()"
                class="profile-menu-logout"
              >
                <span class="flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
                    />
                  </svg>
                  Logout
                </span>
              </button>
            </div>
            }
          </div>
        </div>
      </div>
    </header>

    <!-- Mobile Notification Dropdown (shown on mobile when notification button is clicked) -->
    @if (notificationOpen()) {
    <div class="mobile-notification-overlay" (click)="closeNotifications()">
      <div class="mobile-notification-content" (click)="$event.stopPropagation()">
        <dh-notification
          [notificationData]="notificationData()"
          (closeEvent)="closeNotifications()"
          (approveEvent)="handleApprove($event)"
          (rejectEvent)="handleReject($event)"
        />
      </div>
    </div>
    }

    <!-- Mobile Menu Backdrop & Dropdown -->
    @if (mobileMenuOpen()) {
    <div class="mobile-menu-backdrop" (click)="closeMobileMenu()">
      <div class="mobile-menu-dropdown" (click)="$event.stopPropagation()">
        <!-- Profile Section -->
        <div class="mobile-profile-card">
          <div class="mobile-profile-avatar">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
          </div>
          @if (user(); as currentUser) {
          <h3 class="mobile-profile-name">{{ currentUser.name || 'User' }}</h3>
          <p class="mobile-profile-email">{{ currentUser.email }}</p>
          } @else {
          <h3 class="mobile-profile-name">Guest User</h3>
          <p class="mobile-profile-email">Not logged in</p>
          }

          <div class="mobile-profile-stats">
            <div class="mobile-stat">
              <span class="mobile-stat-value">24</span>
              <span class="mobile-stat-label">Hubs</span>
            </div>
            <div class="mobile-stat-divider"></div>
            <div class="mobile-stat">
              <span class="mobile-stat-value">12</span>
              <span class="mobile-stat-label">Offers</span>
            </div>
          </div>
        </div>

        <!-- Navigation Menu -->
        <nav class="mobile-nav-menu">
          <button class="mobile-nav-item" (click)="navigateToProfile()">
            <svg class="mobile-nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
            <span>Edit Profile</span>
          </button>

          <button class="mobile-nav-item" (click)="navigateToHubs()">
            <svg class="mobile-nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            <span>My Hubs</span>
          </button>

          <button class="mobile-nav-item" (click)="navigateToOffers()">
            <svg class="mobile-nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
              />
            </svg>
            <span>My Offers</span>
          </button>

          <button class="mobile-nav-item" (click)="navigateToPreferences()">
            <svg class="mobile-nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
              />
            </svg>
            <span>Notifications</span>
          </button>

          <button class="mobile-nav-item" (click)="navigateToSecurity()">
            <svg class="mobile-nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
              />
            </svg>
            <span>Security</span>
          </button>

          <button class="mobile-nav-item mobile-nav-logout" (click)="logout()">
            <svg class="mobile-nav-icon" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"
              />
            </svg>
            <span>Logout</span>
          </button>
        </nav>
      </div>
    </div>
    }
  `,
  styles: [
    `
      .header {
        background: white;
        border-bottom: 1px solid #e2e8f0;
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        z-index: 1000;
      }

      .header-content {
        max-width: 1280px;
        margin: 0 auto;
        padding: 1rem 1.5rem;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 2rem;
      }

      .logo {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        cursor: pointer;
      }

      .logo-icon {
        width: 2.5rem;
        height: 2.5rem;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border-radius: 0.75rem;
        display: flex;
        align-items: center;
        justify-content: center;
        color: white;
        font-weight: 700;
        font-size: 1rem;
      }

      .logo-text {
        font-size: 1.25rem;
        font-weight: 700;
        color: #1e293b;
      }

      .header-actions {
        display: flex;
        align-items: center;
        gap: 1rem;
      }

      .btn-back-home {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        padding: 0.625rem 1rem;
        background: white;
        color: #667eea;
        border: 1px solid #e2e8f0;
        border-radius: 0.75rem;
        font-weight: 600;
        font-size: 0.875rem;
        cursor: pointer;
        transition: all 0.2s;
      }

      .btn-back-home:hover {
        background: #f8fafc;
        border-color: #667eea;
        transform: translateX(-2px);
      }

      .btn-back-home svg {
        width: 1rem;
        height: 1rem;
      }

      .btn-icon {
        width: 1rem;
        height: 1rem;
      }

      .icon-btn {
        width: 2.5rem;
        height: 2.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 1px solid #e2e8f0;
        border-radius: 0.75rem;
        background: white;
        cursor: pointer;
        transition: all 0.2s;
        position: relative;
      }

      .icon-btn:hover {
        background: #f8fafc;
        border-color: #cbd5e1;
      }

      .icon-btn svg {
        width: 1.25rem;
        height: 1.25rem;
        color: #64748b;
      }

      .icon-pill {
        width: 2.75rem;
        height: 2.75rem;
        display: flex;
        align-items: center;
        justify-content: center;
        border-radius: 0.85rem;
        border: none;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: #fff;
        cursor: pointer;
        transition: transform 0.18s ease, box-shadow 0.18s ease, opacity 0.18s ease;
        position: relative;
        box-shadow: 0 10px 25px rgba(102, 126, 234, 0.35);
      }

      .icon-pill:hover {
        transform: translateY(-1px);
        box-shadow: 0 14px 32px rgba(118, 75, 162, 0.35);
      }

      .icon-pill svg {
        width: 1.25rem;
        height: 1.25rem;
        color: #fff;
      }

      .icon-pill-active {
        box-shadow: 0 16px 36px rgba(102, 126, 234, 0.4);
        transform: translateY(-1px);
      }

      .notification-badge {
        position: absolute;
        top: -0.25rem;
        right: -0.25rem;
        min-width: 1.25rem;
        height: 1.25rem;
        background: #ef4444;
        color: white;
        font-size: 0.75rem;
        font-weight: 700;
        border-radius: 9999px;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0 0.25rem;
      }

      .notification-dropdown {
        position: absolute;
        right: 0;
        margin-top: 0.5rem;
        z-index: 50;
        animation: dropdownSlide 0.3s ease-out;
      }

      @keyframes dropdownSlide {
        from {
          opacity: 0;
          transform: translateY(-10px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      .dropdown-animated {
        animation: dropdownSlide 0.3s ease-out;
      }

      /* Profile Dropdown Styles with Gradient Theme */
      .profile-dropdown {
        position: absolute;
        right: 0;
        margin-top: 0.5rem;
        width: 14rem;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border-radius: 0.75rem;
        box-shadow: 0 10px 40px rgba(102, 126, 234, 0.35), 0 4px 12px rgba(0, 0, 0, 0.1);
        z-index: 50;
        animation: dropdownSlide 0.3s ease-out;
        overflow: hidden;
      }

      .profile-menu-item {
        display: block;
        padding: 0.75rem 1rem;
        font-size: 0.875rem;
        color: white;
        text-decoration: none;
        transition: all 0.2s ease;
        cursor: pointer;
      }

      .profile-menu-item:hover {
        background: rgba(255, 255, 255, 0.15);
      }

      .profile-menu-logout {
        width: 100%;
        text-align: left;
        padding: 0.75rem 1rem;
        font-size: 0.875rem;
        color: #fca5a5;
        background: transparent;
        border: none;
        border-top: 1px solid rgba(255, 255, 255, 0.2);
        cursor: pointer;
        transition: all 0.2s ease;
      }

      .profile-menu-logout:hover {
        background: rgba(239, 68, 68, 0.2);
        color: #fecaca;
      }

      .relative {
        position: relative;
      }

      /* Profile dropdown menu styles */
      a[routerLink] {
        text-decoration: none;
        cursor: pointer;
      }

      button {
        cursor: pointer;
      }

      /* Mobile Menu Styles */
      .mobile-notification-btn {
        display: none; /* Hidden on desktop */
      }

      .icon-btn-mobile {
        position: relative;
        width: 2.5rem;
        height: 2.5rem;
        display: flex;
        align-items: center;
        justify-content: center;
        border: 1px solid #e2e8f0;
        border-radius: 0.75rem;
        background: white;
        cursor: pointer;
        transition: all 0.2s;
      }

      .icon-btn-mobile:hover {
        background: #f8fafc;
        border-color: #cbd5e1;
      }

      .icon-btn-mobile svg {
        width: 1.25rem;
        height: 1.25rem;
        color: #64748b;
      }

      .icon-btn-mobile .notification-badge {
        position: absolute;
        top: -0.25rem;
        right: -0.25rem;
        min-width: 1.25rem;
        height: 1.25rem;
        background: #ef4444;
        color: white;
        font-size: 0.75rem;
        font-weight: 700;
        border-radius: 9999px;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0 0.25rem;
      }

      .mobile-menu-btn {
        display: none; /* Hidden on desktop */
        width: 2.5rem;
        height: 2.5rem;
        align-items: center;
        justify-content: center;
        border: 1px solid #e2e8f0;
        border-radius: 0.75rem;
        background: white;
        cursor: pointer;
        transition: all 0.2s;
      }

      .mobile-menu-btn:hover {
        background: #f8fafc;
        border-color: #cbd5e1;
      }

      .mobile-menu-btn svg {
        width: 1.25rem;
        height: 1.25rem;
        color: #64748b;
      }

      /* Mobile Menu Backdrop */
      .mobile-menu-backdrop {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        z-index: 999;
        display: flex;
        align-items: flex-start;
        justify-content: center;
        padding-top: 4.5rem;
        animation: fadeIn 0.2s ease-out;
      }

      /* Mobile Notification Overlay */
      .mobile-notification-overlay {
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        z-index: 998;
        display: flex;
        align-items: flex-start;
        justify-content: center;
        padding-top: 4rem;
        animation: fadeIn 0.2s ease-out;
      }

      .mobile-notification-content {
        background: white;
        border-radius: 1rem;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        width: calc(100% - 2rem);
        max-width: 400px;
        margin: 0 1rem;
        animation: slideDown 0.3s ease-out;
        max-height: calc(100vh - 6rem);
        overflow-y: auto;
      }

      @keyframes fadeIn {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }

      .mobile-menu-dropdown {
        background: white;
        border-radius: 1rem;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
        z-index: 1000;
        padding: 1.5rem;
        width: calc(100% - 2rem);
        max-width: 400px;
        margin: 0 1rem;
        animation: slideDown 0.3s ease-out;
      }

      @keyframes slideDown {
        from {
          opacity: 0;
          transform: translateY(-20px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      /* Mobile Profile Card */
      .mobile-profile-card {
        text-align: center;
        padding-bottom: 1.25rem;
        border-bottom: 1px solid #f1f5f9;
        margin-bottom: 1rem;
      }

      .mobile-profile-avatar {
        width: 4rem;
        height: 4rem;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        margin: 0 auto 0.75rem;
      }

      .mobile-profile-avatar svg {
        width: 2rem;
        height: 2rem;
        color: white;
      }

      .mobile-profile-name {
        font-size: 1.125rem;
        font-weight: 600;
        color: #1e293b;
        margin: 0 0 0.25rem;
      }

      .mobile-profile-email {
        font-size: 0.875rem;
        color: #94a3b8;
        margin: 0 0 1rem;
      }

      .mobile-profile-stats {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 1.5rem;
      }

      .mobile-stat {
        display: flex;
        flex-direction: column;
        align-items: center;
      }

      .mobile-stat-value {
        font-size: 1.25rem;
        font-weight: 700;
        color: #667eea;
      }

      .mobile-stat-label {
        font-size: 0.75rem;
        color: #94a3b8;
        margin-top: 0.25rem;
      }

      .mobile-stat-divider {
        width: 1px;
        height: 2rem;
        background-color: #e2e8f0;
      }

      /* Mobile Navigation Menu */
      .mobile-nav-menu {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }

      .mobile-nav-item {
        width: 100%;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.875rem 1rem;
        background: transparent;
        border: none;
        border-radius: 0.5rem;
        color: #64748b;
        font-size: 0.875rem;
        font-weight: 500;
        cursor: pointer;
        transition: all 0.2s;
        text-align: left;
      }

      .mobile-nav-item:hover {
        background-color: #f8fafc;
        color: #1e293b;
      }

      .mobile-nav-logout {
        margin-top: 0.5rem;
        padding-top: 0.875rem;
        border-top: 1px solid #f1f5f9;
        color: #dc2626;
      }

      .mobile-nav-logout:hover {
        background-color: #fef2f2;
        color: #b91c1c;
      }

      .mobile-nav-icon {
        width: 1.25rem;
        height: 1.25rem;
      }

      /* Responsive Media Queries */
      @media (max-width: 768px) {
        .mobile-notification-btn {
          display: block !important;
        }

        .mobile-menu-btn {
          display: flex !important;
        }

        .btn-create-offer {
          display: none !important;
        }

        .btn-back-home {
          padding: 0.5rem 0.75rem;
          font-size: 0.8125rem;
        }

        .btn-back-home span {
          display: none;
        }

        .btn-back-home svg {
          width: 1.125rem;
          height: 1.125rem;
        }

        .header-content {
          gap: 0.75rem;
          padding: 0.75rem 1rem;
        }

        .logo-text {
          display: none;
        }

        .logo-icon {
          width: 2rem;
          height: 2rem;
          font-size: 0.875rem;
        }

        /* Hide desktop notification and profile buttons on mobile */
        .header-actions > .relative {
          display: none !important;
        }

        /* Show only mobile menu and search */
        .header-actions {
          gap: 0.5rem;
        }

        .icon-btn {
          height: 1rem;
          left: 0.75rem;
        }

        /* Mobile notification dropdown positioning */
        .notification-dropdown {
          position: fixed !important;
          top: 4rem !important;
          right: 1rem !important;
          left: 1rem !important;
          margin: 0 auto !important;
          max-width: 400px !important;
        }
      }

      @media (min-width: 769px) {
        .mobile-menu-backdrop {
          display: none !important;
        }

        .mobile-menu-dropdown {
          display: none !important;
        }

        .mobile-menu-btn {
          display: none !important;
        }

        .mobile-notification-btn {
          display: none !important;
        }

        .mobile-notification-overlay {
          display: none !important;
        }
      }
    `,
  ],
})
export class HomeNavbarComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private session = inject(SessionStore);
  private auth = inject(AuthService);
  private notificationService = inject(NotificationService);
  private hubService = inject(HubService);
  private signalR = inject(SignalRService);
  private tokens = inject(TokenService);
  private platformId = inject(PLATFORM_ID);
  private destroy$ = new Subject<void>();

  user = this.session.user;
  notificationOpen = signal(false);
  menuOpen = signal(false);
  mobileMenuOpen = signal(false);
  isProcessing = signal(false);
  currentUrl = signal('');

  // Computed properties for conditional rendering
  showCreateOffer = computed(() => {
    const url = this.currentUrl();
    return url === '/home' || url.startsWith('/offer');
  });

  showBackButton = computed(() => {
    const url = this.currentUrl();
    return url !== '/home' && url !== '/';
  });

  // Real notification data from API
  notificationData = signal<NotificationGroup>({
    groupId: '',
    groupName: 'Pending Requests',
    groupAvatar: 'DH',
    pendingCount: 0,
    memberCount: 0,
    requests: [],
  });

  ngOnInit() {
    // Track current URL for conditional rendering
    this.currentUrl.set(this.router.url);
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        takeUntil(this.destroy$)
      )
      .subscribe((event: NavigationEnd) => {
        this.currentUrl.set(event.urlAfterRedirects);
      });

    if (isPlatformBrowser(this.platformId)) {
      const token = this.tokens.getAccessToken();
      if (token) {
        console.log('🔐 [Navbar] User authenticated, initializing notifications...');

        // Check SignalR connection status
        this.signalR.connectionState$.subscribe((state) => {
          console.log('📡 [Navbar] SignalR connection state:', state);
        });

        this.loadPendingRequests();
        this.subscribeToSignalREvents();
      } else {
        console.log('ℹ️ [Navbar] No auth token found, skipping notification setup');
      }
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private subscribeToSignalREvents() {
    console.log('🔌 [Navbar] Subscribing to SignalR notification events...');

    // Listen for new join requests
    this.signalR.joinRequest$.pipe(takeUntil(this.destroy$)).subscribe((data) => {
      console.log('🔔 [Navbar] New join request received:', data);
      // Reload pending requests to get latest
      this.loadPendingRequests();
    });

    // Listen for new notifications
    this.signalR.newNotification$.pipe(takeUntil(this.destroy$)).subscribe((data) => {
      console.log('🔔 [Navbar] New notification received:', data);
      // Reload pending requests to get latest
      this.loadPendingRequests();
    });

    // Listen for unread count updates
    this.signalR.unreadCount$.pipe(takeUntil(this.destroy$)).subscribe((data) => {
      console.log('🔔 [Navbar] Unread count update:', data.count);
      // Update the pending count
      const current = this.notificationData();
      this.notificationData.set({
        ...current,
        pendingCount: data.count,
      });
    });

    console.log('✅ [Navbar] SignalR notification listeners active');
  }

  private loadPendingRequests() {
    console.log('📡 [Navbar] Loading pending requests from API...');
    // GET /api/notifications/pending-requests
    this.notificationService.getPendingRequests(1, 10).subscribe({
      next: (response) => {
        console.log('📥 [Navbar] Pending requests API response:', response);
        // Handle empty response
        if (!response || !response.items || response.items.length === 0) {
          console.log('ℹ️ [Navbar] No pending requests found');
          this.notificationData.set({
            groupId: '',
            groupName: 'No Pending Requests',
            groupAvatar: 'DH',
            pendingCount: 0,
            memberCount: 0,
            requests: [],
          });
          return;
        }

        const requests: PendingRequest[] = response.items.map((req) => ({
          id: req.id.toString(),
          participantId: req.id,
          userId: req.userId,
          userName: req.userName,
          userAvatar: req.userAvatar || this.getInitials(req.userName),
          hubCode: req.hubCode,
          hubName: req.hubName,
          requestedDate: req.requestedAt,
        }));

        console.log('✅ [Navbar] Loaded', requests.length, 'pending request(s)');
        this.notificationData.set({
          groupId: response.items[0]?.hubId?.toString() || '',
          groupName: 'Pending Requests',
          groupAvatar: 'DH',
          pendingCount: response.totalCount || response.items.length,
          memberCount: 0,
          requests: requests,
        });
      },
      error: (err) => {
        // Only log non-404 errors (404s are handled by interceptor)
        if (err.status !== 404) {
          console.warn('Failed to load pending requests:', err.status);
        }
        // Set empty state when backend is unavailable
        this.notificationData.set({
          groupId: '',
          groupName: 'No Pending Requests',
          groupAvatar: 'DH',
          pendingCount: 0,
          memberCount: 0,
          requests: [],
        });
      },
    });
  }

  private getInitials(name: string): string {
    if (!name) return '?';
    const parts = name.split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }

  createOffer() {
    // Navigate to create offer page
    this.router.navigate(['/offeruser/create']);
  }

  goHome() {
    this.router.navigate(['/home']);
  }

  toggleProfileMenu() {
    console.log('Toggle profile menu - current state:', this.menuOpen());
    this.menuOpen.update((open) => !open);
    console.log('Toggle profile menu - new state:', this.menuOpen());
    // Close notifications if open
    if (this.menuOpen()) {
      this.notificationOpen.set(false);
    }
  }

  closeProfileMenu() {
    this.menuOpen.set(false);
  }

  toggleMobileMenu() {
    this.mobileMenuOpen.update((open) => !open);
    // Close other menus if mobile menu opens
    if (this.mobileMenuOpen()) {
      this.menuOpen.set(false);
      this.notificationOpen.set(false);
    }
  }

  closeMobileMenu() {
    this.mobileMenuOpen.set(false);
  }

  navigateToProfile() {
    this.router.navigate(['/update-profile']);
    this.closeMobileMenu();
  }

  navigateToHubs() {
    this.router.navigate(['/hubs/my']);
    this.closeMobileMenu();
  }

  navigateToOffers() {
    this.router.navigate(['/offeruser/my-offers']);
    this.closeMobileMenu();
  }

  navigateToPreferences() {
    this.router.navigate(['/user-preferences']);
    this.closeMobileMenu();
  }

  navigateToSecurity() {
    this.router.navigate(['/change-password']);
    this.closeMobileMenu();
  }

  toggleNotifications() {
    this.notificationOpen.update((open) => !open);
    // Close other menus if notifications open
    if (this.notificationOpen()) {
      this.menuOpen.set(false);
      this.mobileMenuOpen.set(false);
    }
  }

  closeNotifications() {
    this.notificationOpen.set(false);
  }

  handleApprove(request: PendingRequest) {
    if (this.isProcessing()) return;
    this.isProcessing.set(true);

    console.log('Approving request:', request);

    this.hubService.approveParticipant(request.hubCode, request.userId).subscribe({
      next: (result) => {
        console.log('✅ Participant approved:', result);
        // Remove from local list
        const current = this.notificationData();
        const updatedRequests = current.requests.filter((r) => r.id !== request.id);
        this.notificationData.set({
          ...current,
          requests: updatedRequests,
          pendingCount: Math.max(0, current.pendingCount - 1),
        });
        this.isProcessing.set(false);
      },
      error: (err) => {
        console.error('❌ Failed to approve participant:', err);
        this.isProcessing.set(false);
        // Still remove from UI if 404 (already approved/removed)
        if (err.status === 404) {
          const current = this.notificationData();
          const updatedRequests = current.requests.filter((r) => r.id !== request.id);
          this.notificationData.set({
            ...current,
            requests: updatedRequests,
            pendingCount: Math.max(0, current.pendingCount - 1),
          });
        }
      },
    });
  }

  handleReject(request: PendingRequest) {
    if (this.isProcessing()) return;
    this.isProcessing.set(true);

    console.log('Rejecting request:', request);

    this.hubService.rejectParticipant(request.hubCode, request.userId).subscribe({
      next: (result) => {
        console.log('✅ Participant rejected:', result);
        // Remove from local list
        const current = this.notificationData();
        const updatedRequests = current.requests.filter((r) => r.id !== request.id);
        this.notificationData.set({
          ...current,
          requests: updatedRequests,
          pendingCount: Math.max(0, current.pendingCount - 1),
        });
        this.isProcessing.set(false);
      },
      error: (err) => {
        console.error('❌ Failed to reject participant:', err);
        this.isProcessing.set(false);
        // Still remove from UI if 404 (already rejected/removed)
        if (err.status === 404) {
          const current = this.notificationData();
          const updatedRequests = current.requests.filter((r) => r.id !== request.id);
          this.notificationData.set({
            ...current,
            requests: updatedRequests,
            pendingCount: Math.max(0, current.pendingCount - 1),
          });
        }
      },
    });
  }

  logout() {
    this.closeMobileMenu();
    this.closeProfileMenu();

    // Call revoke to notify backend, then clean up locally
    this.auth.revoke().subscribe({
      next: () => {
        console.log('✅ [Navbar] Logout successful');
        this.session.clear();
        this.router.navigate(['/auth/login']);
      },
      error: (err) => {
        console.warn('⚠️ [Navbar] Revoke failed, clearing locally:', err.message);
        // Even if revoke fails, ALWAYS clear local state and redirect
        this.session.clear();
        this.router.navigate(['/auth/login']);
      },
    });
  }
}
