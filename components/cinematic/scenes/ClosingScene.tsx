'use client';

import React from 'react';
import { SEARCH_ENGINE_CONTENT } from '@/data/marketing-content';
import { BlurText } from '@/components/motion/BlurText';
import StarBorder from '@/components/ui/StarBorder';

export function ClosingScene() {
  const { closing } = SEARCH_ENGINE_CONTENT;

  const handleWaitlistScroll = (e: React.MouseEvent<HTMLElement>) => {
    const el = document.getElementById('waitlist');
    if (!el) return;
    e.preventDefault();
    window.dispatchEvent(new CustomEvent('searchengine:scrollto', { detail: '#waitlist' }));
  };

  return (
    <section
      data-scene="closing"
      aria-label="Closing Statement"
      className="film-scene relative isolate overflow-hidden bg-[#08090F] px-6 py-32 sm:py-44"
    >
      {/* Calm Cobalt + muted Burgundy horizon wash — no WebGL */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 62% 45% at 50% 42%, rgba(48, 85, 146, 0.16) 0%, rgba(96, 40, 40, 0.08) 45%, #08090F 84%)',
        }}
      />

      <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center text-center">
        <BlurText
          text={closing.headline}
          emphasisWords={['beginning.']}
          className="closing-headline text-[clamp(38px,5.2vw,76px)] leading-[1.04]"
        />

        <p className="closing-copy mt-7 max-w-xl font-body text-[17px] leading-[1.6] text-[#F2F0EA]/95 sm:text-[18px]">
          {closing.body1}
        </p>
        <p className="closing-copy mt-3 max-w-xl font-body text-[16px] leading-[1.6] text-[#B3B9C7] sm:text-[17px]">
          {closing.body2}
        </p>

        <div className="closing-cta mt-10">
          <StarBorder
            as="a"
            href="#waitlist"
            onClick={handleWaitlistScroll}
            color="#ffffff"
            trailColor="#ffffff"
            duration={4}
            direction="clockwise"
            stars={1}
            trailLength={0.3}
            thickness={1}
            radius={12}
            glow={0.6}
            hover="lap"
            sparkle={false}
            clickPulse
            theme="dark"
          >
            {closing.cta}
          </StarBorder>
        </div>

        <p className="closing-copy mt-5 font-body text-[13px] text-[#939BAC]">
          {closing.footnote}
        </p>
      </div>
    </section>
  );
}
