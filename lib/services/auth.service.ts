
import { apiRequest } from "@/lib/api-client";

import type {
  CurrentUserResponse,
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
} from "@/types/auth";

export const authService = {
  signup(input: SignupRequest): Promise<SignupResponse> {
    return apiRequest<SignupResponse>("/api/auth/signup", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  verifyOtp(input: VerifyOtpRequest): Promise<VerifyOtpResponse> {
    return apiRequest<VerifyOtpResponse>("/api/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  resendOtp(input: ResendOtpRequest): Promise<ResendOtpResponse> {
    return apiRequest<ResendOtpResponse>("/api/auth/resend-otp", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  login(input: LoginRequest): Promise<LoginResponse> {
    return apiRequest<LoginResponse>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  forgotPassword(
    input: ForgotPasswordRequest
  ): Promise<ForgotPasswordResponse> {
    return apiRequest<ForgotPasswordResponse>("/api/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  resetPassword(
    input: ResetPasswordRequest
  ): Promise<ResetPasswordResponse> {
    return apiRequest<ResetPasswordResponse>("/api/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },

  logout(): Promise<void> {
    return apiRequest<void>("/api/auth/logout", {
      method: "POST",
    });
  },

  me(signal?: AbortSignal): Promise<CurrentUserResponse> {
    return apiRequest<CurrentUserResponse>("/api/auth/me", {
      method: "GET",
      signal,
    });
  },
};
