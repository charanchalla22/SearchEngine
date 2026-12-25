import { apiRequest } from '@/lib/api-client';
import { devMockAuthAdapter, isDevMockEnabled } from '@/lib/dev-mock-adapter';
import type {
  AuthMeResponse,
  ForgotPasswordRequest,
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

/**
 * Proposed authentication API contract.
 * Replace endpoints only after finalizing the backend API specification.
 *
 * Production ALWAYS calls the real HTTP backend and NEVER falls back to mock adapters.
 */
export const authService = {
  async signup(input: SignupRequest, signal?: AbortSignal): Promise<SignupResponse> {
    if (isDevMockEnabled()) return devMockAuthAdapter.signup(input);
    return apiRequest<SignupResponse>('/api/auth/signup', {
      method: 'POST',
      body: input,
      signal,
    });
  },

  async login(input: LoginRequest, signal?: AbortSignal): Promise<LoginResponse> {
    if (isDevMockEnabled()) return devMockAuthAdapter.login(input);
    return apiRequest<LoginResponse>('/api/auth/login', {
      method: 'POST',
      body: input,
      signal,
    });
  },

  async verifyOtp(input: VerifyOtpRequest, signal?: AbortSignal): Promise<VerifyOtpResponse> {
    if (isDevMockEnabled()) return devMockAuthAdapter.verifyOtp(input);
    return apiRequest<VerifyOtpResponse>('/api/auth/verify-otp', {
      method: 'POST',
      body: input,
      signal,
    });
  },

  async resendOtp(input: ResendOtpRequest, signal?: AbortSignal): Promise<ResendOtpResponse> {
    if (isDevMockEnabled()) return devMockAuthAdapter.resendOtp(input);
    return apiRequest<ResendOtpResponse>('/api/auth/resend-otp', {
      method: 'POST',
      body: input,
      signal,
    });
  },

  async forgotPassword(
    input: ForgotPasswordRequest,
    signal?: AbortSignal
  ): Promise<ForgotPasswordResponse> {
    if (isDevMockEnabled()) return devMockAuthAdapter.forgotPassword();
    return apiRequest<ForgotPasswordResponse>('/api/auth/forgot-password', {
      method: 'POST',
      body: input,
      signal,
    });
  },

  async resetPassword(
    input: ResetPasswordRequest,
    signal?: AbortSignal
  ): Promise<ResetPasswordResponse> {
    if (isDevMockEnabled()) return devMockAuthAdapter.resetPassword(input);
    return apiRequest<ResetPasswordResponse>('/api/auth/reset-password', {
      method: 'POST',
      body: input,
      signal,
    });
  },

  async logout(signal?: AbortSignal): Promise<void> {
    if (isDevMockEnabled()) return devMockAuthAdapter.logout();
    return apiRequest<void>('/api/auth/logout', {
      method: 'POST',
      signal,
    });
  },

  async me(signal?: AbortSignal): Promise<AuthMeResponse> {
    if (isDevMockEnabled()) return devMockAuthAdapter.me();
    return apiRequest<AuthMeResponse>('/api/auth/me', {
      method: 'GET',
      signal,
      notifyOnUnauthorized: false,
    });
  },
};
