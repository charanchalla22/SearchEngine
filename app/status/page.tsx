import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Lock } from 'lucide-react';
import { AuthShell } from '@/components/auth/AuthShell';

export const metadata: Metadata = {
  title: 'Waitlist Status — SearchEngine by Leedfintech',
  description: 'Sign in to securely check your SearchEngine waitlist position.',
};

/**
 * Hardened legacy /status route.
 * Public email-only waitlist lookup was removed to prevent email enumeration
 * and unauthorized disclosure of registration status.
 */
export default function LegacyWaitlistStatusPage() {
  return (
    <AuthShell
      title="Check your waitlist position"
      subtitle="For privacy protection, public email-only lookup is no longer available."
      maxWidthClass="max-w-[500px]"
      footer={
        <Link
          href="/"
          className="editorial-link text-[var(--foreground-secondary)] hover:text-[var(--foreground)]"
        >
          Return to homepage
        </Link>
      }
    >
      <div className="flex flex-col items-center gap-4 py-4 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[var(--glass-border)] bg-[var(--accent-soft)] text-[var(--accent)]">
          <Lock className="h-6 w-6" aria-hidden="true" />
        </div>
        <p className="max-w-sm font-body text-[14.5px] leading-[1.6] text-[var(--foreground-secondary)]">
          Sign in to your verified account to view your queue position, registration date, and
          early-access membership status securely.
        </p>

        <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/waitlist/status"
            className="btn-primary-gloss inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-6 py-3 font-body text-[15px] font-medium text-white"
          >
            <span>Continue to Waitlist Status</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <Link
            href="/login?next=/waitlist/status"
            className="btn-secondary-glass glass-frosted inline-flex items-center justify-center rounded-xl px-5 py-3 font-body text-[15px] font-medium text-[var(--foreground)] hover:border-[var(--accent)]"
          >
            Sign in
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}
