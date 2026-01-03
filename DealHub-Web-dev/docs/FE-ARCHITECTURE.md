# DealHub Frontend Architecture (Angular) + 2‑Day Delivery Plan

This document describes the proposed Angular app structure, routing and data flows, API integration, and a focused 2‑day delivery plan to get a usable MVP aligned with the backend endpoints summary.


## Tech baseline
- Angular (standalone APIs; CLI present in this repo)
- TailwindCSS for styling (already configured)
- RxJS + Angular Signals for simple client state (no NgRx unless needed)
- HTTP proxy: `/api` and `/hubs` → `https://localhost:7068` (already configured in `proxy.conf.json`)
- Auth: JWT access + refresh tokens
- Realtime: SignalR (`/hubs/dealhub`)


## Folder structure
```
src/
  app/
    core/
      interceptors/
        auth.interceptor.ts           # Adds Authorization header; attempts refresh on 401
        error.interceptor.ts          # Normalizes API errors → toast/snackbar service
      guards/
        auth.guard.ts                 # Blocks protected routes
        role.guard.ts                 # Blocks routes by role: admin/premium/regular
      services/
        api-client.service.ts         # Thin wrapper over HttpClient for typed calls + base URL
        auth.service.ts               # login/register/me/refresh/revoke + token storage
        token.service.ts              # get/set/clear tokens, decode JWT
        user.service.ts               # /api/users/me + local user cache
        signalr.service.ts            # base connection manager for /hubs/dealhub
        notifications.service.ts      # toast/snackbar (headless)
      models/                         # DTOs and types mirrored from Swagger
        auth.dto.ts
        offer.dto.ts
        hub.dto.ts
        pagination.ts                 # PaginatedResult<T>
      state/
        session.store.ts              # signal-based store for user/session
      utils/
        date.util.ts                  # helpers for quota windows (24h/72h)
    shared/
      components/
        form-input/
        button/
        avatar/
        modal/
        pagination/
        empty-state/
      pipes/
      directives/
      ui/                             # Tailwind composables for LinkedIn-like layout
    layout/
      topbar.component.ts
      sidebar.component.ts
      shell.component.ts              # AppShell with router-outlet
    features/
      auth/
        pages/
          login.page.ts
          register.page.ts
          google-callback.page.ts     # if needed to receive tokens
        auth.routes.ts
      offers/
        pages/
          list.page.ts                # feed with filters & pagination
          create.page.ts              # create offer (respect 72h rule)
          details.page.ts             # stub until backend detail ready
        services/offers.api.ts        # GET /api/offers, POST /api/offers
        offers.routes.ts
      hubs/
        pages/
          list.page.ts                # discover/join hubs (stub until endpoints ready)
          room.page.ts                # chat room using SignalR
          create.page.ts              # create hub (respect 24h rule)
        services/hubs.api.ts          # placeholder for upcoming endpoints
        services/hubs-signalr.service.ts
        hubs.routes.ts
      subscriptions/
        pages/
          plans.page.ts               # planned
          manage.page.ts              # planned
        services/subscriptions.api.ts # planned
      admin/
        pages/
          dashboard.page.ts           # basic moderation stub
        admin.routes.ts
    app.routes.ts                      # top-level route config
    app.config.ts
    app.html                           # shell bootstrap
```


## Routing map
- `/auth/login` – public
- `/auth/register` – public
- `/offers` – protected; list with filters/pagination
- `/offers/new` – protected; premium/regular allowed; enforce 72h cooldown
- `/offers/:id` – protected; details (placeholder until backend ready)
- `/hubs` – protected; list (placeholder)
- `/hubs/new` – protected; enforce 24h cooldown
- `/hubs/:id` – protected; chat room via SignalR
- `/subscriptions` – protected; planned
- `/admin` – admin only; basic dashboard

Guards
- `AuthGuard` – checks `session.store` for user/token
- `RoleGuard` – route data: `{ roles: ['Admin'] }`


## Data & API integration
- Use the existing dev proxy: call `/api/...` and `/hubs/...` (no CORS hassles).
- Interceptors
  - `auth.interceptor`: injects `Authorization: Bearer <accessToken>`.
  - On 401/403, if a valid refresh token exists, call `/api/auth/refresh` then replay the original request once.
- Error normalization
  - Convert RFC7807 to a friendly shape: `{ message, fieldErrors? }`.
  - Show toasts/snackbars for non-field errors; bind field errors to forms.
- DTOs
  - Start with hand-written DTOs for Auth and Offers; expand using Swagger JSON later.
- Pagination helper
  - `PaginatedResult<T>` mapped exactly as in the backend guide.


## Auth flow (email/password)
1. Register: POST `/api/auth/register` → success → auto-login or redirect to login.
2. Login: POST `/api/auth/login` → store `{ accessToken, refreshToken, expiresAt, user }`.
3. Me: GET `/api/auth/me` (or `/api/users/me`) to hydrate the session on app load.
4. Refresh: background refresh via interceptor when token is expired or on 401.
5. Logout: POST `/api/auth/revoke` then clear tokens and session.


## Google OAuth (dev)
- Initiate: `window.open('/api/auth/google/login', 'oauth', features)`.
- Backend returns JSON at callback. For MVP, close the popup manually if JSON is shown and paste tokens as a temporary step, or implement a small HTML bridge page later once backend supports it.


## Offers flow
- List: GET `/api/offers` with filters and pagination.
- Create: POST `/api/offers`.
- Cooldown: limit new offer creation to once every 72h per user.
  - Client-side: compute from last created offer timestamp in list; server will enforce when backend adds constraints.


## Hubs flow
- Realtime: connect to `/hubs/dealhub` using `@microsoft/signalr` with access token.
- Room: `JoinHub(hubId)` and `SendMessage(hubId, content)`.
- REST endpoints for hubs (list/create/join/leave/messages) are planned; implement UI shell and integrate realtime messaging in the room page now. Swap in REST once live.


## Roles & feature gating
- Regular user: can create 1 hub every 24h; 1 offer every 72h.
- Premium user: same for now (extend later with higher limits if product decides).
- Admin: access to `/admin` and elevated moderation UI.


## UX notes
- Clean LinkedIn-like shell: top nav + content column; responsive.
- Login/Register: simple card centered (per provided screen), clear errors, password toggle, Google button.
- List pages: empty-states, loading skeletons, accessible forms.
- Toasters for success/error; inline field errors.


## Environment & config
- Dev uses proxy. No hard-coded API base; use relative `/api`.
- WebSocket to `/hubs/dealhub` works through the same proxy.


## Testing
- Minimal unit tests for `auth.service`, interceptors, and `offers.api`.
- Quick e2e smoke for login and loading offers list.


# 2‑Day Delivery Plan (MVP)

## Day 1 – Auth, Shell, Offers List
- Scaffolding
  - Create `core`, `shared`, `layout`, `features` folders with placeholders.
  - Add `app.routes.ts` with lazy routes for `auth`, `offers`, `hubs`, `admin`.
- Auth
  - Build `login` and `register` pages with reactive forms + validation.
  - Implement `auth.service`, `token.service`, `session.store`.
  - Implement `auth.interceptor` + `error.interceptor` and wire to providers in `app.config.ts`.
  - On login success → navigate to `/offers`.
- Layout
  - Create `AppShell` with topbar and container; add `AuthGuard` and basic `RoleGuard`.
- Offers
  - Build `offers list` page with filters, pagination, and empty-states.
  - Wire GET `/api/offers` (uses proxy). Show cards in a LinkedIn-like feed.
- Polish
  - Toast service and error mapping; loading skeleton components.

## Day 2 – Create Offer, Hubs Room (SignalR), Quotas, Admin stub
- Offers create
  - `create.page.ts` with form and client-side 72h cooldown check; POST `/api/offers`.
- Hubs
  - Implement `signalr.service` and `hubs-signalr.service`.
  - `room.page.ts`: connect, `JoinHub`, send/receive messages; message list with auto-scroll.
  - `list.page.ts` and `create.page.ts` placeholders; add 24h create cooldown logic.
- Admin
  - Minimal `/admin` page guarded by `RoleGuard`.
- Google OAuth (optional, time-permitting)
  - Popup flow and a simple bridge page if backend adds support; else leave as manual test link.
- Testing & hardening
  - Unit tests for interceptors and `offers.api`.
  - Handle token refresh edge cases; ensure logout clears state.


## Nice‑to‑have (post‑MVP)
- Generate DTOs from Swagger JSON.
- File uploads for avatars/offer images once endpoints exist.
- Notifications UI and subscriptions management.
- Advanced search and saved filters.


## Definition of Done (MVP)
- Login/Register works against real API; tokens persisted and refreshed.
- Protected shell with `/offers` feed functioning using real data.
- Create offer submits successfully and enforces client cooldown.
- Hubs room connects to SignalR, can send/receive messages in an existing hub.
- Basic admin route is role‑guarded.
