# DealHub Web – Project Documentation

## Overview

- Angular 21 + TailwindCSS frontend for DealHub (group offers with hub-based chat and admin tooling).
- SSR-ready build (server output in `dist/dealhub-web/server`) with Express host entry at `src/server.ts`.
- Auth via JWT (email/password + Google OAuth), role-aware routing (admin/user), and SignalR for real-time hub chat and notifications.
- Proxy already configured for API and SignalR at `proxy.conf.json` (targets backend at `https://localhost:7068`).

## Quickstart

- Requirements: Node 20+ (npm 10.x as per package.json), Angular CLI 21.
- Install deps: `npm install` (or `npm ci` if lockfile is present).
- Dev server: `npm start` → http://localhost:4200 (uses proxy + auto reload).
- Unit tests: `npm test` (Vitest runner via Angular build).
- Build: `npm run build` (SSR output mode).
- SSR run (after build): `npm run serve:ssr:dealhub-web`.

## Project Structure (high level)

- `src/app/app.routes.ts` – top-level routes.
- `src/app/layout/` – shell, navbars, admin layout.
- `src/app/core/` – services (auth/offers/hubs/notification/category/search/user), interceptors (auth/error), guards (auth/role/user-only), models (DTOs), state (session store), utils.
- `src/app/features/` – feature areas:
  - `auth` – login/register/OAuth callback.
  - `hubs` – list/my/create/offer-hubs/chat, SignalR client.
  - `offers` – home feed, my offers, create/edit, admin offers.
  - `admin` – dashboard, users/offers/hubs/categories/logs.
  - `profile` – update profile, change password, preferences.
- `src/app/shared/` – reusable UI (cards, toasts, dialogs, skeletons, pagination, form controls).
- `public/` – static assets copied to build.

## Key Features

- **Offers**: Browse home feed, view offer details, create/edit/delete own offers, admin approval/rejection, trending/featured surfaces.
- **Hubs**: Discover all hubs, view hubs per offer, create hubs, join/leave, view members, real-time chat with typing, edit/delete messages, approval workflow for join requests.
- **Notifications**: Navbar dropdown for pending hub join requests; mark read/all read; real-time updates.
- **Auth**: Login, register, Google OAuth callback, role-based guards, session store, auto-logout on 401, SignalR disconnect on logout.
- **Profile**: Update profile, change password, preferences, subscription status placeholder.
- **Admin**: Dashboard stats, manage users/offers/hubs/categories, view logs.

## Routing (not exhaustive)

- Public: `/auth/login`, `/auth/register`, `/hubs/offer/:offerId` (offer + hubs view).
- Protected user: `/home`, `/hubs`, `/hubs/my`, `/hubs/create`, `/hubs/:hubCode`, `/offeruser/my-offers`, `/offeruser/create`, `/offeruser/:id/edit`, `/offeruser/:id`, `/update-profile`, `/change-password`.
- Admin: `/admin/**` (dashboard, users, offers, hubs, categories, logs).
- Guards: `authGuard`, `roleGuard`, `userOnlyGuard` applied where appropriate.

## Data & Services

- Core DTOs: offers, hubs, categories, users, notifications, search (see models under `src/app/core/models`).
- HTTP services: offers, hubs, category, notification, search, user, auth, feed/governorate (see `src/app/core/services` and `src/app/features/**/services`).
- Realtime: `HubsSignalRService` + base `SignalRService` for hub chat, presence, typing, join/approve/reject events.
- State: `SessionStore` manages user + tokens; tokens stored via `TokenService`; auth interceptor attaches bearer and triggers logout on 401.

## Development Notes

- Styling: SCSS + Tailwind (configured in `tailwind.config.js` and `src/styles.scss`).
- Formatting: Prettier configured (100 char width, single quotes; Angular parser for HTML).
- Proxy: `proxy.conf.json` routes `/api` and `/hubs` to backend; keep relative API URLs in services.
- Testing: Focus on core services/interceptors; Vitest setup via Angular build. Add targeted tests when adding logic.

## Known Gaps / Cleanup (from structure analysis)

- Duplicate legacy components under `components/` (e.g., old hubs/offeruser variants); safe to remove after verifying no references.
- Token refresh only on 401; proactive refresh before expiry not implemented.
- Forgot password is placeholder; implement when backend ready.
- Some flows need UX polish: clear browse → offer → join hub → chat path; ensure navigation consistency.
- Consider caching lists (offers/hubs/notifications) to reduce refetching.

## Helpful Reference Docs

- Full feature inventory and cleanup notes: [COMPLETE_APP_STRUCTURE_ANALYSIS.md](../COMPLETE_APP_STRUCTURE_ANALYSIS.md)
- Integration patches and DTO/service summaries: [docs/INTEGRATION_SUMMARY.md](INTEGRATION_SUMMARY.md)
- Architectural plan and routing map: [docs/FE-ARCHITECTURE.md](FE-ARCHITECTURE.md)
