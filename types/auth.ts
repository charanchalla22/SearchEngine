
export interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  emailVerified: boolean;
  createdAt: string;
}

export interface SignupRequest {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface SignupResponse {
  email: string;
  maskedEmail: string;
  otpLength: number;
  expiresInSeconds: number;
  resendCooldownSeconds: number;
  verificationRequired: boolean;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: AuthUser;
}

export interface VerifyOtpRequest {
  email: string;
  otp: string;
}

export interface VerifyOtpResponse {
  verified: boolean;
  user: AuthUser;
}

export interface ResendOtpRequest {
  email: string;
}

export interface ResendOtpResponse {
  maskedEmail: string;
  expiresInSeconds: number;
  resendCooldownSeconds: number;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ForgotPasswordResponse {
  message: string;
}

export interface ResetPasswordRequest {
  token: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ResetPasswordResponse {
  message: string;
}

export interface CurrentUserResponse {
  user: AuthUser;
}
