import React from 'react';
import Link from 'next/link';
import { FOOTER_CONTENT } from '@/data/capabilities';

export function Footer() {
  return (
    <footer className="relative z-10 border-t border-[var(--border)] bg-[var(--background)]">
      <div className="mx-auto flex max-w-4xl flex-col items-center gap-4 px-6 py-16 text-center">
        <p className="font-display text-[19px] font-medium tracking-[-0.02em] text-[var(--foreground)]">
          {FOOTER_CONTENT.tagline}
        </p>
        <p className="max-w-lg font-body text-[16px] text-[var(--foreground-secondary)]">
          {FOOTER_CONTENT.brandNote}
        </p>

        <nav
          aria-label="Footer Legal and Access Links"
          className="mt-4 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 font-body text-[15px] text-[var(--foreground-secondary)]"
        >
          <Link href="/waitlist/status" prefetch={false} className="editorial-link hover:text-[var(--foreground)]">
            Check Waitlist Position
          </Link>
          <Link href="/privacy" prefetch={false} className="editorial-link hover:text-[var(--foreground)]">
            Privacy Policy
          </Link>
          <Link href="/terms" prefetch={false} className="editorial-link hover:text-[var(--foreground)]">
            Terms of Service
          </Link>
          <Link
            href="/admin/login"
            prefetch={false}
            className="editorial-link hover:text-[var(--foreground)]"
          >
            Admin Console
          </Link>
          <a href="mailto:hello@leedscout.dev" className="editorial-link hover:text-[var(--foreground)]">
            hello@leedscout.dev
          </a>
        </nav>

        <p className="mt-5 font-body text-[15px] text-[var(--foreground-muted)]">
          {FOOTER_CONTENT.copyright}
        </p>
      </div>
    </footer>
  );
}
