import React from 'react';
import { SEARCH_ENGINE_CONTENT } from '@/data/marketing-content';
import { BlurText } from '@/components/motion/BlurText';
import { PerspectivePanel } from '@/components/motion/PerspectivePanel';
import { SearchDemo } from '@/components/search/SearchDemo';

export function SearchUnderstandingScene() {
  const { understanding } = SEARCH_ENGINE_CONTENT;

  return (
    <section
      id="understanding"
      data-scene="understanding"
      aria-label="Search Should Understand"
      className="film-scene relative isolate overflow-hidden bg-[#08090F] px-6 py-28 sm:py-36 lg:py-44"
    >
      {/* Subtle Cobalt/Burgundy deep horizon atmosphere */}
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 65% 48% at 72% 45%, rgba(48, 85, 146, 0.14) 0%, rgba(96, 40, 40, 0.06) 45%, transparent 78%)',
        }}
      />

      <div className="mx-auto w-full max-w-6xl">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-16">
          {/* Left Editorial Copy (enters from left) */}
          <div className="understanding-left lg:col-span-5">
            <BlurText
              text={understanding.headline}
              emphasisWords={['understand']}
              className="text-[clamp(34px,4.4vw,64px)] leading-[1.06]"
            />
            <p className="mt-7 font-body text-[17px] leading-[1.6] text-[#F2F0EA]/95 sm:text-[18px]">
              {understanding.lead}
            </p>
            <p className="mt-4 font-body text-[16px] leading-[1.6] text-[#B3B9C7] sm:text-[17px]">
              {understanding.problem}
            </p>
            <p className="mt-4 font-body text-[16px] leading-[1.6] text-[#B3B9C7] sm:text-[17px]">
              {understanding.solution}
            </p>
          </div>

          {/* Right Animated Comparison (enters from right with subtle perspective) */}
          <div className="understanding-right lg:col-span-7">
            <PerspectivePanel className="understanding-demo-panel border-0 bg-transparent p-0">
              <SearchDemo />
            </PerspectivePanel>
          </div>
        </div>

        {/* Standalone Closing Statement with Masked Reveal */}
        <div className="mt-28 overflow-hidden text-center sm:mt-36">
          <p className="understanding-closer-text font-display text-[clamp(34px,4.8vw,68px)] font-normal leading-[1.06] tracking-[-0.03em] text-[#F2F0EA]">
            Less searching. <span className="text-[#AFC8FA]">More discovering.</span>
          </p>
        </div>
      </div>
    </section>
  );
}
