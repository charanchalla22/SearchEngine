'use client';

import React from 'react';
import Link from 'next/link';
import { SEARCH_ENGINE_CONTENT } from '@/data/marketing-content';
import { HeroFluxBackground } from '@/components/backgrounds/HeroFluxBackground';

export function HeroScene() {
  const { hero } = SEARCH_ENGINE_CONTENT;

  const handleWaitlistScroll = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const el = document.getElementById('waitlist');
    if (!el) return;
    e.preventDefault();
    window.dispatchEvent(new CustomEvent('searchengine:scrollto', { detail: '#waitlist' }));
  };

  return (
    <section
      id="hero"
      data-scene="hero"
      aria-label="SearchEngine Hero"
      className="film-scene relative isolate flex min-h-[100svh] flex-col items-center justify-center overflow-hidden bg-[#08090F] px-6 pt-28 pb-16"
    >
      {/* Layer 1: Hero-exclusive React Bits FluxLines WebGL background */}
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
        <HeroFluxBackground />
      </div>

      {/* Layer 2: Overall soft edge vignette & bottom fade into #08090F */}
      <div
        className="pointer-events-none absolute inset-0 z-10"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 85% 75% at 50% 45%, rgba(5, 7, 11, 0) 48%, rgba(5, 7, 11, 0.45) 100%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-44"
        aria-hidden="true"
        style={{
          background: 'linear-gradient(to bottom, rgba(8, 9, 15, 0) 0%, #08090F 100%)',
        }}
      />

      {/* Scroll-scrubbed exit veil fading FluxLines naturally on scroll */}
      <div
        className="hero-exit-veil pointer-events-none absolute inset-0 z-10 bg-[#08090F] opacity-0"
        aria-hidden="true"
      />

      {/* Layer 3: Editorial Host Grotesk Composition */}
      <div className="hero-editorial relative z-20 mx-auto flex max-w-5xl flex-col items-center text-center">
        {/* Localized soft elliptical readability halo behind centered hero text */}
        <div
          className="pointer-events-none absolute -inset-x-10 -inset-y-8 -z-10 blur-xl sm:-inset-x-16 sm:-inset-y-10"
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(ellipse 68% 64% at 50% 48%, rgba(5, 7, 11, 0.7) 0%, rgba(5, 7, 11, 0.42) 50%, rgba(5, 7, 11, 0) 80%)',
          }}
        />

        <h1 className="font-display text-[clamp(44px,5.8vw,88px)] font-normal leading-[1.04] tracking-[-0.03em] text-[#F2F0EA] [text-shadow:0_2px_24px_rgba(5,7,11,0.55)]">
          <span className="hero-line-1 block will-change-[transform,opacity,filter]">
            {hero.line1}
          </span>
          <span className="hero-line-2 mt-1 block will-change-[transform,opacity,filter]">
            {hero.line2}
          </span>
        </h1>

        <p className="hero-support mt-7 max-w-2xl font-body text-[17px] leading-[1.6] text-[#F2F0EA] sm:text-[18px]">
          {hero.subhead}
        </p>

        <p className="hero-support mt-3 max-w-2xl font-body text-[16px] leading-[1.6] text-[#B3B9C7] sm:text-[17px]">
          {hero.description}
        </p>

        <div className="hero-cta-wrap mt-9 flex flex-col items-center gap-3.5">
          <Link
            href="#waitlist"
            onClick={handleWaitlistScroll}
            className="inline-flex items-center justify-center rounded-full bg-[#F2F0EA] px-7 py-3 font-body text-[15px] font-medium text-[#08090F] shadow-[0_10px_32px_rgba(5,7,11,0.65)] ring-1 ring-[#AFC8FA]/25 transition-colors hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AFC8FA]"
          >
            {hero.cta}
          </Link>
          <p className="font-body text-[13px] text-[#B3B9C7] [text-shadow:0_2px_12px_rgba(5,7,11,0.9)]">
            {hero.note}
          </p>
        </div>
      </div>

      {/* Transition Anchor Whisper */}
      <div
        className="hero-scroll-hint relative z-20 mt-16 font-body text-[13px] text-[#B3B9C7] [text-shadow:0_2px_14px_rgba(5,7,11,0.95)] sm:mt-20"
        aria-hidden="true"
      >
        Scroll to explore
      </div>
    </section>
  );
}
