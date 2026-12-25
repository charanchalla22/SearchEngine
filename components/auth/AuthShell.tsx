'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { Navbar } from '@/components/layout/Navbar';
import { BorderGlow } from '@/components/ui/BorderGlow';
import { CursorGlow } from '@/components/motion/CursorGlow';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { MOTION_DURATIONS, MOTION_EASING } from '@/lib/motion-tokens';
import { DUAL_THEME_TOKENS } from '@/lib/theme-tokens';
import { isDevMockEnabled } from '@/lib/dev-mock-adapter';
import { cn } from '@/lib/utils';

interface AuthShellProps {
  title: string;
  subtitle: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
  backHref?: string;
  backLabel?: string;
  hideBackLink?: boolean;
  maxWidthClass?: string;
  className?: string;
}

export function AuthShell({
  title,
  subtitle,
  children,
  footer,
  backHref = '/',
  backLabel = 'Back to homepage',
  hideBackLink = false,
  maxWidthClass = 'max-w-[460px]',
  className,
}: AuthShellProps) {
  const { resolvedTheme } = useTheme();
  const reducedMotion = useReducedMotion();
  const isLight = resolvedTheme === 'light';
  const glowColors = isLight
    ? DUAL_THEME_TOKENS.light.glowColors
    : DUAL_THEME_TOKENS.dark.glowColors;
  const mockActive = isDevMockEnabled();

  return (
    <div className="relative min-h-[100svh] overflow-x-clip bg-[var(--background)] text-[var(--foreground)]">
      <Navbar />
      <CursorGlow />

      {/* Subtle themed architectural background */}
      <div
        aria-hidden="true"
        className="auth-bg-grid pointer-events-none fixed inset-0 z-0 opacity-75"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
      >
        <div
          className="light-atmo-drift-a absolute left-1/2 top-[12%] h-[420px] w-[680px] max-w-full -translate-x-1/2 rounded-full opacity-55 blur-3xl"
          style={{
            background: isLight
              ? 'radial-gradient(ellipse at center, rgba(29, 78, 216, 0.22) 0%, rgba(79, 70, 229, 0.12) 48%, transparent 74%)'
              : 'radial-gradient(ellipse at center, rgba(59, 130, 246, 0.22) 0%, rgba(129, 140, 248, 0.08) 52%, transparent 75%)',
          }}
        />
        <div
          className="light-atmo-drift-b absolute -bottom-[10%] right-[8%] h-[360px] w-[520px] rounded-full opacity-40 blur-3xl"
          style={{
            background: isLight
              ? 'radial-gradient(circle, rgba(67, 56, 202, 0.18) 0%, transparent 72%)'
              : 'radial-gradient(circle, rgba(59, 130, 246, 0.16) 0%, transparent 72%)',
          }}
        />
      </div>

      <main className="relative z-10 mx-auto flex min-h-[100dvh] w-full flex-col items-center justify-center px-4 pt-[max(5.75rem,calc(env(safe-area-inset-top)+4.75rem))] pb-[max(3.5rem,calc(env(safe-area-inset-bottom)+2.5rem))] sm:px-6 sm:pt-28">
        <div className={cn('w-full', maxWidthClass, className)}>
          {(!hideBackLink || mockActive) && (
            <div className="mb-5 flex items-center justify-between gap-3">
              {!hideBackLink ? (
                <Link
                  href={backHref}
                  className="editorial-link font-body text-[14px] text-[var(--foreground-secondary)] hover:text-[var(--foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{backLabel}</span>
                </Link>
              ) : (
                <span />
              )}

              {mockActive && (
                <span
                  title="Development mock adapter enabled. Disabled automatically in production."
                  className="rounded-full border border-[var(--accent-amber)]/50 bg-[var(--accent-amber)]/10 px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--accent-amber)]"
                >
                  DEV PREVIEW
                </span>
              )}
            </div>
          )}

          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: MOTION_DURATIONS.content,
              ease: MOTION_EASING.standard,
            }}
          >
            <BorderGlow
              edgeSensitivity={32}
              glowColor="217 91 60"
              borderRadius={28}
              glowRadius={40}
              glowIntensity={0.95}
              coneSpread={25}
              animated={false}
              colors={glowColors}
            >
              <div className="glass-optical rounded-[28px] p-6 sm:p-8 lg:p-9">
                <div className="mb-6">
                  <h1 className="font-display text-[clamp(1.65rem,3vw,2.1rem)] font-normal leading-[1.12] tracking-[-0.03em] text-[var(--foreground)]">
                    {title}
                  </h1>
                  <p className="mt-2 font-body text-[15px] leading-[1.58] text-[var(--foreground-secondary)]">
                    {subtitle}
                  </p>
                </div>

                <div className="min-h-[260px] flex flex-col justify-between">
                  <div>{children}</div>
                  {footer && (
                    <div className="mt-6 border-t border-[var(--border)] pt-5 text-center font-body text-[14px] text-[var(--foreground-secondary)]">
                      {footer}
                    </div>
                  )}
                </div>
              </div>
            </BorderGlow>
          </motion.div>

          <p className="mt-6 text-center font-body text-[13px] text-[var(--foreground-muted)]">
            SearchEngine by Leedfintech · Secure account access
          </p>
        </div>
      </main>
    </div>
  );
}
