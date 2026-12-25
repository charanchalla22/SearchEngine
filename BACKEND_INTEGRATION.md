# Backend Integration Guide

This guide describes how to connect the finalized SearchEngine frontend to the real backend API in the next phase.

## 1. Environment Variables

Copy `.env.example` to `.env.local` (never commit `.env.local`):

| Variable | Purpose | Production Value |
|---|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | API origin for backend requests (empty = same-origin `/api/*`) | `https://api.yourdomain.com` or empty |
| `NEXT_PUBLIC_OTP_LENGTH` | Number of digits in OTP verification input (4–8) | Must match backend (default `6`) |
| `NEXT_PUBLIC_ENABLE_DEV_MOCK_API` | Enables in-memory dev preview adapter | **`false`** (ignored in production builds) |
| `ENABLE_HSTS` | Enables `Strict-Transport-Security` header in `next.config.ts` | `true` once HTTPS is confirmed |

## 2. Replacing Development Adapters

All API traffic is already centralized behind two typed service modules:
- `lib/services/auth.service.ts` — calls `/api/auth/*` via `lib/api-client.ts`
- `lib/services/waitlist-api.service.ts` — calls `/api/waitlist/*` via `lib/api-client.ts`

In production (`NODE_ENV === 'production'`), `isDevMockEnabled()` always returns `false`, so the frontend will **never** use `lib/dev-mock-adapter.ts`. Once the real backend routes are live, you can optionally delete `lib/dev-mock-adapter.ts` and remove the `isDevMockEnabled()` branches.

The existing Firestore service (`lib/services/waitlist.service.ts`) powering the landing page waitlist form and `/admin/*` console was preserved intentionally so existing registrations are never broken. When ready to cut over:
1. Switch `components/scenes/WaitlistScene.tsx` submission handler to `waitlistApiService.join(...)`.
2. Migrate existing Firestore waitlist records into the backend database, preserving original `createdAt` timestamps for fair queue ordering.
3. Remove unused Firebase client config & tighten CSP `connect-src` / `frame-src` in `next.config.ts`.

## 3. Authentication Flow

1. **Signup (`/signup`)**: `POST /api/auth/signup` -> stores masked email metadata in memory -> navigates to `/verify-otp`.
2. **Verify OTP (`/verify-otp`)**: `POST /api/auth/verify-otp` -> backend sets `HttpOnly` session cookie -> navigates to `/waitlist/status`.
3. **Login (`/login`)**: `POST /api/auth/login` -> backend sets `HttpOnly` session cookie -> navigates to sanitized `next` path (default `/waitlist/status`).
4. **Forgot / Reset Password (`/forgot-password`, `/reset-password?token=...`)**: Backend emails expiring single-use reset link pointing to `/reset-password?token=<token>`. Frontend sends token + new password to `POST /api/auth/reset-password`.
5. **Session Expiry**: Any `401` on a session-bound request (`notifyOnUnauthorized: true`) dispatches `SESSION_EXPIRED_EVENT`, clearing in-memory user state and prompting re-authentication.

## 4. Waitlist Position Calculation Requirements

On `GET /api/waitlist/status`:
- Authenticate the caller from the HttpOnly session cookie.
- Look up the waitlist membership linked to the authenticated account / verified email.
- Compute deterministic queue position server-side (e.g., `COUNT(*) WHERE status IN ('waiting', 'under_review') AND (created_at, id) < (user.created_at, user.id) + 1`), ensuring `peopleAhead = Math.max(0, position - 1)`.
- Never expose other users' emails, names, or IDs.
- Keep `account` creation separate from `waitlist` membership unless explicitly linked after email verification.

## 5. Integration Checklist

- [ ] Implement all endpoints in `API_CONTRACT.md` with strict server-side validation.
- [ ] Enforce every control in `SECURITY.md` §4.
- [ ] Configure CORS with exact frontend origin and `Access-Control-Allow-Credentials: true` (if cross-origin).
- [ ] Configure `Set-Cookie` with `HttpOnly; Secure; SameSite=Lax`.
- [ ] Confirm `NEXT_PUBLIC_ENABLE_DEV_MOCK_API=false` and `ENABLE_HSTS=true` in production.
- [ ] Test OTP invalid/expired/resend/paste flows against real email delivery.
- [ ] Test waitlist status states (`waiting`, `invited`, `approved`, `not_registered`, `unauthenticated`, `429`).
- [ ] Verify `npm audit` and remove `lib/dev-mock-adapter.ts` if no longer needed for local dev.
