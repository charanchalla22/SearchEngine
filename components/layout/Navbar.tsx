'use client';

import React, { useSyncExternalStore } from 'react';
import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import GlassSurface from '@/components/ui/GlassSurface';
import { SpecularButton } from '@/components/ui/SpecularButton';
import { ThemeSwitcher } from '@/components/ui/ThemeSwitcher';
import { useTheme } from '@/components/providers/ThemeProvider';

function handleAnchorNav(e: React.MouseEvent<HTMLAnchorElement>, targetId: string) {
  if (typeof window === 'undefined' || window.location.pathname !== '/') return;
  const target = document.getElementById(targetId);
  if (!target) return;
  e.preventDefault();
  window.dispatchEvent(new CustomEvent('searchengine:scrollto', { detail: `#${targetId}` }));
}

function subscribeEmpty() {
  return () => {};
}

function getSvgGlassSnapshot(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent;
  return !/Firefox\//.test(ua) && /Chrome|Chromium|Edg\//.test(ua);
}

export function Navbar() {
  const useSvgRefraction = useSyncExternalStore(subscribeEmpty, getSvgGlassSnapshot, () => false);
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === 'light';

  return (
    <header className="fixed inset-x-0 top-3 z-50 px-3 sm:top-4 sm:px-6" data-autoplay-exempt="true">
      <div className="mx-auto max-w-4xl">
        <GlassSurface
          width="100%"
          height={54}
          borderRadius={999}
          borderWidth={0.05}
          backgroundOpacity={isLight ? 0.78 : 0.62}
          brightness={isLight ? 92 : 14}
          opacity={0.94}
          blur={16}
          displace={0.22}
          distortionScale={-14}
          redOffset={0}
          greenOffset={0}
          blueOffset={0}
          saturation={1.2}
          refraction={useSvgRefraction}
          renderer="auto"
          className="nav-icy-glass glass-optical shadow-[0_12px_32px_-12px_var(--ambient-glow)]"
        >
          <div className="flex w-full items-center justify-between gap-2 px-3 sm:px-4">
            {/* Left: Brand Logo & Name */}
            <Link
              href="/#home"
              onClick={(e) => handleAnchorNav(e, 'home')}
              aria-label="SearchEngine home"
              className="inline-flex shrink-0 items-center gap-2 rounded-full py-1 pl-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[var(--glass-border)] bg-[var(--accent-soft)]">
                <Search className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
              </span>
              <span className="font-display text-[14.5px] font-medium tracking-[-0.02em] text-[var(--foreground)] min-[380px]:text-[15.5px] sm:text-[16.5px]">
                SearchEngine
              </span>
            </Link>

            {/* Right: Light/Dark Toggle + Join the Waitlist CTA */}
            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
              <ThemeSwitcher />

              <SpecularButton
                href="/#waitlist"
                onClick={(e) =>
                  handleAnchorNav(e as React.MouseEvent<HTMLAnchorElement>, 'waitlist')
                }
                size="custom"
                radius={999}
                tint="#ffffff"
                tintOpacity={0.04}
                textColor="#f5f5f5"
                lineColor="#ffffff"
                baseColor={isLight ? '#93c5fd' : '#525252'}
                intensity={1}
                idleIntensity={0.35}
                shineSize={10}
                shineFade={34}
                thickness={1.2}
                glow={isLight ? 0.65 : 1}
                followMouse
                proximity={250}
                dataAutoplayExempt
                className="btn-primary-gloss group inline-flex shrink-0 whitespace-nowrap bg-[var(--accent)] px-3 py-1.5 font-body text-[12.5px] font-medium text-white shadow-[0_8px_22px_-6px_rgba(59,130,246,0.5)] hover:brightness-110 active:scale-[0.98] min-[380px]:px-3.5 min-[380px]:py-2 min-[380px]:text-[13px] sm:px-5 sm:text-[14.5px]"
                contentClassName="gap-1 sm:gap-1.5"
              >
                <span className="min-[380px]:hidden">Join</span>
                <span className="hidden min-[380px]:inline">Join the Waitlist</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </SpecularButton>
            </div>
          </div>
        </GlassSurface>
      </div>
    </header>
  );
}
