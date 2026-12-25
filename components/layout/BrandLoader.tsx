'use client';

import React from 'react';
import { Search } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BrandLoaderProps {
  fullScreen?: boolean;
  label?: string;
  className?: string;
}

/**
 * Minimal branded SearchEngine loader matching Midnight Glass & Arctic Glass.
 * - Existing Search icon with restrained breathing glow (2.1s cycle).
 * - Thin animated blue-to-violet indeterminate progress shimmer (1.6s cycle, no fake percentages).
 * - Respects prefers-reduced-motion automatically via CSS rules.
 */
export function BrandLoader({
  fullScreen = false,
  label = 'Loading',
  className,
}: BrandLoaderProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={label}
      className={cn(
        'flex flex-col items-center justify-center gap-5',
        fullScreen
          ? 'fixed inset-0 z-[120] bg-[var(--background)]/88 backdrop-blur-md transition-opacity duration-[240ms] ease-[cubic-bezier(0.22,1,0.36,1)]'
          : 'min-h-[50svh] w-full px-6 py-16',
        className
      )}
    >
      {/* Subtle breathing ambient glow behind glass logo badge */}
      <div className="relative flex items-center justify-center">
        <span
          aria-hidden="true"
          className="se-loader-glow pointer-events-none absolute h-20 w-20 rounded-full blur-xl"
        />
        <span className="glass-optical relative flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--glass-border)] shadow-[0_14px_38px_-14px_var(--ambient-glow)]">
          <Search
            className="se-loader-icon h-6 w-6 text-[var(--accent)]"
            aria-hidden="true"
          />
        </span>
      </div>

      {/* Thin luminous blue-to-violet indeterminate shimmer bar */}
      <div
        aria-hidden="true"
        className="relative h-[2px] w-32 overflow-hidden rounded-full bg-[var(--border)]"
      >
        <span className="se-loader-shimmer absolute inset-y-0 left-0 w-1/2 rounded-full" />
      </div>

      <span className="sr-only">{label}</span>
    </div>
  );
}
