import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export type AppUser = {
  id: string;
  email: string;
  name?: string;
  firstName?: string;
  lastName?: string;
  fullName?: string;
  profilePhotoUrl?: string;
  roles?: string[];
} | null;

@Injectable({ providedIn: 'root' })
export class TokenService {
  private platformId = inject(PLATFORM_ID);

  private accessKey = 'dh_access_token';
  private refreshKey = 'dh_refresh_token';
  private expiresKey = 'dh_expires_at';
  private userKey = 'dh_user';

  constructor() {
    if (this.isBrowser) {
      try {
        const legacyAccess = localStorage.getItem(this.accessKey);
        const legacyRefresh = localStorage.getItem(this.refreshKey);
        const legacyExpires = localStorage.getItem(this.expiresKey);
        const legacyUser = localStorage.getItem(this.userKey);

        if (legacyAccess && !sessionStorage.getItem(this.accessKey)) {
          sessionStorage.setItem(this.accessKey, legacyAccess);
        }
        if (legacyRefresh && !sessionStorage.getItem(this.refreshKey)) {
          sessionStorage.setItem(this.refreshKey, legacyRefresh);
        }
        if (legacyExpires && !sessionStorage.getItem(this.expiresKey)) {
          sessionStorage.setItem(this.expiresKey, legacyExpires);
        }
        if (legacyUser && !sessionStorage.getItem(this.userKey)) {
          sessionStorage.setItem(this.userKey, legacyUser);
        }

        if (legacyAccess || legacyRefresh || legacyExpires || legacyUser) {
          localStorage.removeItem(this.accessKey);
          localStorage.removeItem(this.refreshKey);
          localStorage.removeItem(this.expiresKey);
          localStorage.removeItem(this.userKey);
        }
      } catch {
        // Ignore migration errors silently
      }
    }
  }

  private get isBrowser(): boolean {
    return isPlatformBrowser(this.platformId);
  }

  private get storage(): Storage | null {
    if (!this.isBrowser) return null;
    try {
      return sessionStorage;
    } catch {
      return null;
    }
  }

  getAccessToken(): string | null {
    const store = this.storage;
    if (!store) return null;
    return store.getItem(this.accessKey);
  }

  getRefreshToken(): string | null {
    const store = this.storage;
    if (!store) return null;
    return store.getItem(this.refreshKey);
  }

  getExpiresAt(): number | null {
    const store = this.storage;
    if (!store) return null;
    const v = store.getItem(this.expiresKey);
    return v ? Number(v) : null;
  }

  setTokens(data: {
    accessToken: string;
    refreshToken?: string;
    expiresAt?: string | number;
  }): void {
    const store = this.storage;
    if (!store) return;
    try {
      store.setItem(this.accessKey, data.accessToken);
      if (data.refreshToken) store.setItem(this.refreshKey, data.refreshToken);
      if (data.expiresAt !== undefined) store.setItem(this.expiresKey, String(data.expiresAt));
    } catch {}
  }

  setUser(user: AppUser): void {
    const store = this.storage;
    if (!store) return;
    try {
      console.log('🔐 Setting user in TokenService:', user);
      if (user) store.setItem(this.userKey, JSON.stringify(user));
      else store.removeItem(this.userKey);
      console.log('✅ User saved to storage');
    } catch {
      console.error('❌ Failed to save user to storage');
    }
  }

  getUser(): AppUser {
    const store = this.storage;
    if (!store) return null;
    try {
      const raw = store.getItem(this.userKey);
      return raw ? (JSON.parse(raw) as AppUser) : null;
    } catch {
      return null;
    }
  }

  clear(): void {
    const store = this.storage;
    if (!store) {
      console.warn('⚠️ [TokenService] Cannot clear tokens (not in browser environment)');
      return;
    }

    console.log('🧹 [TokenService] Clearing tokens from session storage...');

    try {
      const hadAccessToken = !!store.getItem(this.accessKey);
      const hadRefreshToken = !!store.getItem(this.refreshKey);

      store.removeItem(this.accessKey);
      store.removeItem(this.refreshKey);
      store.removeItem(this.expiresKey);
      store.removeItem(this.userKey);

      // Verify tokens were actually removed
      const stillHasAccessToken = !!store.getItem(this.accessKey);
      const stillHasRefreshToken = !!store.getItem(this.refreshKey);

      if (stillHasAccessToken || stillHasRefreshToken) {
        console.error('❌ [TokenService] Failed to clear some tokens!');
      } else if (hadAccessToken || hadRefreshToken) {
        console.log('✅ [TokenService] All tokens removed successfully');
      } else {
        console.log('ℹ️ [TokenService] No tokens were present to clear');
      }
    } catch (error) {
      console.error('❌ [TokenService] Failed to clear tokens:', error);
    }
  }
}
