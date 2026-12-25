'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, MailCheck, RefreshCw } from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import StarBorder from '@/components/ui/StarBorder';
import { LoadingButtonContent } from '@/components/ui/LoadingButton';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useAuth } from '@/hooks/useAuth';
import { maskEmailAddress, OTP_LENGTH } from '@/lib/validation';
import { ApiClientError } from '@/types/api';
import { cn } from '@/lib/utils';

export function OtpVerificationForm() {
  const router = useRouter();
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === 'light';
  const { pendingVerification, verifyOtp, resendOtp, clearPendingVerification } = useAuth();

  const otpLength = pendingVerification?.otpLength ?? OTP_LENGTH;
  const targetEmail = pendingVerification?.email ?? '';
  const maskedEmail = pendingVerification?.maskedEmail ?? (targetEmail ? maskEmailAddress(targetEmail) : 'your email address');

  const [digits, setDigits] = useState<string[]>(() => Array(otpLength).fill(''));
  const [countdown, setCountdown] = useState(pendingVerification?.resendCooldownSeconds ?? 30);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorState, setErrorState] = useState<'invalid' | 'expired' | 'generic' | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    inputRefs.current[0]?.focus();
    return () => {
      // Clear OTP values on unmount
      setDigits(Array(otpLength).fill(''));
    };
  }, [otpLength]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = window.setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [countdown]);

  const clearInputs = () => {
    setDigits(Array(otpLength).fill(''));
    inputRefs.current[0]?.focus();
  };

  const applyValueAt = (index: number, raw: string) => {
    const cleaned = raw.replace(/\D/g, '');
    if (!cleaned) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = '';
        return next;
      });
      return;
    }

    setErrorMsg(null);
    setErrorState(null);

    if (cleaned.length > 1) {
      const next = [...digits];
      const chars = cleaned.slice(0, otpLength).split('');
      for (let i = 0; i < otpLength; i++) {
        if (i < chars.length) next[i] = chars[i];
      }
      setDigits(next);
      const focusIdx = Math.min(otpLength - 1, chars.length - 1);
      inputRefs.current[focusIdx]?.focus();
      return;
    }

    setDigits((prev) => {
      const next = [...prev];
      next[index] = cleaned;
      return next;
    });

    if (index < otpLength - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        e.preventDefault();
        setDigits((prev) => {
          const next = [...prev];
          next[index - 1] = '';
          return next;
        });
        inputRefs.current[index - 1]?.focus();
      }
      return;
    }

    if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < otpLength - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '');
    if (!pasted) return;
    const next = Array(otpLength).fill('');
    pasted
      .slice(0, otpLength)
      .split('')
      .forEach((ch, idx) => {
        next[idx] = ch;
      });
    setDigits(next);
    setErrorMsg(null);
    setErrorState(null);
    const focusIdx = Math.min(otpLength - 1, pasted.length - 1);
    inputRefs.current[focusIdx]?.focus();
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMsg(null);
    setErrorState(null);
    setInfoMsg(null);

    const code = digits.join('');
    if (code.length !== otpLength) {
      setErrorState('invalid');
      setErrorMsg(`Enter all ${otpLength} digits from your verification email.`);
      return;
    }

    if (!targetEmail) {
      setErrorState('generic');
      setErrorMsg('Start from sign up or login to request a verification code for your email.');
      return;
    }

    setSubmitting(true);
    try {
      await verifyOtp({ email: targetEmail, otp: code });
      setDigits(Array(otpLength).fill(''));
      router.push('/waitlist/status');
    } catch (err) {
      if (err instanceof ApiClientError && err.code === 'OTP_EXPIRED') {
        setErrorState('expired');
        setErrorMsg(err.message);
      } else if (err instanceof ApiClientError && err.code === 'INVALID_OTP') {
        setErrorState('invalid');
        setErrorMsg(err.message);
      } else {
        setErrorState('generic');
        setErrorMsg(
          err instanceof Error ? err.message : 'Verification failed. Please try again.'
        );
      }
      clearInputs();
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (countdown > 0 || resending || !targetEmail) return;
    setResending(true);
    setErrorMsg(null);
    setErrorState(null);
    setInfoMsg(null);
    try {
      const res = await resendOtp({ email: targetEmail });
      setCountdown(res.resendCooldownSeconds ?? 30);
      setInfoMsg(`A new verification code was requested for ${res.maskedEmail}.`);
      clearInputs();
    } catch (err) {
      setErrorState('generic');
      setErrorMsg(err instanceof Error ? err.message : 'Unable to resend code right now.');
    } finally {
      setResending(false);
    }
  };

  const handleChangeEmail = () => {
    clearPendingVerification();
    setDigits(Array(otpLength).fill(''));
    router.push('/signup');
  };

  const complete = digits.every((d) => d.length === 1);

  return (
    <AuthShell
      title="Verify your email"
      subtitle={`Enter the ${otpLength}-digit verification code sent to ${maskedEmail}.`}
      backHref="/signup"
      backLabel="Change email"
      footer={
        <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
          <button
            type="button"
            onClick={handleChangeEmail}
            className="editorial-link cursor-pointer text-[var(--foreground-secondary)] hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
          >
            Change email
          </button>
          <span className="h-3 w-px bg-[var(--border)]" aria-hidden="true" />
          <Link
            href="/login"
            className="editorial-link text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
          >
            Back to login
          </Link>
        </div>
      }
    >
      <form onSubmit={handleVerify} noValidate className="flex flex-col gap-5">
        <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--glass-subtle)] px-4 py-3">
          <MailCheck className="h-5 w-5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="font-body text-[12.5px] text-[var(--foreground-muted)]">
              Code destination
            </p>
            <p className="truncate font-mono text-[14px] text-[var(--foreground)]">
              {maskedEmail}
            </p>
          </div>
        </div>

        <fieldset disabled={submitting} className="flex flex-col gap-2">
          <legend className="mb-1.5 font-body text-[14px] font-medium text-[var(--foreground)]">
            Verification code ({otpLength} digits)
          </legend>

          <div
            className="grid gap-2 sm:gap-2.5"
            style={{ gridTemplateColumns: `repeat(${otpLength}, minmax(0, 1fr))` }}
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
                maxLength={otpLength}
                value={val}
                aria-label={`Digit ${idx + 1} of ${otpLength}`}
                aria-invalid={errorState === 'invalid' || errorState === 'expired'}
                onChange={(e) => applyValueAt(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                onPaste={handlePaste}
                className="se-input aspect-[4/5] max-h-[60px] text-center font-mono text-[20px] font-medium tabular-nums sm:text-[22px]"
              />
            ))}
          </div>
        </fieldset>

        {errorMsg && (
          <div
            role="alert"
            aria-live="assertive"
            className={cn(
              'rounded-xl border px-4 py-3 font-body text-[13.5px]',
              errorState === 'expired'
                ? 'border-[var(--accent-amber)]/45 bg-[var(--accent-amber)]/10 text-[var(--accent-amber)]'
                : 'border-[var(--error)]/40 bg-[var(--error)]/10 text-[var(--error)]'
            )}
          >
            {errorMsg}
          </div>
        )}

        {infoMsg && (
          <div
            role="status"
            aria-live="polite"
            className="rounded-xl border border-[var(--success)]/40 bg-[var(--success)]/10 px-4 py-3 font-body text-[13.5px] text-[var(--success)]"
          >
            {infoMsg}
          </div>
        )}

        <StarBorder
          type="submit"
          disabled={submitting || !complete}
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
          <LoadingButtonContent loading={submitting} loadingLabel="Verifying email...">
            <span>Verify email</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </LoadingButtonContent>
        </StarBorder>

        <div className="flex items-center justify-between gap-3 pt-1 font-body text-[13.5px]">
          <span className="text-[var(--foreground-muted)]">Didn&apos;t receive a code?</span>

          <button
            type="button"
            onClick={handleResend}
            disabled={countdown > 0 || resending || !targetEmail}
            className={cn(
              'inline-flex items-center gap-1.5 font-medium transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
              countdown > 0 || !targetEmail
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
    </AuthShell>
  );
}
