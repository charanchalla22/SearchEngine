import { z } from 'zod';

/**
 * Configurable OTP digit count — defaults to 6 and can be overridden via
 * NEXT_PUBLIC_OTP_LENGTH to match finalized backend requirements.
 */
export const OTP_LENGTH = (() => {
  const raw = Number(process.env.NEXT_PUBLIC_OTP_LENGTH);
  if (Number.isInteger(raw) && raw >= 4 && raw <= 8) return raw;
  return 6;
})();

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, 'Please enter your email address.')
  .email('Enter a valid email address, like you@company.com.')
  .max(254, 'Email address is too long.');

export const passwordPolicySchema = z
  .string()
  .min(10, 'Use at least 10 characters.')
  .max(128, 'Password must be 128 characters or fewer.')
  .refine((val) => /[a-z]/.test(val), 'Include at least one lowercase letter.')
  .refine((val) => /[A-Z]/.test(val), 'Include at least one uppercase letter.')
  .refine((val) => /\d/.test(val), 'Include at least one number.')
  .refine((val) => /[^A-Za-z0-9]/.test(val), 'Include at least one symbol.');

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'Please enter your password.').max(128),
});

export const signupSchema = z
  .object({
    fullName: z
      .string()
      .trim()
      .min(2, 'Enter your full name (at least 2 characters).')
      .max(120, 'Name must be 120 characters or fewer.'),
    email: emailSchema,
    password: passwordPolicySchema,
    confirmPassword: z.string().min(1, 'Please confirm your password.'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const forgotPasswordSchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    newPassword: passwordPolicySchema,
    confirmPassword: z.string().min(1, 'Please confirm your new password.'),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const otpSchema = z
  .string()
  .trim()
  .regex(new RegExp(`^\\d{${OTP_LENGTH}}$`), `Enter all ${OTP_LENGTH} numeric digits.`);

export interface PasswordStrengthResult {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Too weak' | 'Weak' | 'Fair' | 'Strong' | 'Very strong';
  checks: {
    length: boolean;
    lowercase: boolean;
    uppercase: boolean;
    number: boolean;
    symbol: boolean;
  };
}

export function evaluatePasswordStrength(password: string): PasswordStrengthResult {
  const checks = {
    length: password.length >= 10,
    lowercase: /[a-z]/.test(password),
    uppercase: /[A-Z]/.test(password),
    number: /\d/.test(password),
    symbol: /[^A-Za-z0-9]/.test(password),
  };

  if (!password) {
    return { score: 0, label: 'Too weak', checks };
  }

  const passed = Object.values(checks).filter(Boolean).length;
  const bonus = password.length >= 14 ? 1 : 0;
  const raw = Math.min(4, Math.max(0, passed - 1 + bonus)) as 0 | 1 | 2 | 3 | 4;

  const labels: Record<0 | 1 | 2 | 3 | 4, PasswordStrengthResult['label']> = {
    0: 'Too weak',
    1: 'Weak',
    2: 'Fair',
    3: 'Strong',
    4: 'Very strong',
  };

  return { score: raw, label: labels[raw], checks };
}

/**
 * Masks an email address for UI confirmation without revealing the full local part.
 * e.g. "elena.vance@company.com" -> "el***@company.com"
 */
export function maskEmailAddress(email: string): string {
  const trimmed = email.trim();
  const atIndex = trimmed.indexOf('@');
  if (atIndex <= 0) return 'your email address';
  const local = trimmed.slice(0, atIndex);
  const domain = trimmed.slice(atIndex + 1);
  if (local.length <= 2) return `${local[0] ?? '*'}***@${domain}`;
  return `${local.slice(0, 2)}***@${domain}`;
}

/**
 * Validates internal redirect targets strictly to prevent open redirect attacks.
 * Rejects protocol-relative URLs (//evil.com), external origins, javascript: URIs, etc.
 */
export function sanitizeRedirectPath(
  candidate: string | null | undefined,
  fallback = '/waitlist/status'
): string {
  if (!candidate || typeof candidate !== 'string') return fallback;
  const trimmed = candidate.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//') || trimmed.includes('\\')) {
    return fallback;
  }
  if (/^\/[a-zA-Z]+:/.test(trimmed)) return fallback;
  try {
    const parsed = new URL(trimmed, 'http://localhost');
    if (parsed.origin !== 'http://localhost') return fallback;
    return `${parsed.pathname}${parsed.search}${parsed.hash}`;
  } catch {
    return fallback;
  }
}

/**
 * Validates an optional external URL strictly allowing only http: and https:.
 */
export function sanitizeExternalUrl(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
