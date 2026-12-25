'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDown, ArrowRight } from 'lucide-react';
import { HERO_CONTENT } from '@/data/capabilities';
import { HeroPatternWaves } from '@/components/backgrounds/HeroPatternWaves';
import { SpecularButton } from '@/components/ui/SpecularButton';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface HeroProps {
  onSeeHowItWorks?: () => void;
}

export function Hero({ onSeeHowItWorks }: HeroProps) {
  const reducedMotion = useReducedMotion();
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === 'light';

  const handleWaitlistScroll = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = document.getElementById('waitlist');
    if (!el) return;
    e.preventDefault();
    window.dispatchEvent(new CustomEvent('searchengine:scrollto', { detail: '#waitlist' }));
  };

  const handleExploreClick = () => {
    if (onSeeHowItWorks) {
      onSeeHowItWorks();
      return;
    }
    window.dispatchEvent(new CustomEvent('searchengine:scrollto', { detail: '#explore' }));
  };

  return (
    <section
      id="home"
      data-scene="hero"
      aria-label="SearchEngine Hero"
      className="relative isolate flex min-h-[100svh] flex-col items-center justify-center overflow-x-clip bg-[var(--background)] px-[var(--page-gutter)] pt-[clamp(88px,11vh,128px)] pb-[clamp(28px,4.5vh,64px)]"
    >
      {/* Layer 1 — Hero-exclusive Pattern Waves WebGL surface */}
      <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden" aria-hidden="true">
        <HeroPatternWaves />
      </div>

      {/* Layer 2 — Subtle ambient lighting & outer vignette */}
      <div
        className="pointer-events-none absolute inset-0 z-[2] overflow-hidden"
        aria-hidden="true"
      >
        <div
          className="light-atmo-drift-a absolute -left-[10%] -top-[14%] h-[58vh] w-[52vw] rounded-full opacity-60 blur-3xl dark:opacity-0"
          style={{
            background:
              'radial-gradient(circle at 42% 42%, rgba(82, 127, 232, 0.22) 0%, rgba(187, 207, 255, 0.24) 48%, transparent 76%)',
          }}
        />
        <div
          className="light-atmo-drift-b absolute -bottom-[12%] -right-[8%] h-[54vh] w-[48vw] rounded-full opacity-60 blur-3xl dark:opacity-0"
          style={{
            background:
              'radial-gradient(circle at 58% 58%, rgba(187, 207, 255, 0.32) 0%, rgba(82, 127, 232, 0.14) 50%, transparent 76%)',
          }}
        />
        <div
          className="absolute inset-0"
          style={{ background: 'var(--hero-vignette)' }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-28 sm:h-40"
          style={{
            background:
              'linear-gradient(to bottom, transparent 0%, var(--background) 100%)',
          }}
        />
      </div>

      {/* Layer 3 — Localized text protection + Layer 4 — Editorial Hero Composition */}
      <div className="hero-editorial relative z-20 mx-auto flex w-full max-w-[1440px] flex-col items-center text-center">
        <div
          className="hero-text-protection pointer-events-none absolute -inset-x-6 -inset-y-6 -z-10 blur-lg sm:-inset-x-12 sm:-inset-y-10"
          aria-hidden="true"
          style={{ background: 'var(--hero-halo)' }}
        />

        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="font-body text-[length:var(--fs-small)] font-medium tracking-[-0.01em] text-[var(--foreground-secondary)]"
        >
          {HERO_CONTENT.identifier}
        </motion.p>

        <h1 className="mt-[clamp(14px,2.2vh,26px)] font-display text-[length:var(--fs-hero)] font-normal leading-[1.02] tracking-[-0.035em] text-[var(--foreground)]">
          <motion.span
            initial={reducedMotion ? false : { opacity: 0, y: 18, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
            className="hero-line-1 block"
          >
            {HERO_CONTENT.headlineLine1}
          </motion.span>
          <motion.span
            initial={reducedMotion ? false : { opacity: 0, y: 18, filter: 'blur(10px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.72, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="hero-line-2 mt-1 block text-[var(--accent-ice)]"
          >
            {HERO_CONTENT.headlineLine2}
          </motion.span>
        </h1>

        <motion.p
          initial={reducedMotion ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.28, ease: [0.22, 1, 0.36, 1] }}
          className="mt-[clamp(16px,2.8vh,32px)] max-w-[60ch] font-body text-[clamp(1rem,min(1.5vw,2.4vh),1.3125rem)] leading-[1.6] text-[var(--foreground-secondary)]"
        >
          {HERO_CONTENT.description}
        </motion.p>

        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="mt-[clamp(22px,3.6vh,40px)] flex flex-wrap items-center justify-center gap-3.5 sm:gap-4"
        >
          <SpecularButton
            href="#waitlist"
            onClick={(e) => handleWaitlistScroll(e as React.MouseEvent<HTMLAnchorElement>)}
            size="lg"
            radius={18}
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
            glow={isLight ? 0.7 : 1}
            followMouse
            proximity={250}
            className="btn-primary-gloss btn-primary-gloss--auto group bg-[var(--accent)] px-7 py-3.5 font-body text-[clamp(1rem,1.2vw,1.0625rem)] font-medium text-white shadow-[0_14px_34px_-10px_rgba(59,130,246,0.55)] hover:translate-y-[-1px] hover:brightness-110 active:scale-[0.98] sm:px-8 sm:py-4"
            contentClassName="gap-2.5"
          >
            <span>{HERO_CONTENT.primaryCta}</span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1"
              aria-hidden="true"
            />
          </SpecularButton>

          <SpecularButton
            onClick={handleExploreClick}
            size="lg"
            radius={18}
            tint={isLight ? '#3b82f6' : '#ffffff'}
            tintOpacity={0.04}
            textColor={isLight ? '#0d1322' : '#f5f5f5'}
            lineColor={isLight ? '#2563eb' : '#ffffff'}
            baseColor={isLight ? '#93b0ea' : '#525252'}
            intensity={1}
            idleIntensity={0.35}
            shineSize={10}
            shineFade={34}
            thickness={1.2}
            glow={isLight ? 0.45 : 1}
            followMouse
            proximity={250}
            className="btn-secondary-glass glass-frosted px-6 py-3.5 font-body text-[clamp(1rem,1.2vw,1.0625rem)] font-medium text-[var(--foreground)] hover:translate-y-[-1px] sm:px-7 sm:py-4"
          >
            <span>{HERO_CONTENT.secondaryCta}</span>
          </SpecularButton>
        </motion.div>

        <motion.p
          initial={reducedMotion ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.52 }}
          className="mt-[clamp(14px,2.2vh,24px)] font-body text-[length:var(--fs-small)] text-[var(--foreground-muted)]"
        >
          {HERO_CONTENT.caption}
        </motion.p>
      </div>

      {/* Quiet scroll cue */}
      <div className="hero-scroll-hint relative z-20 mt-[clamp(20px,3.5vh,52px)]" aria-hidden="true">
        <ArrowDown className="h-4 w-4 text-[var(--foreground-muted)] opacity-75" />
      </div>
    </section>
  );
}
