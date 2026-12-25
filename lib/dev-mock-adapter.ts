/**
 * Isolated development-only mock adapter for UI verification before backend integration.
 *
 * SECURITY GUARANTEES:
 * - Strictly disabled when NODE_ENV === 'production'.
 * - Strictly disabled unless NEXT_PUBLIC_ENABLE_DEV_MOCK_API === 'true'.
 * - Never persists passwords, OTPs, or tokens to localStorage/sessionStorage.
 * - Never runs in production builds.
 */
import { ApiClientError } from '@/types/api';
import type {
  AuthMeResponse,
  AuthUser,
  ForgotPasswordResponse,
  LoginRequest,
  LoginResponse,
  ResendOtpRequest,
  ResendOtpResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
  SignupRequest,
  SignupResponse,
  VerifyOtpRequest,
  VerifyOtpResponse,
} from '@/types/auth';
import type { WaitlistJoinRequest, WaitlistJoinResponse, WaitlistStatusData } from '@/types/waitlist';
import { maskEmailAddress, OTP_LENGTH } from '@/lib/validation';

export function isDevMockEnabled(): boolean {
  return (
    process.env.NODE_ENV !== 'production' &&
    process.env.NEXT_PUBLIC_ENABLE_DEV_MOCK_API === 'true'
  );
}

// Ephemeral in-memory state cleared automatically on page reload (development only)
let mockCurrentUser: AuthUser | null = null;
let mockPendingEmail: string | null = null;

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const devMockAuthAdapter = {
  async signup(input: SignupRequest): Promise<SignupResponse> {
    await delay(450);
    mockPendingEmail = input.email.trim().toLowerCase();
    return {
      email: mockPendingEmail,
      maskedEmail: maskEmailAddress(mockPendingEmail),
      otpLength: OTP_LENGTH,
      expiresInSeconds: 300,
      resendCooldownSeconds: 30,
      verificationRequired: true,
    };
  },

  async login(input: LoginRequest): Promise<LoginResponse> {
    await delay(450);
    const email = input.email.trim().toLowerCase();
    mockCurrentUser = {
      id: 'dev-preview-user',
      fullName: email.split('@')[0] || 'Preview User',
      email,
      emailVerified: true,
      createdAt: new Date().toISOString(),
    };
    return { user: mockCurrentUser };
  },

  async verifyOtp(input: VerifyOtpRequest): Promise<VerifyOtpResponse> {
    await delay(450);
    if (input.otp === '000000') {
      throw new ApiClientError({
        code: 'OTP_EXPIRED',
        status: 400,
        message: 'That verification code has expired. Request a new code to continue.',
      });
    }
    if (input.otp === '111111') {
      throw new ApiClientError({
        code: 'INVALID_OTP',
        status: 400,
        message: 'The verification code is incorrect. Please check and try again.',
      });
    }
    const email = (input.email || mockPendingEmail || '').trim().toLowerCase();
    mockCurrentUser = {
      id: 'dev-preview-user',
      fullName: email.split('@')[0] || 'Preview User',
      email,
      emailVerified: true,
      createdAt: new Date().toISOString(),
    };
    mockPendingEmail = null;
    return { user: mockCurrentUser, verified: true };
  },

  async resendOtp(input: ResendOtpRequest): Promise<ResendOtpResponse> {
    await delay(350);
    return {
      maskedEmail: maskEmailAddress(input.email),
      expiresInSeconds: 300,
      resendCooldownSeconds: 30,
    };
  },

  async forgotPassword(): Promise<ForgotPasswordResponse> {
    await delay(400);
    return {
      message:
        'If an account exists for that email address, we have sent password reset instructions.',
    };
  },

  async resetPassword(input: ResetPasswordRequest): Promise<ResetPasswordResponse> {
    await delay(450);
    if (!input.token || input.token === 'expired') {
      throw new ApiClientError({
        code: 'TOKEN_EXPIRED',
        status: 400,
        message: 'This password reset link has expired. Request a new link to continue.',
      });
    }
    if (input.token === 'invalid') {
      throw new ApiClientError({
        code: 'TOKEN_INVALID',
        status: 400,
        message: 'This password reset link is invalid.',
      });
    }
    return { message: 'Your password has been updated. You can now sign in.' };
  },

  async logout(): Promise<void> {
    await delay(200);
    mockCurrentUser = null;
    mockPendingEmail = null;
  },

  async me(): Promise<AuthMeResponse> {
    await delay(250);
    if (!mockCurrentUser) {
      throw new ApiClientError({
        code: 'UNAUTHENTICATED',
        status: 401,
        message: 'Please sign in to continue.',
      });
    }
    return { user: mockCurrentUser };
  },
};

export const devMockWaitlistAdapter = {
  async join(input: WaitlistJoinRequest): Promise<WaitlistJoinResponse> {
    await delay(450);
    return {
      referenceId: 'PREVIEW-ONLY',
      status: 'waiting',
      alreadyRegistered: false,
      registeredAt: new Date().toISOString(),
    };
  },

  async getStatus(): Promise<WaitlistStatusData> {
    await delay(400);
    if (!mockCurrentUser) {
      throw new ApiClientError({
        code: 'UNAUTHENTICATED',
        status: 401,
        message: 'Sign in to view your waitlist position.',
      });
    }
    // Intentionally returns no fabricated queue position; backend supplies real numbers.
    return {
      registered: false,
      status: 'not_registered',
      message:
        'Development preview mode is active. Real queue positions are supplied by the authenticated backend.',
    };
  },
};
