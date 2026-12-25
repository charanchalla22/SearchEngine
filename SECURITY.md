# Security Review & Hardening Guide

> **Scope:** Frontend application (`SearchEngine by Leedfintech`) final pre-backend hardening. Backend protections listed below are **requirements for the next phase** and are NOT enforced by this frontend repository alone.

## 1. Existing Configuration Reviewed
- `.gitignore` excludes `.env*` (except `.env.example`), `.next/`, `node_modules/`, `*.tsbuildinfo`.
- `git ls-files` confirmed only `.env.example` is tracked (no `.env` files or secrets committed).
- Fonts are self-hosted local `.woff2` files in `app/fonts/` (no external font CDN requests).
- Existing admin console (`/admin/*`) uses Firebase Google sign-in via `components/AuthContext.tsx` and Firestore collections via `lib/services/waitlist.service.ts`.

## 2. Frontend Security Changes Implemented
- **Removed public email-only waitlist lookup** from `app/status/page.tsx` to prevent email enumeration and unauthorized disclosure of registration status. Legacy `/status` now directs users to the authenticated `/waitlist/status` flow.
- **Configured HTTP security headers** in `next.config.ts`:
  - `Content-Security-Policy` (restricted `default-src 'self'`, `frame-ancestors 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, Firebase origins explicitly allowlisted for existing admin/waitlist integration).
  - `X-Content-Type-Options: nosniff`
  - `X-Frame-Options: DENY`
  - `Referrer-Policy: strict-origin-when-cross-origin`
  - `Permissions-Policy: camera=(), microphone=(), geolocation=(), interest-cohort=()`
  - `Strict-Transport-Security` gated behind `ENABLE_HSTS=true` in production (enable only once HTTPS termination is confirmed).
  - Disabled `X-Powered-By` via `poweredByHeader: false`.
- **Zero sensitive data in web storage**: New authentication state (`components/auth/UserAuthProvider.tsx`) resides strictly in memory. Passwords, OTPs, and auth tokens are never written to `localStorage`, `sessionStorage`, URL query strings, or console logs.
- **Safe redirect & URL validation**: Added `sanitizeRedirectPath` and `sanitizeExternalUrl` in `lib/validation.ts` to block open redirects (`//evil.com`, `javascript:`, external origins).
- **Sensitive form clearing & duplicate submission prevention**: Auth forms clear password and OTP fields on submit/unmount, guard against duplicate concurrent submissions, and use proper `autoComplete` attributes (`email`, `current-password`, `new-password`, `one-time-code`).
- **Production mock safety**: `lib/dev-mock-adapter.ts` is strictly gated behind `process.env.NODE_ENV !== 'production' && process.env.NEXT_PUBLIC_ENABLE_DEV_MOCK_API === 'true'`. Production builds never fall back to mock authentication, fake OTP verification, or fabricated waitlist positions.
- **Sanitized SMTP error disclosure**: `app/api/email/send/route.ts` returns generic `'SMTP delivery failed'` instead of raw internal SMTP error strings.
- **Account enumeration mitigation in UI**: Forgot-password flow always displays a generic confirmation message regardless of whether the email exists.
- **Updated `.env.example`** with placeholder-only variables.

## 3. Identified Risks & Unresolved Issues (Frontend / Existing Code)
1. **CSP `script-src 'unsafe-inline'`**: Required currently for Next.js inline bootstrap scripts and the theme-init script in `app/layout.tsx`. Upgrade to nonce-based CSP in Next.js middleware once backend/proxy deployment is finalized.
2. **Legacy Admin Bootstrap Email (`components/AuthContext.tsx`)**: Hardcoded `BOOTSTRAP_ADMIN_EMAIL` exists for the existing Firebase admin console. Replace with server-verified custom claims / RBAC in the backend integration phase.
3. **Existing `app/api/email/send/route.ts`**:
   - Verifies `emailVerified` on the Firebase ID token for `broadcast_batch` / `test_email` but does **not** verify admin role claim server-side.
   - Public `waitlist_confirmation` rate limiter (`recentConfirmations`) is in-memory per serverless instance and resets on cold start.
4. **Dependency Security Audit (`npm audit`)**: Audited dependencies returned **5 vulnerabilities (3 moderate, 2 high)**:
   - `tar <=8.0.1` (**high** — non-breaking fix available via `npm audit fix`).
   - `postcss <=8.5.11` (**high** — transitive via `next`; advisories include arbitrary file read via `sourceMappingURL` and XSS via unescaped `</style>` in CSS stringify output).
   - `next` (**moderate** — transitive via `postcss`; major upgrade `next@16.5.3` flagged as breaking).
   - `postcss-selector-parser <=6.1.5` / `@tailwindcss/typography` (**moderate** — ReDoS/CPU exhaustion in selector parsing; `npm audit fix --force` proposes downgrading `@tailwindcss/typography` to `0.5.4`).
   - Per safety rules, no automatic `--force` or breaking dependency upgrades were applied. Plan a reviewed upgrade cycle for `tar`, `postcss`, and Next.js before production launch.
5. **Existing Firestore Waitlist Writes**: `lib/services/waitlist.service.ts` remains active for backward compatibility with existing registrations. Verify Firestore Security Rules enforce strict least-privilege read/write access until migrated to the dedicated backend API.

## 4. Required Backend Security Controls (Next Phase — Not Yet Implemented)
- Server-side schema validation and sanitization on every endpoint.
- Password hashing with **Argon2id** (or managed established auth provider).
- Secure `HttpOnly`, `SameSite=Lax` (or `Strict`), `Secure` session cookies.
- CSRF protection (anti-CSRF token or double-submit / strict `Origin` verification) for cookie-authenticated mutations.
- Restricted CORS allowlist (never `*` with credentials).
- Rate limiting & exponential backoff on login, signup, OTP verification, OTP resend, forgot-password, and waitlist join.
- OTP expiration (e.g., 5 minutes), attempt limits, and single-use invalidation.
- Password reset token expiration (e.g., 15–30 minutes), hashing at rest, and single-use invalidation.
- Protection against account enumeration across signup, login, and password reset.
- Server-side authorization verifying the authenticated user owns the requested waitlist record on `GET /api/waitlist/status`.
- Duplicate waitlist registration prevention via database unique constraint / normalized email index.
- Session rotation on login/privilege change and server-side revocation on logout/password reset.
- Privacy-safe structured logging (never log passwords, OTPs, cookies, reset tokens, or raw PII).
- Database row-level / network access restrictions and encrypted transport/storage.
