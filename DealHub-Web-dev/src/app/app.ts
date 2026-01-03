import { Component, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router, RouterOutlet } from '@angular/router';
import { TokenService } from './core/services/token.service';
import { SessionStore } from './core/state/session.store';
import { MockAuthService } from './core/services/mock-auth.service';
import { SignalRService } from './core/services/signalr.service';
import { ToastContainerComponent } from './shared/components/toast-container/toast-container.component';
import { ConfirmDialogComponent } from './shared/components/confirm-dialog/confirm-dialog.component';
import { environment } from '../environments/environment';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, ToastContainerComponent, ConfirmDialogComponent],
  template: `
    <router-outlet></router-outlet>
    <app-toast-container></app-toast-container>
    <app-confirm-dialog></app-confirm-dialog>
  `,
  styleUrl: './app.scss',
})
export class App {
  private platformId = inject(PLATFORM_ID);
  private tokens = inject(TokenService);
  private session = inject(SessionStore);
  private mockAuth = inject(MockAuthService);
  private router = inject(Router);
  private signalR = inject(SignalRService);

  constructor() {
    // Only restore user on browser side (not during SSR)
    if (isPlatformBrowser(this.platformId)) {
      const existingUser = this.tokens.getUser();
      const existingToken = this.tokens.getAccessToken();
      console.log('🔐 [App] Init - Token exists:', !!existingToken, 'User exists:', !!existingUser);

      if (existingUser && !this.session.user()) {
        console.log('🔐 [App] Restoring user from storage:', existingUser.email);
        this.session.user.set(existingUser); // Direct set to avoid double localStorage write

        // Auto-connect SignalR if user is already logged in
        if (existingToken) {
          this.connectSignalR();
        }
      }
    }
  }

  private async connectSignalR(): Promise<void> {
    try {
      await this.signalR.start(environment.signalRHubUrl);
      console.log('✅ [App] SignalR auto-connected on app init');
    } catch (error) {
      console.error('❌ [App] Failed to auto-connect SignalR:', error);
    }
  }
}
