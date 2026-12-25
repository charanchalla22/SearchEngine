'use client';

import React from 'react';
import { cn } from '@/lib/utils';

interface LoadingButtonContentProps {
  loading: boolean;
  loadingLabel: string;
  children: React.ReactNode;
  className?: string;
}

/**
 * Keeps button width & height stable between idle and loading states
 * by stacking both labels inside the same CSS grid cell.
 */
export function LoadingButtonContent({
  loading,
  loadingLabel,
  children,
  className,
}: LoadingButtonContentProps) {
  return (
    <span className={cn('inline-grid items-center justify-items-center', className)}>
      <span
        aria-hidden={loading}
        className={cn(
          'col-start-1 row-start-1 inline-flex items-center justify-center gap-2 whitespace-nowrap transition-opacity duration-200',
          loading ? 'opacity-0' : 'opacity-100'
        )}
      >
        {children}
      </span>
      <span
        aria-hidden={!loading}
        className={cn(
          'col-start-1 row-start-1 inline-flex items-center justify-center gap-2 whitespace-nowrap transition-opacity duration-200',
          loading ? 'opacity-100' : 'opacity-0'
        )}
      >
        <span
          aria-hidden="true"
          className="se-btn-spinner h-3.5 w-3.5 shrink-0 rounded-full border-2 border-current border-r-transparent"
        />
        <span>{loadingLabel}</span>
      </span>
      {loading && (
        <span role="status" aria-live="polite" className="sr-only">
          {loadingLabel}
        </span>
      )}
    </span>
  );
}

export interface LoadingButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  loadingLabel?: string;
}

/**
 * Shared accessible button with contextual inline loading state,
 * preserved dimensions, duplicate-submission prevention, and aria-busy.
 */
export function LoadingButton({
  loading = false,
  loadingLabel = 'Loading…',
  disabled,
  className,
  children,
  type = 'button',
  ...rest
}: LoadingButtonProps) {
  return (
    <button
      type={type}
      disabled={loading || disabled}
      aria-busy={loading || undefined}
      className={cn(
        'inline-flex cursor-pointer items-center justify-center rounded-xl transition-all duration-200 disabled:cursor-not-allowed disabled:opacity-65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
        className
      )}
      {...rest}
    >
      <LoadingButtonContent loading={loading} loadingLabel={loadingLabel}>
        {children}
      </LoadingButtonContent>
    </button>
  );
}
