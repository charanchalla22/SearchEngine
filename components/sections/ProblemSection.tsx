'use client';

import React, { useEffect, useRef } from 'react';
import { PROBLEM_APPROACH_CONTENT } from '@/data/capabilities';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { setupFocusRevealSection } from '@/lib/motion/focusReveal';

export function ProblemSection() {
  const { heading, lead, quote, approachTitle, approachPoints } = PROBLEM_APPROACH_CONTENT;
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion) return;
    let mounted = true;
    let cleanup: (() => void) | undefined;

    setupFocusRevealSection(
      el,
      [
        { selector: '.problem-head', y: 20, scale: 0.97, blur: 5 },
        { selector: '.problem-quote', x: -24, y: 0, scale: 0.97, blur: 4 },
        { selector: '.problem-point', x: 24, y: 0, scale: 0.97, blur: 4, stagger: 0.08 },
      ],
      { parallaxSelector: '.problem-quote', parallaxFromY: 14, parallaxToY: -12 }
    ).then((fn) => {
      if (mounted) cleanup = fn;
      else fn();
    });

    return () => {
      mounted = false;
      cleanup?.();
    };
  }, [reducedMotion]);

  return (
    <section
      id="problem"
      ref={sectionRef}
      aria-label="The Problem and Our Approach"
      className="relative overflow-x-clip border-t border-[var(--border)] bg-[var(--background-secondary)] px-[var(--page-gutter)] py-[var(--section-spacing)]"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="problem-head max-w-3xl">
          <h2 className="font-display text-[length:var(--fs-heading)] font-normal leading-[1.06] tracking-[-0.03em] text-[var(--foreground)]">
            {heading}
          </h2>
          <p className="mt-5 max-w-[62ch] font-body text-[length:var(--fs-body)] leading-[1.65] text-[var(--foreground-secondary)]">
            {lead}
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-10 border-t border-[var(--border)] pt-10 lg:mt-16 lg:grid-cols-12 lg:gap-16 lg:pt-12">
          <div className="problem-quote min-w-0 lg:col-span-6">
            <blockquote className="font-display text-[length:var(--fs-subheading)] font-normal leading-[1.18] tracking-[-0.025em] text-[var(--foreground)]">
              &ldquo;{quote}&rdquo;
            </blockquote>
          </div>

          <div className="problem-quote min-w-0 lg:col-span-6">
            <h3 className="font-display text-[length:var(--fs-card-title)] font-medium leading-[1.2] tracking-[-0.02em] text-[var(--foreground)]">
              {approachTitle}
            </h3>

            <ul className="mt-6 divide-y divide-[var(--border)]">
              {approachPoints.map((pt, idx) => (
                <li
                  key={pt}
                  className="problem-point flex items-baseline gap-4 py-4 font-body text-[17px] leading-[1.55] text-[var(--foreground-secondary)] sm:text-[18px]"
                >
                  <span className="font-mono text-[14px] text-[var(--accent)]">
                    0{idx + 1}
                  </span>
                  <span className="text-[var(--foreground)]">{pt}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
