'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import PatternWaves from '@/components/backgrounds/PatternWaves';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useTheme } from '@/components/providers/ThemeProvider';

function subscribeEmpty() {
  return () => {};
}

function getWebGL2Support(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return false;
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function HeroPatternWaves() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const { resolvedTheme } = useTheme();
  const [inView, setInView] = useState(true);
  const webglReady = useSyncExternalStore(subscribeEmpty, getWebGL2Support, () => false);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setInView(entry.isIntersecting);
        }
      },
      { rootMargin: '480px 0px', threshold: 0 }
    );

    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Re-sync visibility if the browser restores the page from bfcache or tab switch
  useEffect(() => {
    const onShow = () => {
      const el = wrapperRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      setInView(rect.bottom > -480 && rect.top < window.innerHeight + 480);
    };
    window.addEventListener('pageshow', onShow);
    document.addEventListener('visibilitychange', onShow);
    return () => {
      window.removeEventListener('pageshow', onShow);
      document.removeEventListener('visibilitychange', onShow);
    };
  }, []);

  const isLight = resolvedTheme === 'light';
  // Light mode uses a cohesive monochromatic blue palette derived from our brand theme
  // (no purple/indigo or muddy grey tones). Dark mode remains completely untouched.
  const waveColor = isLight ? '#5989ED' : '#3b82f6';
  const highlightColor = isLight ? '#2563EB' : undefined;
  const bgColor = isLight ? 'rgba(242, 246, 255, 0)' : '#000000';

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden"
    >
      {/* Static atmospheric fallback underneath WebGL */}
      <div
        className="absolute inset-0 transition-[background,opacity] duration-500"
        style={{
          background: isLight
            ? 'radial-gradient(ellipse 84% 70% at 50% 44%, rgba(199, 215, 250, 0.52) 0%, #F2F6FF 78%)'
            : 'radial-gradient(ellipse 80% 65% at 50% 42%, rgba(59,130,246,0.22) 0%, rgba(5,7,11,0.96) 72%)',
        }}
      />

      {webglReady && !reducedMotion && (
        <div
          className={
            isLight
              ? 'absolute inset-0 h-full w-full opacity-100 transition-opacity duration-500'
              : 'absolute inset-0 h-full w-full opacity-90 transition-opacity duration-500'
          }
        >
          <PatternWaves
            preset="silk"
            color={waveColor}
            highlightColor={highlightColor}
            backgroundColor={bgColor}
            luminousInk={isLight}
            shine={isLight ? 1.12 : undefined}
            contrast={isLight ? 1.28 : undefined}
            depth={isLight ? 1.0 : undefined}
            fade="edges"
            interactive
            cursorSize={52}
            cursorStrength={0.65}
            intro={false}
            paused={!inView}
            opacity={isLight ? 0.9 : 0.88}
          />
        </div>
      )}

      {/* Subtle light-mode-only center softening so dots stay airy behind heading, copy, and CTAs */}
      {isLight && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{
            background:
              'radial-gradient(ellipse 56% 52% at 50% 48%, rgba(242, 246, 255, 0.72) 0%, rgba(242, 246, 255, 0.36) 52%, rgba(242, 246, 255, 0) 84%)',
          }}
        />
      )}
    </div>
  );
}
