'use client';

import React, { useEffect, useRef, useState } from 'react';
import { AUDIENCE_CONTENT } from '@/data/capabilities';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/utils';

export function AudienceSection() {
  const { heading, subhead, groups } = AUDIENCE_CONTENT;
  const sectionRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<HTMLDivElement>(null);
  const progressLineRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const [scrollProgress, setScrollProgress] = useState(reducedMotion ? 1 : 0);

  const count = groups.length;
  // Map continuous scroll progress (0..1) cleanly to active role index
  const activeIdx = reducedMotion
    ? count - 1
    : Math.min(count - 1, Math.max(0, Math.floor(scrollProgress * count * 0.999)));

  useEffect(() => {
    const el = sectionRef.current;
    const listEl = timelineRef.current;
    if (!el || !listEl || reducedMotion) return;

    let mounted = true;
    let ctx: { revert: () => void } | null = null;

    const setup = async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      if (!mounted) return;
      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        const line = progressLineRef.current;
        const rows = gsap.utils.toArray<HTMLElement>('.audience-role-row');

        // Master reversible ScrollTrigger driving the single continuous timeline line
        ScrollTrigger.create({
          id: 'audience-continuous-timeline',
          trigger: listEl,
          start: 'top 74%',
          end: 'bottom 58%',
          scrub: 0.65,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            const p = self.progress;
            if (line) {
              line.style.transform = `scaleY(${Math.max(0.02, p).toFixed(4)})`;
            }
            setScrollProgress(p);
          },
        });

        // Smooth, reversible per-row title wipe & staggered description reveal synced to scroll
        rows.forEach((row) => {
          const title = row.querySelector<HTMLElement>('.audience-role-title');
          const desc = row.querySelector<HTMLElement>('.audience-role-desc');

          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: row,
              start: 'top 86%',
              end: 'top 48%',
              scrub: 0.55,
            },
          });

          if (title) {
            tl.fromTo(
              title,
              { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.28, x: -10 },
              {
                clipPath: 'inset(0% 0% 0% 0%)',
                opacity: 1,
                x: 0,
                duration: 0.58,
                ease: 'power2.out',
              },
              0
            );
          }

          if (desc) {
            tl.fromTo(
              desc,
              { opacity: 0.2, y: 12 },
              { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' },
              0.28
            );
          }
        });
      }, el);
    };

    setup();

    return () => {
      mounted = false;
      ctx?.revert();
    };
  }, [reducedMotion]);

  return (
    <section
      id="audience"
      ref={sectionRef}
      aria-label="Who should join"
      className="relative scroll-mt-24 overflow-x-clip border-t border-[var(--border)] bg-[var(--background-secondary)] px-[var(--page-gutter)] py-[var(--section-spacing)]"
    >
      <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Left Sticky Heading Column (Desktop) */}
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <h2 className="font-display text-[length:var(--fs-heading)] font-normal leading-[1.05] tracking-[-0.03em] text-[var(--foreground)]">
              {heading}
            </h2>
            <p className="mt-5 max-w-[44ch] font-body text-[length:var(--fs-body)] leading-[1.65] text-[var(--foreground-secondary)]">
              {subhead}
            </p>
          </div>
        </div>

        {/* Right Continuous Vertical Timeline Connecting Every Role */}
        <div className="lg:col-span-7">
          <div ref={timelineRef} className="relative">
            {/* Continuous muted background track connecting node 01 through node 05 */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-[11px] top-[38px] bottom-[38px] w-[2px] rounded-full bg-[var(--border)] sm:left-[13px] sm:top-[48px] sm:bottom-[48px]"
            />

            {/* Continuous animated blue progress line driven by actual scroll progress */}
            <div
              ref={progressLineRef}
              aria-hidden="true"
              className="pointer-events-none absolute left-[11px] top-[38px] bottom-[38px] w-[2px] origin-top rounded-full will-change-transform sm:left-[13px] sm:top-[48px] sm:bottom-[48px]"
              style={{
                transform: reducedMotion ? 'scaleY(1)' : 'scaleY(0.02)',
                background:
                  'linear-gradient(180deg, var(--accent) 0%, var(--accent-indigo, #6366f1) 100%)',
                boxShadow: '0 0 10px var(--ambient-glow)',
              }}
            />

            <ul className="divide-y divide-[var(--border)] border-t border-b border-[var(--border)]">
              {groups.map((grp, idx) => {
                // Node threshold spreads evenly across the continuous track (0..1)
                const threshold = count <= 1 ? 0 : idx / (count - 1);
                const isCompleted = reducedMotion || scrollProgress >= threshold - 0.02;
                const isActive = !reducedMotion && idx === activeIdx && scrollProgress > 0.01;

                return (
                  <li
                    key={grp.id}
                    className="audience-role-row group relative py-7 pl-10 sm:py-10 sm:pl-14"
                  >
                    {/* Milestone Node aligned squarely on the continuous vertical track */}
                    <span
                      aria-hidden="true"
                      className="absolute left-[12px] top-[40px] -translate-x-1/2 -translate-y-1/2 flex h-7 w-7 items-center justify-center sm:left-[14px] sm:top-[50px]"
                    >
                      {/* Outer soft ambient glow for active & completed milestones */}
                      <span
                        className={cn(
                          'absolute inset-0 rounded-full transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                          isActive
                            ? 'scale-100 bg-[var(--accent)]/28 opacity-100'
                            : isCompleted
                              ? 'scale-75 bg-[var(--accent)]/16 opacity-80'
                              : 'scale-50 bg-transparent opacity-0'
                        )}
                      />
                      {/* Milestone ring & illuminated center */}
                      <span
                        className={cn(
                          'relative z-10 flex items-center justify-center rounded-full border-2 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
                          isActive
                            ? 'h-4 w-4 border-[var(--accent)] bg-white shadow-[0_0_16px_var(--accent)] dark:bg-[#dbeafe]'
                            : isCompleted
                              ? 'h-3.5 w-3.5 border-[var(--accent)] bg-[var(--accent)] shadow-[0_0_10px_var(--ambient-glow)]'
                              : 'h-3 w-3 border-[var(--foreground-muted)]/55 bg-[var(--background-secondary)]'
                        )}
                      />
                    </span>

                    <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-8">
                      <span
                        className={cn(
                          'shrink-0 font-mono text-[14px] font-medium transition-colors duration-400 sm:w-8',
                          isCompleted ? 'text-[var(--accent)]' : 'text-[var(--foreground-muted)]'
                        )}
                      >
                        0{idx + 1}
                      </span>

                      <div className="min-w-0 flex-1">
                        <h3
                          className={cn(
                            'audience-role-title font-display text-[clamp(24px,2.8vw,38px)] font-normal leading-[1.15] tracking-[-0.025em] transition-colors duration-400',
                            isActive
                              ? 'text-[var(--foreground)]'
                              : isCompleted
                                ? 'text-[var(--foreground)]/90'
                                : 'text-[var(--foreground-secondary)]'
                          )}
                        >
                          {grp.label}
                        </h3>

                        <p
                          className={cn(
                            'audience-role-desc mt-2.5 max-w-[48ch] font-body text-[16px] leading-[1.6] transition-colors duration-400 sm:text-[17.5px]',
                            isActive || isCompleted
                              ? 'text-[var(--foreground-secondary)]'
                              : 'text-[var(--foreground-muted)]'
                          )}
                        >
                          {grp.description}
                        </p>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
