'use client';

import React, { useEffect, useId, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  MailCheck,
  RefreshCw,
  ServerOff,
  Sparkles,
  WifiOff,
  XCircle,
} from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { QueuePositionCounter } from '@/components/waitlist/QueuePositionCounter';
import StarBorder from '@/components/ui/StarBorder';
import { LoadingButton, LoadingButtonContent } from '@/components/ui/LoadingButton';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useAuth } from '@/hooks/useAuth';
import { useWaitlist } from '@/hooks/useWaitlist';
import { emailSchema, maskEmailAddress, OTP_LENGTH } from '@/lib/validation';
import { ApiClientError } from '@/types/api';
import { cn } from '@/lib/utils';

type LookupStep =
  | 'email'
  | 'otp'
  | 'result'
  | 'backend_unavailable'
  | 'network_error'
  | 'error';

function formatIsoDate(iso?: string): string {
  if (!iso) return '—';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

function membershipStatusLabel(status?: string): string {
  switch (status) {
    case 'invited':
      return 'Invited to early access';
    case 'approved':
      return 'Approved for access';
    case 'under_review':
      return 'Under review';
    case 'rejected':
      return 'Not selected for this cohort';
    case 'waiting':
    default:
      return 'Waiting for early access';
  }
}

export function WaitlistStatusView() {
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === 'light';
  const { user, checkSession, resendOtp, verifyOtp } = useAuth();
  const { statusData, isRefreshing, fetchStatus, resetWaitlist } = useWaitlist();

  const emailId = useId();
  const otpLegendId = useId();

  // Always starts on the email form — NEVER triggers an automatic membership lookup on mount!
  const [step, setStep] = useState<LookupStep>('email');
  const [email, setEmail] = useState('');
  const [verifiedEmail, setVerifiedEmail] = useState('');
  const [emailError, setEmailError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Inline OTP verification state (never placed in URL query params)
  const [digits, setDigits] = useState<string[]>(() => Array(OTP_LENGTH).fill(''));
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpErrorKind, setOtpErrorKind] = useState<'invalid' | 'expired' | 'generic' | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);
  const lookupAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      lookupAbortRef.current?.abort();
      setDigits(Array(OTP_LENGTH).fill(''));
    };
  }, []);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  const cancelPendingRequest = () => {
    lookupAbortRef.current?.abort();
    lookupAbortRef.current = null;
  };

  const resetToEmail = () => {
    cancelPendingRequest();
    resetWaitlist();
    setStep('email');
    setEmailError(null);
    setStatusMessage(null);
    setOtpError(null);
    setOtpErrorKind(null);
    setDigits(Array(OTP_LENGTH).fill(''));
    setCountdown(0);
    setVerifiedEmail('');
  };

  const loadAuthenticatedStatus = async () => {
    const data = await fetchStatus();
    if (data) {
      setStep('result');
      return;
    }
    setStep('backend_unavailable');
    setStatusMessage(
      'The waitlist status service is not connected yet. Real queue positions are never fabricated.'
    );
  };

  const handleCheckEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;

    setEmailError(null);
    setStatusMessage(null);
    setOtpError(null);
    setOtpErrorKind(null);

    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      setEmailError(parsed.error.issues[0]?.message ?? 'Enter a valid email address.');
      return;
    }

    const normalized = parsed.data;
    cancelPendingRequest();
    const controller = new AbortController();
    lookupAbortRef.current = controller;

    setSubmitting(true);
    try {
      // 1. If current in-memory session already matches this verified email, fetch status directly
      let activeUser = user;
      if (!activeUser) {
        activeUser = await checkSession(controller.signal);
      }

      if (controller.signal.aborted) return;

      if (activeUser && activeUser.emailVerified && activeUser.email.toLowerCase() === normalized) {
        setVerifiedEmail(normalized);
        await loadAuthenticatedStatus();
        return;
      }

      // 2. Otherwise require email OTP verification before revealing any private membership info
      const res = await resendOtp({ email: normalized });
      if (controller.signal.aborted) return;
      setVerifiedEmail(normalized);
      setCountdown(res.resendCooldownSeconds ?? 30);
      setDigits(Array(OTP_LENGTH).fill(''));
      setStatusMessage(
        `If ${res.maskedEmail} matches a waitlist record, a verification code has been sent.`
      );
      setStep('otp');
      window.setTimeout(() => inputRefs.current[0]?.focus(), 80);
    } catch (err) {
      if (controller.signal.aborted) return;
      if (err instanceof ApiClientError) {
        if (err.code === 'ABORTED') return;
        if (err.code === 'BACKEND_UNAVAILABLE' || err.code === 'NOT_FOUND') {
          setStatusMessage(err.message);
          setStep('backend_unavailable');
          return;
        }
        if (err.code === 'NETWORK_ERROR' || err.code === 'TIMEOUT') {
          setStatusMessage(err.message);
          setStep('network_error');
          return;
        }
        setStatusMessage(err.message);
        setStep('error');
        return;
      }
      setStatusMessage('Unable to verify your waitlist request right now. Please try again.');
      setStep('error');
    } finally {
      if (lookupAbortRef.current === controller) {
        lookupAbortRef.current = null;
      }
      setSubmitting(false);
    }
  };

  const applyOtpAt = (index: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, '');
    if (!cleaned) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = '';
        return next;
      });
      return;
    }

    setOtpError(null);
    setOtpErrorKind(null);

    if (cleaned.length > 1) {
      const next = [...digits];
      const chars = cleaned.slice(0, OTP_LENGTH).split('');
      for (let i = 0; i < OTP_LENGTH; i++) {
        if (i < chars.length) next[i] = chars[i];
      }
      setDigits(next);
      inputRefs.current[Math.min(OTP_LENGTH - 1, chars.length - 1)]?.focus();
      return;
    }

    setDigits((prev) => {
      const next = [...prev];
      next[index] = cleaned;
      return next;
    });
    if (index < OTP_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      e.preventDefault();
      setDigits((prev) => {
        const next = [...prev];
        next[index - 1] = '';
        return next;
      });
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '');
    if (!pasted) return;
    const next = Array(OTP_LENGTH).fill('');
    pasted
      .slice(0, OTP_LENGTH)
      .split('')
      .forEach((ch, idx) => {
        next[idx] = ch;
      });
    setDigits(next);
    setOtpError(null);
    setOtpErrorKind(null);
    inputRefs.current[Math.min(OTP_LENGTH - 1, pasted.length - 1)]?.focus();
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (verifying || !verifiedEmail) return;

    const code = digits.join('');
    if (code.length !== OTP_LENGTH) {
      setOtpErrorKind('invalid');
      setOtpError(`Enter all ${OTP_LENGTH} digits from your verification email.`);
      return;
    }

    setVerifying(true);
    setOtpError(null);
    setOtpErrorKind(null);
    try {
      await verifyOtp({ email: verifiedEmail, otp: code });
      setDigits(Array(OTP_LENGTH).fill(''));
      await loadAuthenticatedStatus();
    } catch (err) {
      setDigits(Array(OTP_LENGTH).fill(''));
      if (err instanceof ApiClientError && err.code === 'OTP_EXPIRED') {
        setOtpErrorKind('expired');
        setOtpError(err.message);
      } else if (err instanceof ApiClientError && err.code === 'INVALID_OTP') {
        setOtpErrorKind('invalid');
        setOtpError(err.message);
      } else if (err instanceof ApiClientError && err.code === 'BACKEND_UNAVAILABLE') {
        setStatusMessage(err.message);
        setStep('backend_unavailable');
      } else if (err instanceof ApiClientError && err.code === 'NETWORK_ERROR') {
        setStatusMessage(err.message);
        setStep('network_error');
      } else {
        setOtpErrorKind('generic');
        setOtpError(err instanceof Error ? err.message : 'Verification failed. Please retry.');
      }
      inputRefs.current[0]?.focus();
    } finally {
      setVerifying(false);
    }
  };

  const handleResendCode = async () => {
    if (countdown > 0 || resending || !verifiedEmail) return;
    setResending(true);
    setOtpError(null);
    setOtpErrorKind(null);
    try {
      const res = await resendOtp({ email: verifiedEmail });
      setCountdown(res.resendCooldownSeconds ?? 30);
      setDigits(Array(OTP_LENGTH).fill(''));
      setStatusMessage(`A new verification code was requested for ${res.maskedEmail}.`);
      inputRefs.current[0]?.focus();
    } catch (err) {
      setOtpErrorKind('generic');
      setOtpError(err instanceof Error ? err.message : 'Unable to resend code right now.');
    } finally {
      setResending(false);
    }
  };

  const handleRefresh = async () => {
    await fetchStatus({ background: true });
  };

  const masked = maskEmailAddress(verifiedEmail || email);
  const otpComplete = digits.every((d) => d.length === 1);

  const renderFooter = () => (
    <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
      {step === 'result' ? (
        <button
          type="button"
          onClick={resetToEmail}
          className="editorial-link cursor-pointer font-medium text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
        >
          Check another email
        </button>
      ) : (
        <Link
          href="/#waitlist"
          className="editorial-link font-medium text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
        >
          Haven&apos;t joined yet? Join the Waitlist
        </Link>
      )}
      <span className="h-3 w-px bg-[var(--border)]" aria-hidden="true" />
      <Link
        href="/"
        className="editorial-link text-[var(--foreground-secondary)] hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
      >
        Back to homepage
      </Link>
    </div>
  );

  const renderBody = () => {
    if (step === 'email') {
      return (
        <form onSubmit={handleCheckEmail} noValidate className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={emailId}
              className="font-body text-[14px] font-medium text-[var(--foreground)]"
            >
              Email address
            </label>
            <input
              id={emailId}
              name="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (emailError) setEmailError(null);
              }}
              autoComplete="email"
              inputMode="email"
              placeholder="you@company.com"
              disabled={submitting}
              required
              aria-invalid={Boolean(emailError)}
              aria-describedby={emailError ? `${emailId}-err` : undefined}
              className="se-input px-4 py-3 font-body text-[15.5px]"
            />
            {emailError && (
              <span
                id={`${emailId}-err`}
                role="alert"
                className="font-body text-[13px] text-[var(--error)]"
              >
                {emailError}
              </span>
            )}
          </div>

          <div className="pt-1">
            <StarBorder
              type="submit"
              disabled={submitting}
              aria-busy={submitting || undefined}
              theme={isLight ? 'light' : 'dark'}
              color="#ffffff"
              trailColor={isLight ? '#2563eb' : '#38bdf8'}
              outerGlowColor={isLight ? '#1d4ed8' : '#3b82f6'}
              backgroundColor={
                isLight
                  ? 'linear-gradient(165deg, #2563eb 0%, #1d4ed8 52%, #1e3a8a 100%)'
                  : 'linear-gradient(165deg, #4b8dff 0%, #3b82f6 50%, #2563eb 100%)'
              }
              textColor="#ffffff"
              borderColor={
                isLight ? 'rgba(30, 58, 138, 0.36)' : 'rgba(147, 197, 253, 0.28)'
              }
              duration={5.5}
              trailLength={0.22}
              thickness={1.75}
              radius={14}
              glow={0.9}
              hover="brighten"
              clickPulse
              className="w-full py-3.5 text-[15.5px] font-medium"
            >
              <LoadingButtonContent
                loading={submitting}
                loadingLabel="Checking your position..."
              >
                <span>Check my position</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </LoadingButtonContent>
            </StarBorder>
          </div>
        </form>
      );
    }

    if (step === 'otp') {
      return (
        <form onSubmit={handleVerifyOtp} noValidate className="flex flex-col gap-5">
          <div className="flex items-start gap-3 rounded-xl border border-[var(--border)] bg-[var(--glass-subtle)] px-4 py-3">
            <MailCheck className="mt-0.5 h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="font-mono text-[13.5px] text-[var(--foreground)]">{masked}</p>
              <p className="mt-0.5 font-body text-[13px] leading-[1.5] text-[var(--foreground-secondary)]">
                {statusMessage ||
                  'Verify your email before private waitlist details are shown.'}
              </p>
            </div>
          </div>

          <fieldset disabled={verifying} aria-labelledby={otpLegendId}>
            <legend
              id={otpLegendId}
              className="mb-2 font-body text-[14px] font-medium text-[var(--foreground)]"
            >
              Enter {OTP_LENGTH}-digit verification code
            </legend>
            <div
              className="grid gap-2 sm:gap-2.5"
              style={{ gridTemplateColumns: `repeat(${OTP_LENGTH}, minmax(0, 1fr))` }}
            >
              {digits.map((val, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    inputRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  pattern="[0-9]*"
                  autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                  maxLength={OTP_LENGTH}
                  value={val}
                  aria-label={`Digit ${idx + 1} of ${OTP_LENGTH}`}
                  aria-invalid={otpErrorKind === 'invalid' || otpErrorKind === 'expired'}
                  onChange={(e) => applyOtpAt(idx, e.target.value)}
                  onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                  onPaste={handleOtpPaste}
                  className="se-input aspect-[4/5] max-h-[58px] text-center font-mono text-[20px] font-medium tabular-nums"
                />
              ))}
            </div>
          </fieldset>

          {otpError && (
            <div
              role="alert"
              className={cn(
                'rounded-xl border px-4 py-3 font-body text-[13.5px]',
                otpErrorKind === 'expired'
                  ? 'border-[var(--accent-amber)]/45 bg-[var(--accent-amber)]/10 text-[var(--accent-amber)]'
                  : 'border-[var(--error)]/40 bg-[var(--error)]/10 text-[var(--error)]'
              )}
            >
              {otpError}
            </div>
          )}

          <StarBorder
            type="submit"
            disabled={verifying || !otpComplete}
            aria-busy={verifying || undefined}
            theme={isLight ? 'light' : 'dark'}
            color="#ffffff"
            trailColor={isLight ? '#2563eb' : '#38bdf8'}
            outerGlowColor={isLight ? '#1d4ed8' : '#3b82f6'}
            backgroundColor={
              isLight
                ? 'linear-gradient(165deg, #2563eb 0%, #1d4ed8 52%, #1e3a8a 100%)'
                : 'linear-gradient(165deg, #4b8dff 0%, #3b82f6 50%, #2563eb 100%)'
            }
            textColor="#ffffff"
            borderColor={
              isLight ? 'rgba(30, 58, 138, 0.36)' : 'rgba(147, 197, 253, 0.28)'
            }
            duration={5.5}
            trailLength={0.22}
            thickness={1.75}
            radius={14}
            glow={0.9}
            hover="brighten"
            clickPulse
            className="w-full py-3.5 text-[15.5px] font-medium"
          >
            <LoadingButtonContent loading={verifying} loadingLabel="Verifying email...">
              <span>Verify email</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </LoadingButtonContent>
          </StarBorder>

          <div className="flex items-center justify-between gap-3 text-[13.5px]">
            <button
              type="button"
              onClick={resetToEmail}
              className="editorial-link cursor-pointer text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
            >
              Check another email
            </button>

            <button
              type="button"
              onClick={handleResendCode}
              disabled={countdown > 0 || resending}
              className={cn(
                'inline-flex items-center gap-1.5 font-medium transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
                countdown > 0
                  ? 'cursor-not-allowed text-[var(--foreground-muted)]'
                  : 'cursor-pointer text-[var(--accent)] hover:underline'
              )}
            >
              <RefreshCw
                className={cn('h-3.5 w-3.5', resending && 'animate-spin')}
                aria-hidden="true"
              />
              <span>
                {resending
                  ? 'Sending…'
                  : countdown > 0
                    ? `Resend in ${countdown}s`
                    : 'Resend code'}
              </span>
            </button>
          </div>
        </form>
      );
    }

    if (step === 'backend_unavailable' || step === 'network_error' || step === 'error') {
      const Icon =
        step === 'network_error'
          ? WifiOff
          : step === 'backend_unavailable'
            ? ServerOff
            : XCircle;
      const title =
        step === 'network_error'
          ? 'Network connection issue'
          : step === 'backend_unavailable'
            ? 'Status service unavailable'
            : 'Unable to check status';

      return (
        <div role="alert" className="flex flex-col items-center gap-4 py-4 text-center">
          <div
            className={cn(
              'flex h-12 w-12 items-center justify-center rounded-full border',
              step === 'backend_unavailable'
                ? 'border-[var(--accent-amber)]/45 bg-[var(--accent-amber)]/12 text-[var(--accent-amber)]'
                : 'border-[var(--error)]/40 bg-[var(--error)]/12 text-[var(--error)]'
            )}
          >
            <Icon className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-display text-[21px] font-medium text-[var(--foreground)]">
            {title}
          </h2>
          <p className="max-w-sm font-body text-[14.5px] leading-[1.6] text-[var(--foreground-secondary)]">
            {statusMessage ||
              'The waitlist status API is not connected yet. Queue positions are never fabricated.'}
          </p>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-3">
            <LoadingButton
              type="button"
              loading={submitting}
              loadingLabel="Retrying..."
              onClick={resetToEmail}
              className="glass-frosted border border-[var(--glass-border)] px-5 py-2.5 font-body text-[14.5px] font-medium text-[var(--foreground)] hover:border-[var(--accent)]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Try again</span>
            </LoadingButton>
          </div>
        </div>
      );
    }

    // Verified Result State (real backend-supplied values only)
    if (!statusData?.registered || statusData.status === 'not_registered') {
      return (
        <div className="flex flex-col items-center gap-4 py-5 text-center" role="status">
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--glass-border)] bg-[var(--glass-subtle)] text-[var(--foreground-secondary)]">
            <Clock className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-display text-[22px] font-medium text-[var(--foreground)]">
            Not on the waitlist yet
          </h2>
          <p className="max-w-sm font-body text-[14.5px] leading-[1.6] text-[var(--foreground-secondary)]">
            {statusData?.message ||
              'No waitlist registration was found for this verified email address.'}
          </p>
          <div className="mt-1 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/#waitlist"
              className="btn-primary-gloss inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 font-body text-[14.5px] font-medium text-white"
            >
              <span>Join the Waitlist</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <LoadingButton
              type="button"
              loading={isRefreshing}
              loadingLabel="Refreshing..."
              onClick={handleRefresh}
              className="glass-frosted border border-[var(--glass-border)] px-4 py-2.5 font-body text-[14.5px] font-medium text-[var(--foreground)] hover:border-[var(--accent)]"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Refresh position</span>
            </LoadingButton>
          </div>
        </div>
      );
    }

    const hasNumericPosition =
      typeof statusData.position === 'number' && Number.isFinite(statusData.position);
    const hasPeopleAhead =
      typeof statusData.peopleAhead === 'number' && Number.isFinite(statusData.peopleAhead);
    const isInvitedOrApproved = statusData.status === 'invited' || statusData.status === 'approved';

    return (
      <div className="flex flex-col gap-5" role="status" aria-live="polite">
        <div className="flex flex-col items-center gap-2 text-center">
          <div
            className={cn(
              'flex h-12 w-12 items-center justify-center rounded-full border',
              isInvitedOrApproved
                ? 'border-[var(--success)]/45 bg-[var(--success)]/12 text-[var(--success)]'
                : 'border-[var(--accent)]/45 bg-[var(--accent-soft)] text-[var(--accent)]'
            )}
          >
            {isInvitedOrApproved ? (
              <Sparkles className="h-6 w-6" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
            )}
          </div>
          <h2 className="font-display text-[24px] font-normal tracking-[-0.02em] text-[var(--foreground)]">
            {isInvitedOrApproved
              ? statusData.status === 'approved'
                ? 'You are approved!'
                : 'You have been invited!'
              : "You're on the waitlist!"}
          </h2>
        </div>

        {hasNumericPosition && (
          <div className="glass-subtle rounded-2xl border border-[var(--glass-border)] p-6 text-center">
            <p className="font-body text-[13.5px] font-medium text-[var(--foreground-secondary)]">
              Your position
            </p>
            <p className="mt-1 font-display text-[clamp(2.5rem,5vw,3.5rem)] font-medium leading-none tracking-[-0.04em] text-[var(--accent)] tabular-nums">
              <QueuePositionCounter value={statusData.position!} prefix="#" />
            </p>
            {hasPeopleAhead && (
              <p className="mt-2.5 font-body text-[14.5px] text-[var(--foreground-secondary)]">
                <QueuePositionCounter
                  value={statusData.peopleAhead!}
                  className="font-medium text-[var(--foreground)] tabular-nums"
                />{' '}
                {statusData.peopleAhead === 1 ? 'person is' : 'people are'} ahead of you.
              </p>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="glass-subtle rounded-xl border border-[var(--border)] p-4">
            <p className="font-body text-[12.5px] text-[var(--foreground-muted)]">Status</p>
            <p className="mt-1 font-body text-[14.5px] font-medium text-[var(--foreground)]">
              {membershipStatusLabel(statusData.status)}
            </p>
          </div>
          <div className="glass-subtle rounded-xl border border-[var(--border)] p-4">
            <p className="font-body text-[12.5px] text-[var(--foreground-muted)]">
              Registration date
            </p>
            <p className="mt-1 font-mono text-[14px] text-[var(--foreground)] tabular-nums">
              {formatIsoDate(statusData.registeredAt)}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
          <LoadingButton
            type="button"
            loading={isRefreshing}
            loadingLabel="Refreshing..."
            onClick={handleRefresh}
            className="glass-frosted border border-[var(--glass-border)] px-5 py-2.5 font-body text-[14.5px] font-medium text-[var(--foreground)] hover:border-[var(--accent)]"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Refresh position</span>
          </LoadingButton>
        </div>
      </div>
    );
  };

  return (
    <AuthShell
      title="Check your waitlist position"
      subtitle="Enter the email address you used to join the waitlist."
      maxWidthClass="max-w-[500px]"
      hideBackLink
      footer={renderFooter()}
    >
      {renderBody()}
    </AuthShell>
  );
}
