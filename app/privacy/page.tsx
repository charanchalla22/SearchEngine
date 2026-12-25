import React from 'react';
import Link from 'next/link';
import { PublicNavbar } from '@/components/layout/PublicNavbar';
import { PublicFooter } from '@/components/layout/PublicFooter';

export default function PrivacyPage() {
  return (
    <div className="min-h-screen flex flex-col bg-background text-on-background">
      <PublicNavbar />
      <main className="flex-1 max-w-3xl w-full mx-auto px-6 py-16 flex flex-col gap-6">
        <div>
          <Link href="/" className="text-xs text-secondary hover:underline">
            ← Back to Home
          </Link>
          <h1 className="font-headline text-3xl font-bold text-on-surface mt-3">Privacy Policy</h1>
          <p className="font-body text-xs text-on-surface-variant mt-1">
            LEEDFIN TECH PRIVATE LIMITED · Effective December 2026
          </p>
        </div>

        <div className="rounded-xl bg-surface-container border border-outline p-6 sm:p-8 flex flex-col gap-5 text-sm leading-relaxed text-on-surface-variant">
          <section className="flex flex-col gap-2">
            <h2 className="font-title text-base font-semibold text-on-surface">
              1. Information We Collect
            </h2>
            <p>
              When you join the LeedScout early access waitlist, we collect your name, email
              address, optional organization, role, intended use case, and any project notes you
              provide.
            </p>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="font-title text-base font-semibold text-on-surface">
              2. How We Use Your Data
            </h2>
            <p>
              Your registration details are used exclusively to review waitlist eligibility, issue
              early access invitations, and send engineering updates or beta announcements you have
              opted into. We never sell or rent applicant information.
            </p>
          </section>

          <section className="flex flex-col gap-2">
            <h2 className="font-title text-base font-semibold text-on-surface">
              3. Data Protection &amp; Preferences
            </h2>
            <p>
              Personal information is isolated behind strict role-based security rules accessible
              only to authorized LeedScout operators. You may update your email preferences or
              unsubscribe at any time via the Waitlist Status page or by contacting{' '}
              <a href="mailto:hello@leedscout.dev" className="text-secondary hover:underline">
                hello@leedscout.dev
              </a>
              .
            </p>
          </section>
        </div>
      </main>
      <PublicFooter />
    </div>
  );
}
