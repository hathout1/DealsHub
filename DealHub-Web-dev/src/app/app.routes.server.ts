import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  // Static pages that can be prerendered (no API calls on init)
  {
    path: 'welcome',
    renderMode: RenderMode.Prerender,
  },
  {
    path: 'auth/login',
    renderMode: RenderMode.Prerender,
  },
  {
    path: 'error/not-found',
    renderMode: RenderMode.Prerender,
  },
  // All other routes use client-side rendering
  // This avoids prerender errors from API calls during build
  {
    path: '**',
    renderMode: RenderMode.Client,
  },
];
