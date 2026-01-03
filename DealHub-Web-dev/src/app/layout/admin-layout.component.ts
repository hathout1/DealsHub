import { Component, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { AdminSidebarComponent } from './admin-sidebar.component';

@Component({
  selector: 'dh-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, AdminSidebarComponent],
  template: `
    <div class="admin-layout">
      <dh-admin-sidebar [isCollapsed]="sidebarCollapsed()" (toggleSidebar)="onSidebarToggle()" />
      <main class="admin-content" [class.expanded]="sidebarCollapsed()">
        <div class="content-wrapper">
          <router-outlet />
        </div>
      </main>
    </div>
  `,
  styles: [
    `
      .admin-layout {
        display: flex;
        min-height: 100vh;
        background-color: #f8fafc;
      }

      .admin-content {
        flex: 1;
        margin-left: 240px;
        min-height: 100vh;
        transition: margin-left 0.3s ease;
      }

      .admin-content.expanded {
        margin-left: 64px;
      }

      .content-wrapper {
        padding: 2rem;
        max-width: 1400px;
        margin: 0 auto;
      }

      /* Mobile Responsive */
      @media (max-width: 768px) {
        .admin-content {
          margin-left: 64px;
        }

        .content-wrapper {
          padding: 1rem;
        }
      }
    `,
  ],
})
export class AdminLayoutComponent {
  sidebarCollapsed = signal(false);

  onSidebarToggle() {
    this.sidebarCollapsed.update((val) => !val);
  }
}
