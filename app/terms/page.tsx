import React from 'react';
import Link from 'next/link';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { PublicFooter } from '@/components/layout/PublicFooter';

export default function TermsPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background">
      <PublicNavbar />
      <main className="flex-1 max-w-3xl w-full mx-auto px-6 py-16 flex flex-col gap-6">
        <div>
          <Link href="/" className="text-xs text-secondary hover:underline">
            ← Back to Home
          </Link>
          <h1 className="font-headline text-3xl font-bold text-on-surface mt-3">
            Terms of Service
          </h1>
          <p className="font-body text-xs text-on-surface-variant mt-1">
            LEEDFIN TECH PRIVATE LIMITED · Effective December 2026
          </p>
        </div>

        <div className="rounded-xl bg-surface-container border border-outline p-6 sm:p-8 flex flex-col gap-5 text-sm leading-relaxed text-on-surface-variant">
          <section className="flex flex-col gap-2">
            <h2 className="font-title text-base font-semibold text-on-surface">
              1. Waitlist &amp; Early Access
            </h2>
            <p>
              Submitting a waitlist registration expresses interest in early developer access to the
              LeedScout Web Search API. Cohort invitations are granted incrementally based on
              infrastructure capacity and use-case alignment.
            </p>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="font-title text-base font-semibold text-on-surface">
              2. Interactive Preview Disclaimer
            </h2>
            <p>
              The API playground on the LeedScout website displays sample mock responses while Phase
              2 infrastructure is in active development. Production endpoints, rate limits, and SLAs
              will be published alongside Developer Access onboarding.
            </p>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="font-title text-base font-semibold text-on-surface">
              3. Acceptable Use
            </h2>
            <p>
              Automated spam submissions, duplicate registrations, or unauthorized attempts to access
              administrative endpoints are prohibited and may result in application rejection.
            </p>
          </section>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
