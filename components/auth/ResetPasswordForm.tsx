'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { AlertTriangle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';
import { PasswordInput } from '@/components/auth/PasswordInput';
import { PasswordStrengthMeter } from '@/components/auth/PasswordStrengthMeter';
import StarBorder from '@/components/ui/StarBorder';
import { LoadingButtonContent } from '@/components/ui/LoadingButton';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useAuth } from '@/hooks/useAuth';
import { resetPasswordSchema } from '@/lib/validation';
import { ApiClientError } from '@/types/api';

export function ResetPasswordForm() {
  const searchParams = useSearchParams();
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === 'light';
  const { resetPassword } = useAuth();

  // Token must come from backend-issued password reset link; never generated client-side
  const token = searchParams.get('token')?.trim() ?? '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<{ newPassword?: string; confirmPassword?: string }>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [rejectedState, setRejectedState] = useState<'expired' | 'invalid' | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const tokenState: 'valid' | 'missing' | 'expired' | 'invalid' = !token
    ? 'missing'
    : (rejectedState ?? 'valid');

  useEffect(() => {
    return () => {
      setNewPassword('');
      setConfirmPassword('');
    };
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || !token) return;
    setFormError(null);
    setFieldErrors({});

    const parsed = resetPasswordSchema.safeParse({ newPassword, confirmPassword });
    if (!parsed.success) {
      const nextErr: { newPassword?: string; confirmPassword?: string } = {};
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === 'newPassword') nextErr.newPassword = issue.message;
        if (issue.path[0] === 'confirmPassword') nextErr.confirmPassword = issue.message;
      }
      setFieldErrors(nextErr);
      return;
    }

    setSubmitting(true);
    try {
      await resetPassword({
        token,
        newPassword: parsed.data.newPassword,
        confirmPassword: parsed.data.confirmPassword,
      });
      setNewPassword('');
      setConfirmPassword('');
      setDone(true);
    } catch (err) {
      setNewPassword('');
      setConfirmPassword('');
      if (err instanceof ApiClientError && err.code === 'TOKEN_EXPIRED') {
        setRejectedState('expired');
      } else if (err instanceof ApiClientError && err.code === 'TOKEN_INVALID') {
        setRejectedState('invalid');
      } else {
        setFormError(
          err instanceof Error ? err.message : 'Unable to reset your password right now.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Set a new password"
      subtitle="Choose a strong password to protect your SearchEngine account."
      backHref="/login"
      backLabel="Return to login"
      footer={
        <Link
          href="/forgot-password"
          className="editorial-link text-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
        >
          Request a new reset link
        </Link>
      }
    >
      {done ? (
        <div
          role="status"
          aria-live="polite"
          className="flex flex-col items-center gap-4 py-4 text-center"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--success)]/40 bg-[var(--success)]/12 text-[var(--success)]">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-display text-[22px] font-medium text-[var(--foreground)]">
            Password updated
          </h2>
          <p className="max-w-sm font-body text-[14.5px] leading-[1.6] text-[var(--foreground-secondary)]">
            Your password has been reset. Sign in with your new credentials.
          </p>
          <Link
            href="/login"
            className="btn-primary-gloss mt-2 inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 font-body text-[14.5px] font-medium text-white"
          >
            <span>Go to Login</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : tokenState !== 'valid' ? (
        <div
          role="alert"
          className="flex flex-col items-center gap-4 py-4 text-center"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--accent-amber)]/45 bg-[var(--accent-amber)]/12 text-[var(--accent-amber)]">
            <AlertTriangle className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="font-display text-[21px] font-medium text-[var(--foreground)]">
            {tokenState === 'expired' ? 'Reset link expired' : 'Invalid reset link'}
          </h2>
          <p className="max-w-sm font-body text-[14.5px] leading-[1.6] text-[var(--foreground-secondary)]">
            {tokenState === 'expired'
              ? 'This password reset link has expired. Request a new link to continue.'
              : 'A valid backend-issued reset link is required to change your password.'}
          </p>
          <Link
            href="/forgot-password"
            className="glass-frosted mt-2 inline-flex items-center gap-2 rounded-xl px-5 py-2.5 font-body text-[14.5px] font-medium text-[var(--foreground)] hover:border-[var(--accent)]"
          >
            <span>Request new link</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          <PasswordInput
            label="New password"
            name="newPassword"
            value={newPassword}
            onChange={setNewPassword}
            autoComplete="new-password"
            placeholder="Create a strong new password"
            error={fieldErrors.newPassword}
            disabled={submitting}
          />

          <PasswordStrengthMeter password={newPassword} />

          <PasswordInput
            label="Confirm new password"
            name="confirmPassword"
            value={confirmPassword}
            onChange={setConfirmPassword}
            autoComplete="new-password"
            placeholder="Re-enter your new password"
            error={fieldErrors.confirmPassword}
            disabled={submitting}
          />

          {formError && (
            <div
              role="alert"
              aria-live="assertive"
              className="rounded-xl border border-[var(--error)]/40 bg-[var(--error)]/10 px-4 py-3 font-body text-[13.5px] text-[var(--error)]"
            >
              {formError}
            </div>
          )}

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
              <LoadingButtonContent loading={submitting} loadingLabel="Resetting password...">
                <span>Reset password</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </LoadingButtonContent>
            </StarBorder>
          </div>
        </form>
      )}
    </AuthShell>
  );
}
