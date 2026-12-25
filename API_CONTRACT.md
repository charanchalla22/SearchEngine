# SearchEngine API Contract (Proposed)

> **Status:** Proposed frontend contract awaiting backend integration.
> All endpoints below use cookie-based authentication (`credentials: 'include'`) and JSON request/response bodies. The frontend accepts either raw payload JSON or `{ "success": true, "data": ... }` envelopes.

## Common Error Format

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR | UNAUTHENTICATED | FORBIDDEN | NOT_FOUND | CONFLICT | INVALID_OTP | OTP_EXPIRED | TOKEN_INVALID | TOKEN_EXPIRED | RATE_LIMITED | BACKEND_UNAVAILABLE",
    "message": "Safe, user-facing error message",
    "fieldErrors": { "email": "Optional field-level validation message" },
    "retryAfterSeconds": 30
  }
}
```

Do not return stack traces, SQL errors, SMTP internals, or account-existence leaks in error responses.

---

## Authentication Endpoints

### `POST /api/auth/signup`
Creates a pending user account and initiates email OTP verification.

**Request:**
```json
{
  "fullName": "Elena Vance",
  "email": "elena@company.com",
  "password": "StrongPassword!123",
  "confirmPassword": "StrongPassword!123"
}
```

**Response (`201 Created` / `200 OK`):**
```json
{
  "email": "elena@company.com",
  "maskedEmail": "el***@company.com",
  "otpLength": 6,
  "expiresInSeconds": 300,
  "resendCooldownSeconds": 30,
  "verificationRequired": true
}
```

**Expected Errors:** `400 VALIDATION_ERROR`, `409 CONFLICT`, `429 RATE_LIMITED`.

---

### `POST /api/auth/verify-otp`
Verifies a single-use numeric OTP and establishes an HttpOnly session cookie.

**Request:**
```json
{
  "email": "elena@company.com",
  "otp": "123456"
}
```

**Response (`200 OK`):** Sets `HttpOnly; SameSite=Lax; Secure` session cookie and returns:
```json
{
  "verified": true,
  "user": {
    "id": "usr_...",
    "fullName": "Elena Vance",
    "email": "elena@company.com",
    "emailVerified": true,
    "createdAt": "2026-12-24T09:00:00.000Z"
  }
}
```

**Expected Errors:** `400 INVALID_OTP`, `400 OTP_EXPIRED`, `429 RATE_LIMITED`.

---

### `POST /api/auth/resend-otp`
Issues a fresh verification code and invalidates previous unused OTPs.

**Request:** `{ "email": "elena@company.com" }`

**Response (`200 OK`):**
```json
{
  "maskedEmail": "el***@company.com",
  "expiresInSeconds": 300,
  "resendCooldownSeconds": 30
}
```

**Expected Errors:** `429 RATE_LIMITED`.

---

### `POST /api/auth/login`
Authenticates an existing user and sets an HttpOnly session cookie.

**Request:**
```json
{
  "email": "elena@company.com",
  "password": "StrongPassword!123"
}
```

**Response (`200 OK`):**
```json
{
  "user": {
    "id": "usr_...",
    "fullName": "Elena Vance",
    "email": "elena@company.com",
    "emailVerified": true,
    "createdAt": "2026-12-24T09:00:00.000Z"
  }
}
```

**Expected Errors:** `400 VALIDATION_ERROR`, `401 UNAUTHENTICATED` (generic message; avoid revealing whether the email exists), `429 RATE_LIMITED`.

---

### `POST /api/auth/forgot-password`
Requests a password reset email. Always return a generic success response regardless of whether the email exists.

**Request:** `{ "email": "elena@company.com" }`

**Response (`200 OK`):**
```json
{
  "message": "If an account exists for that email address, we have sent password reset instructions."
}
```

**Expected Errors:** `400 VALIDATION_ERROR`, `429 RATE_LIMITED`.

---

### `POST /api/auth/reset-password`
Completes password reset using a backend-issued, expiring, single-use token.

**Request:**
```json
{
  "token": "backend_issued_reset_token",
  "newPassword": "NewStrongPassword!456",
  "confirmPassword": "NewStrongPassword!456"
}
```

**Response (`200 OK`):** `{ "message": "Your password has been updated." }`

**Expected Errors:** `400 TOKEN_INVALID`, `400 TOKEN_EXPIRED`, `400 VALIDATION_ERROR`, `429 RATE_LIMITED`.

---

### `POST /api/auth/logout`
Revokes the current server-side session and clears the session cookie.

**Auth:** Optional/Cookie session.

**Response (`204 No Content` or `200 OK`).**

---

### `GET /api/auth/me`
Returns the currently authenticated user profile derived from the HttpOnly session cookie.

**Auth:** Required (`401 UNAUTHENTICATED` if missing/expired).

**Response (`200 OK`):**
```json
{
  "user": {
    "id": "usr_...",
    "fullName": "Elena Vance",
    "email": "elena@company.com",
    "emailVerified": true,
    "createdAt": "2026-12-24T09:00:00.000Z"
  }
}
```

---

## Waitlist Endpoints

### `POST /api/waitlist/join`
Registers a waitlist application. Account creation and waitlist membership remain logically separate unless the backend explicitly links them by verified email.

**Request:**
```json
{
  "fullName": "Elena Vance",
  "email": "elena@company.com",
  "organization": "Vance AI Labs",
  "role": "Developer",
  "useCase": "AI Agents",
  "deploymentInterest": "Cloud",
  "notes": "Research workflow with cited sources",
  "consent": true
}
```

**Response (`201 Created` / `200 OK`):**
```json
{
  "referenceId": "SE-2026-XXXXXX",
  "status": "waiting",
  "alreadyRegistered": false,
  "registeredAt": "2026-12-24T09:00:00.000Z"
}
```

**Expected Errors:** `400 VALIDATION_ERROR`, `409 CONFLICT`, `429 RATE_LIMITED`.

---

### `GET /api/waitlist/status`
Returns the authenticated user's own waitlist status and computed queue position. **Public email-only lookup MUST NOT be exposed.**

**Auth:** Required (`401 UNAUTHENTICATED` if unauthenticated).

**Response (`200 OK`):**
```json
{
  "registered": true,
  "status": "waiting | under_review | invited | approved | not_registered | rejected",
  "referenceId": "SE-2026-XXXXXX",
  "position": 128,
  "peopleAhead": 127,
  "registeredAt": "2026-12-24T09:00:00.000Z",
  "invitationSentAt": null
}
```

When the authenticated user is not registered on the waitlist:
```json
{
  "registered": false,
  "status": "not_registered"
}
```
