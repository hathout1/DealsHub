import { Injectable, signal, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { AppUser, TokenService } from '../services/token.service';

@Injectable({ providedIn: 'root' })
export class SessionStore {
  private platformId = inject(PLATFORM_ID);
  user = signal<AppUser>(null);

  constructor(private tokens: TokenService) {
    // Initialize user from localStorage on construction (browser only)
    if (isPlatformBrowser(this.platformId)) {
      this.initFromStorage();
    }
  }

  private initFromStorage(): void {
    const storedUser = this.tokens.getUser();
    if (storedUser) {
      console.log('🔐 [SessionStore] Restored user from storage:', storedUser.email);
      this.user.set(storedUser);
    } else {
      console.log('🔐 [SessionStore] No user in storage');
    }
  }

  setUser(u: AppUser) {
    console.log('🔐 [SessionStore] Setting user:', u?.email);
    this.user.set(u);
    this.tokens.setUser(u);
  }

  clear() {
    console.log('🔐 [SessionStore] Clearing session');
    this.tokens.clear();
    this.user.set(null);
  }
}
