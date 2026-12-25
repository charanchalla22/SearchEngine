'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { BrandLoader } from '@/components/layout/BrandLoader';
import { cn } from '@/lib/utils';

const LOADER_DELAY_MS = 300;
const SAFETY_TIMEOUT_MS = 8000;

/**
 * Global branded route transition system for Next.js App Router.
 * - Immediately reveals a thin blue-to-violet top progress line on internal route clicks.
 * - Shows the centered BrandLoader ONLY if navigation takes longer than ~300ms (no flash on cached/instant routes).
 * - Never triggers on ordinary scrolling, #hash anchor navigation, theme toggles, or search demo animations.
 * - Cleans up cleanly on route arrival, browser back/forward, cancellation, or safety timeout.
 */
export function PageTransitionProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [navigating, setNavigating] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);
  const [completing, setCompleting] = useState(false);

  const delayTimerRef = useRef<number>(0);
  const safetyTimerRef = useRef<number>(0);
  const finishTimerRef = useRef<number>(0);
  const lastPathRef = useRef(pathname);
  const activeRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (delayTimerRef.current) window.clearTimeout(delayTimerRef.current);
    if (safetyTimerRef.current) window.clearTimeout(safetyTimerRef.current);
    if (finishTimerRef.current) window.clearTimeout(finishTimerRef.current);
    delayTimerRef.current = 0;
    safetyTimerRef.current = 0;
    finishTimerRef.current = 0;
  }, []);

  const finishNavigation = useCallback(() => {
    clearTimers();
    if (!activeRef.current) return;
    activeRef.current = false;
    setShowOverlay(false);
    setCompleting(true);
    finishTimerRef.current = window.setTimeout(() => {
      setNavigating(false);
      setCompleting(false);
    }, 260);
  }, [clearTimers]);

  const startNavigation = useCallback(() => {
    clearTimers();
    activeRef.current = true;
    setCompleting(false);
    setNavigating(true);

    // Only show full branded loader if navigation actually takes longer than 300ms
    delayTimerRef.current = window.setTimeout(() => {
      if (activeRef.current) {
        setShowOverlay(true);
      }
    }, LOADER_DELAY_MS);

    // Prevent any permanent stuck loader overlay
    safetyTimerRef.current = window.setTimeout(() => {
      finishNavigation();
    }, SAFETY_TIMEOUT_MS);
  }, [clearTimers, finishNavigation]);

  // Complete transition cleanly when App Router pathname changes
  useEffect(() => {
    if (pathname !== lastPathRef.current) {
      lastPathRef.current = pathname;
      finishNavigation();
    }
  }, [pathname, finishNavigation]);

  // Intercept clicks strictly on internal route-changing links
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

      const target = e.target as HTMLElement | null;
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.hasAttribute('download')) return;
      if (anchor.target && anchor.target !== '_self') return;

      const rawHref = anchor.getAttribute('href');
      if (!rawHref) return;
      if (rawHref.startsWith('#') || rawHref.startsWith('mailto:') || rawHref.startsWith('tel:')) {
        return;
      }

      let dest: URL;
      try {
        dest = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (dest.origin !== window.location.origin) return;

      // Ignore same-route hash navigation (e.g. /#waitlist while already on /)
      if (dest.pathname === window.location.pathname) {
        return;
      }

      startNavigation();
    };

    const onPopState = () => {
      // Browser back/forward navigation always clears any pending overlay cleanly
      finishNavigation();
    };

    document.addEventListener('click', onClick);
    window.addEventListener('popstate', onPopState);
    return () => {
      document.removeEventListener('click', onClick);
      window.removeEventListener('popstate', onPopState);
      clearTimers();
    };
  }, [clearTimers, finishNavigation, startNavigation]);

  return (
    <>
      {/* Top luminous blue-to-violet route progress bar */}
      {(navigating || completing) && (
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none fixed inset-x-0 top-0 z-[130] h-[2.5px] overflow-hidden bg-transparent transition-opacity duration-200',
            completing ? 'opacity-0' : 'opacity-100'
          )}
        >
          <span className="se-route-progress-line block h-full w-full" />
        </div>
      )}

      {/* Delayed centered BrandLoader (only appears if route takes > 300ms) */}
      {showOverlay && <BrandLoader fullScreen label="Loading page" />}

      {children}
    </>
  );
}
