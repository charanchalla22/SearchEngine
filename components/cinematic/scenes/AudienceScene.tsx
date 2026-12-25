'use client';

import React, { useState } from 'react';
import { SEARCH_ENGINE_CONTENT } from '@/data/marketing-content';
import { BlurText } from '@/components/motion/BlurText';
import { AnimatedGraph } from '@/components/motion/AnimatedGraph';
import { cn } from '@/lib/utils';

export function AudienceScene() {
  const { audienceHeading, audienceSubhead, audiences } = SEARCH_ENGINE_CONTENT;
  const [activeId, setActiveId] = useState<string>(audiences[0].id);

  return (
    <section
      id="audience"
      data-scene="audience"
      aria-label="Built for Curious Minds"
      className="film-scene relative isolate overflow-hidden bg-[#0D1220] px-6 py-28 sm:py-36 lg:py-44"
    >
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 58% 48% at 76% 52%, rgba(96, 40, 40, 0.12) 0%, rgba(48, 85, 146, 0.1) 45%, transparent 75%)',
        }}
      />

      <div className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-16">
        {/* Left Editorial Copy & Quiet Audience Rows */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          <div className="overflow-hidden">
            <BlurText
              text={audienceHeading}
              emphasisWords={['curious']}
              className="audience-heading text-[clamp(34px,4.4vw,64px)] leading-[1.06]"
            />
          </div>
          <p className="font-body text-[17px] leading-[1.6] text-[#B3B9C7]">{audienceSubhead}</p>

          <ul className="mt-3 flex flex-col divide-y divide-[#AFC8FA]/12">
            {audiences.map((aud, idx) => {
              const isActive = aud.id === activeId;
              return (
                <li
                  key={aud.id}
                  className={idx % 2 === 0 ? 'audience-row-odd' : 'audience-row-even'}
                >
                  <button
                    type="button"
                    onClick={() => setActiveId(aud.id)}
                    onMouseEnter={() => setActiveId(aud.id)}
                    onFocus={() => setActiveId(aud.id)}
                    className={cn(
                      'flex w-full items-center justify-between gap-4 py-4 text-left transition-colors cursor-pointer',
                      isActive ? 'text-[#F2F0EA]' : 'text-[#B3B9C7] hover:text-[#F2F0EA]'
                    )}
                  >
                    <span className="font-body text-[16px] leading-[1.6]">{aud.description}</span>
                    <span
                      className={cn(
                        'h-2 w-2 shrink-0 rounded-full transition-colors',
                        isActive ? 'bg-[#AFC8FA]' : 'bg-[#305592]/60'
                      )}
                      aria-hidden="true"
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Right Cobalt / Ice-Blue Radial Network */}
        <div className="audience-graph-container mx-auto aspect-[16/11] w-full max-w-xl lg:col-span-7">
          <AnimatedGraph activeId={activeId} onSelect={setActiveId} />
        </div>
      </div>
    </section>
  );
}
