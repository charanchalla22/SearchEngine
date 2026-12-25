'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { authService } from '@/lib/services/auth.service';
import { normalizeUnknownError, SESSION_EXPIRED_EVENT } from '@/lib/api-client';
import type { ApiClientError } from '@/types/api';
import type {
  AuthUser,
  ForgotPasswordRequest,
  ForgotPasswordResponse,
  LoginRequest,
  ResendOtpRequest,
  ResendOtpResponse,
  ResetPasswordRequest,
  ResetPasswordResponse,
  SignupRequest,
  SignupResponse,
  VerifyOtpRequest,
} from '@/types/auth';

export type AuthStatus = 'idle' | 'checking' | 'authenticated' | 'unauthenticated';

export interface PendingVerification {
  email: string;
  maskedEmail: string;
  otpLength: number;
  expiresInSeconds: number;
  resendCooldownSeconds: number;
}

interface UserAuthContextValue {
  user: AuthUser | null;
  status: AuthStatus;
  error: ApiClientError | null;
  pendingVerification: PendingVerification | null;
  sessionExpired: boolean;
  clearError: () => void;
  clearPendingVerification: () => void;
  checkSession: (signal?: AbortSignal) => Promise<AuthUser | null>;
  signup: (input: SignupRequest) => Promise<SignupResponse>;
  login: (input: LoginRequest) => Promise<AuthUser>;
  verifyOtp: (input: VerifyOtpRequest) => Promise<AuthUser>;
  resendOtp: (input: ResendOtpRequest) => Promise<ResendOtpResponse>;
  forgotPassword: (input: ForgotPasswordRequest) => Promise<ForgotPasswordResponse>;
  resetPassword: (input: ResetPasswordRequest) => Promise<ResetPasswordResponse>;
  logout: () => Promise<void>;
}

const UserAuthContext = createContext<UserAuthContextValue | null>(null);

/**
 * Backend-ready user authentication state provider.
 * - Strictly keeps auth state in memory (never writes tokens, passwords, or OTPs to web storage).
 * - Session check is lazy (`checkSession`) so the public landing page makes zero premature API calls.
 */
export function UserAuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [status, setStatus] = useState<AuthStatus>('idle');
  const [error, setError] = useState<ApiClientError | null>(null);
  const [pendingVerification, setPendingVerification] = useState<PendingVerification | null>(null);
  const [sessionExpired, setSessionExpired] = useState(false);

  const checkAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const onExpired = () => {
      setUser(null);
      setStatus('unauthenticated');
      setSessionExpired(true);
    };
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired);
    return () => {
      window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired);
      checkAbortRef.current?.abort();
    };
  }, []);

  const clearError = useCallback(() => setError(null), []);
  const clearPendingVerification = useCallback(() => setPendingVerification(null), []);

  const checkSession = useCallback(async (signal?: AbortSignal): Promise<AuthUser | null> => {
    checkAbortRef.current?.abort();
    const controller = new AbortController();
    checkAbortRef.current = controller;

    if (signal) {
      signal.addEventListener('abort', () => controller.abort(), { once: true });
    }

    setStatus('checking');
    setError(null);

    try {
      const res = await authService.me(controller.signal);
      setUser(res.user);
      setStatus('authenticated');
      setSessionExpired(false);
      return res.user;
    } catch (err) {
      const normalized = normalizeUnknownError(err);
      if (normalized.code === 'ABORTED') return null;
      if (normalized.code === 'UNAUTHENTICATED') {
        setUser(null);
        setStatus('unauthenticated');
        return null;
      }
      setUser(null);
      setStatus('unauthenticated');
      setError(normalized);
      return null;
    } finally {
      if (checkAbortRef.current === controller) {
        checkAbortRef.current = null;
      }
    }
  }, []);

  const signup = useCallback(async (input: SignupRequest): Promise<SignupResponse> => {
    setError(null);
    try {
      const res = await authService.signup(input);
      if (res.verificationRequired) {
        setPendingVerification({
          email: res.email,
          maskedEmail: res.maskedEmail,
          otpLength: res.otpLength,
          expiresInSeconds: res.expiresInSeconds,
          resendCooldownSeconds: res.resendCooldownSeconds,
        });
      }
      return res;
    } catch (err) {
      const normalized = normalizeUnknownError(err);
      setError(normalized);
      throw normalized;
    }
  }, []);

  const login = useCallback(async (input: LoginRequest): Promise<AuthUser> => {
    setError(null);
    setSessionExpired(false);
    try {
      const res = await authService.login(input);
      setUser(res.user);
      setStatus('authenticated');
      return res.user;
    } catch (err) {
      const normalized = normalizeUnknownError(err);
      setError(normalized);
      throw normalized;
    }
  }, []);

  const verifyOtp = useCallback(async (input: VerifyOtpRequest): Promise<AuthUser> => {
    setError(null);
    setSessionExpired(false);
    try {
      const res = await authService.verifyOtp(input);
      setUser(res.user);
      setStatus('authenticated');
      setPendingVerification(null);
      return res.user;
    } catch (err) {
      const normalized = normalizeUnknownError(err);
      setError(normalized);
      throw normalized;
    }
  }, []);

  const resendOtp = useCallback(
    async (input: ResendOtpRequest): Promise<ResendOtpResponse> => {
      setError(null);
      try {
        const res = await authService.resendOtp(input);
        setPendingVerification((prev) => ({
          email: input.email,
          maskedEmail: res.maskedEmail,
          otpLength: prev?.otpLength ?? 6,
          expiresInSeconds: res.expiresInSeconds,
          resendCooldownSeconds: res.resendCooldownSeconds,
        }));
        return res;
      } catch (err) {
        const normalized = normalizeUnknownError(err);
        setError(normalized);
        throw normalized;
      }
    },
    []
  );

  const forgotPassword = useCallback(
    async (input: ForgotPasswordRequest): Promise<ForgotPasswordResponse> => {
      setError(null);
      try {
        return await authService.forgotPassword(input);
      } catch (err) {
        const normalized = normalizeUnknownError(err);
        setError(normalized);
        throw normalized;
      }
    },
    []
  );

  const resetPassword = useCallback(
    async (input: ResetPasswordRequest): Promise<ResetPasswordResponse> => {
      setError(null);
      try {
        return await authService.resetPassword(input);
      } catch (err) {
        const normalized = normalizeUnknownError(err);
        setError(normalized);
        throw normalized;
      }
    },
    []
  );

  const logout = useCallback(async (): Promise<void> => {
    setError(null);
    try {
      await authService.logout();
    } catch {
      // Clear local client state regardless so the UI never holds a stale authenticated state
    } finally {
      setUser(null);
      setStatus('unauthenticated');
      setPendingVerification(null);
    }
  }, []);

  const value = useMemo<UserAuthContextValue>(
    () => ({
      user,
      status,
      error,
      pendingVerification,
      sessionExpired,
      clearError,
      clearPendingVerification,
      checkSession,
      signup,
      login,
      verifyOtp,
      resendOtp,
      forgotPassword,
      resetPassword,
      logout,
    }),
    [
      user,
      status,
      error,
      pendingVerification,
      sessionExpired,
      clearError,
      clearPendingVerification,
      checkSession,
      signup,
      login,
      verifyOtp,
      resendOtp,
      forgotPassword,
      resetPassword,
      logout,
    ]
  );

  return <UserAuthContext.Provider value={value}>{children}</UserAuthContext.Provider>;
}

export function useUserAuth(): UserAuthContextValue {
  const ctx = useContext(UserAuthContext);
  if (!ctx) {
    throw new Error('useUserAuth must be used inside UserAuthProvider.');
  }
  return ctx;
}
