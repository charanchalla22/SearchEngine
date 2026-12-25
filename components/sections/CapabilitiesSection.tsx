'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { CAPABILITIES_CONTENT, type CapabilityItem, type CapabilityStatus } from '@/data/capabilities';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useViewportCapabilities } from '@/hooks/useViewportCapabilities';
import { cn } from '@/lib/utils';

function statusBadgeStyle(status: CapabilityStatus): string {
  if (status === 'In development') {
    return 'border-[var(--accent)]/45 bg-[var(--accent-soft)] text-[var(--accent)]';
  }
  if (status === 'Planned') {
    return 'border-[var(--accent-amber)]/45 bg-[var(--accent-amber)]/10 text-[var(--accent-amber)]';
  }
  return 'border-[var(--border)] text-[var(--foreground-secondary)]';
}

function chunkIntoThrees(items: readonly CapabilityItem[]): CapabilityItem[][] {
  const batches: CapabilityItem[][] = [];
  for (let i = 0; i < items.length; i += 3) {
    batches.push(items.slice(i, i + 3));
  }
  return batches;
}

export function CapabilitiesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const batchCounterRef = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();
  const { canPinHeight, isDesktop } = useViewportCapabilities();
  const [fallbackNatural, setFallbackNatural] = useState(false);
  const [mobileOpenIdx, setMobileOpenIdx] = useState<string | null>('01');
  const [resizeTick, setResizeTick] = useState(0);

  const { heading, subhead, items } = CAPABILITIES_CONTENT;
  const batches = useMemo(() => chunkIntoThrees(items), [items]);
  const wantsPin = isDesktop && canPinHeight && !reducedMotion;

  // Recalculate measured layout cleanly on window resize
  useEffect(() => {
    if (!wantsPin) return;
    let timer = 0;
    const onResize = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setResizeTick((t) => t + 1), 200);
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', onResize);
    };
  }, [wantsPin]);

  useEffect(() => {
    const el = sectionRef.current;
    const stageEl = stageRef.current;
    if (!el || !stageEl || !wantsPin) {
      setFallbackNatural(false);
      return;
    }

    let mounted = true;
    let ctx: { revert: () => void } | null = null;
    let retryTimer = 0;

    const setup = async () => {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      if (!mounted) return;

      // Guard against measuring while stageEl is hidden during breakpoint switches
      if (stageEl.offsetWidth === 0 || stageEl.offsetParent === null) {
        retryTimer = window.setTimeout(() => {
          if (mounted) setResizeTick((t) => t + 1);
        }, 120);
        return;
      }

      await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));
      if (!mounted || stageEl.offsetWidth === 0) return;

      const batchEls = Array.from(stageEl.querySelectorAll<HTMLElement>('.cap-batch'));
      if (batchEls.length === 0) return;

      const availableH = Math.max(360, window.innerHeight - 122);
      const ENTRY_GAP = 16;

      const batchMetrics = batchEls.map((batchEl) => {
        const entries = Array.from(batchEl.querySelectorAll<HTMLElement>('.cap-entry'));
        const headHeights = entries.map(
          (entry) => entry.querySelector<HTMLElement>('.cap-entry-head')?.offsetHeight ?? 0
        );
        const bodyHeights = entries.map(
          (entry) => entry.querySelector<HTMLElement>('.cap-body-measure')?.offsetHeight ?? 0
        );
        const fullHeights = headHeights.map((hh, i) => hh + 10 + bodyHeights[i]);
        const expandedTotal =
          fullHeights.reduce((sum, h) => sum + h, 0) +
          ENTRY_GAP * Math.max(0, entries.length - 1);
        return { entries, headHeights, bodyHeights, fullHeights, expandedTotal };
      });

      // Retry briefly if layout metrics have not settled yet
      if (
        batchMetrics.some(
          (m) => m.headHeights.some((h) => h < 12) || m.bodyHeights.some((h) => h < 20)
        )
      ) {
        retryTimer = window.setTimeout(() => {
          if (mounted) setResizeTick((t) => t + 1);
        }, 120);
        return;
      }

      const maxExpanded = Math.max(...batchMetrics.map((m) => m.expandedTotal));

      // Gracefully fall back to natural scrolling only if 3 expanded items truly cannot fit
      if (maxExpanded > availableH + 8) {
        setFallbackNatural(true);
        return;
      }

      setFallbackNatural(false);

      // Update stage height directly on DOM node (avoids mid-pin React re-renders)
      const computedStageH = Math.min(availableH, Math.max(maxExpanded + 16, 460));
      stageEl.style.height = `${computedStageH}px`;

      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      if (!mounted) return;
      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        const COMPACT_GAP = 18;
        const batchCount = batchEls.length;
        const BATCH_DUR = 1.0; // Normalized choreography per batch
        const HOLD_DUR = 0.28; // Comfortable reading hold after badges appear
        const TRANS_DUR = 0.24; // Smooth overlapping exit/enter crossfade between batches
        const stride = BATCH_DUR + HOLD_DUR + TRANS_DUR;
        const totalDuration = batchCount * (BATCH_DUR + HOLD_DUR) + Math.max(0, batchCount - 1) * TRANS_DUR;

        // Calculate dynamic scroll distance based strictly on number of groups & viewport height
        const scrollSpan = Math.round(
          Math.max(window.innerHeight * 2.4, batchCount * window.innerHeight * 2.05)
        );

        const tl = gsap.timeline({ defaults: { ease: 'none' } });

        batchEls.forEach((batchEl, bIdx) => {
          const { entries, headHeights, fullHeights, expandedTotal } = batchMetrics[bIdx];

          // Compact vertically centered positions for initial headings
          const compactTotal =
            headHeights.reduce((sum, h) => sum + h, 0) +
            COMPACT_GAP * Math.max(0, entries.length - 1);
          const compactStartY = (computedStageH - compactTotal) / 2;
          const yCompact: number[] = [];
          let cy = compactStartY;
          for (let i = 0; i < entries.length; i++) {
            yCompact.push(cy);
            cy += headHeights[i] + COMPACT_GAP;
          }

          // Expanded vertically centered positions (Heading 01 up, 02 middle, 03 down)
          const expandedStartY = Math.max(0, (computedStageH - expandedTotal) / 2);
          const yExpanded: number[] = [];
          let ey = expandedStartY;
          for (let i = 0; i < entries.length; i++) {
            yExpanded.push(ey);
            ey += fullHeights[i] + ENTRY_GAP;
          }

          const slotStart = bIdx * stride;
          tl.addLabel(`group-${bIdx}-start`, slotStart);

          // Initial DOM states (all groups remain mounted throughout!)
          gsap.set(batchEl, {
            autoAlpha: bIdx === 0 ? 1 : 0,
            y: bIdx === 0 ? 0 : 48,
            pointerEvents: bIdx === 0 ? 'auto' : 'none',
          });

          entries.forEach((entry, i) => {
            const ghost = entry.querySelector<HTMLElement>('.cap-body-ghost');
            const reveal = entry.querySelector<HTMLElement>('.cap-body-reveal');
            const scanLine = entry.querySelector<HTMLElement>('.cap-scan-line');
            const badge = entry.querySelector<HTMLElement>('.cap-status-badge');
            const rule = entry.querySelector<HTMLElement>('.cap-entry-rule');

            gsap.set(entry, { y: yCompact[i] });
            if (ghost) gsap.set(ghost, { opacity: 0, y: 6 });
            if (reveal) gsap.set(reveal, { clipPath: 'inset(0% 100% 0% 0%)', opacity: 1 });
            if (scanLine) gsap.set(scanLine, { left: '0%', opacity: 0 });
            if (badge) gsap.set(badge, { opacity: 0, x: 10 });
            if (rule) gsap.set(rule, { scaleX: 0, opacity: 0 });
          });

          // Batch 2+ enters smoothly from below right as previous group fades away (zero overlapping readable text)
          if (bIdx > 0) {
            tl.to(
              batchEl,
              {
                autoAlpha: 1,
                y: 0,
                pointerEvents: 'auto',
                duration: TRANS_DUR * 0.56,
                ease: 'power2.out',
              },
              slotStart - TRANS_DUR * 0.50
            );
          }

          // 0% – 15%: Compact headings hold tightly stacked
          // 15% – 40%: Physical vertical separation of the SAME heading elements
          tl.addLabel(`group-${bIdx}-expand`, slotStart + 0.15);
          entries.forEach((entry, i) => {
            const rule = entry.querySelector<HTMLElement>('.cap-entry-rule');
            tl.to(
              entry,
              {
                y: yExpanded[i],
                duration: 0.25,
                ease: 'power2.inOut',
              },
              slotStart + 0.15
            );
            if (rule) {
              tl.to(
                rule,
                { scaleX: 1, opacity: 0.85, duration: 0.2, ease: 'power2.out' },
                slotStart + 0.24
              );
            }
          });

          // 40% – 55%: Supporting content softly emerges beneath each heading
          entries.forEach((entry) => {
            const ghost = entry.querySelector<HTMLElement>('.cap-body-ghost');
            if (ghost) {
              tl.to(
                ghost,
                { opacity: 0.22, y: 0, duration: 0.15, ease: 'power2.out' },
                slotStart + 0.40
              );
            }
          });

          // 55% – 75%: Thin luminous blue vertical scan wipe left-to-right across supporting copy
          tl.addLabel(`group-${bIdx}-wipe`, slotStart + 0.55);
          entries.forEach((entry) => {
            const reveal = entry.querySelector<HTMLElement>('.cap-body-reveal');
            const scanLine = entry.querySelector<HTMLElement>('.cap-scan-line');
            const ghost = entry.querySelector<HTMLElement>('.cap-body-ghost');

            if (scanLine) {
              tl.to(scanLine, { opacity: 1, duration: 0.025, ease: 'power1.out' }, slotStart + 0.545)
                .to(scanLine, { left: '100%', duration: 0.20, ease: 'none' }, slotStart + 0.55)
                .to(scanLine, { opacity: 0, duration: 0.03, ease: 'power1.in' }, slotStart + 0.745);
            }
            if (reveal) {
              tl.to(
                reveal,
                { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.20, ease: 'none' },
                slotStart + 0.55
              );
            }
            if (ghost) {
              tl.to(ghost, { opacity: 0, duration: 0.06, ease: 'power1.out' }, slotStart + 0.72);
            }
          });

          // 75% – 85%: Existing development-status badges appear on the right
          tl.addLabel(`group-${bIdx}-badges`, slotStart + 0.75);
          entries.forEach((entry, i) => {
            const badge = entry.querySelector<HTMLElement>('.cap-status-badge');
            if (badge) {
              tl.to(
                badge,
                { opacity: 1, x: 0, duration: 0.1, ease: 'power2.out' },
                slotStart + 0.75 + i * 0.015
              );
            }
          });

          // 85% – (100% + HOLD_DUR): Hold completed composition comfortably for reading
          tl.addLabel(`group-${bIdx}-hold`, slotStart + 0.85);
          tl.to({}, { duration: HOLD_DUR + 0.15 }, slotStart + 0.85);

          // Stage 3 exit (for non-final groups): smoothly slide upward & clear out before next batch rises in
          if (bIdx < batchCount - 1) {
            const exitStart = slotStart + BATCH_DUR + HOLD_DUR;
            tl.addLabel(`group-${bIdx}-exit`, exitStart);
            tl.to(
              batchEl,
              {
                autoAlpha: 0,
                y: -48,
                pointerEvents: 'none',
                duration: TRANS_DUR * 0.54,
                ease: 'power2.inOut',
              },
              exitStart
            );
          }
        });

        // Compute normalized crossover thresholds so 01/02 -> 02/02 updates at the exact visual swap
        const switchThresholds = Array.from({ length: batchCount - 1 }, (_, i) => {
          const exitMid = (i * stride + BATCH_DUR + HOLD_DUR + TRANS_DUR * 0.45) / totalDuration;
          return exitMid;
        });

        let lastBatch = -1;

        // Higher refreshPriority (20) guarantees #capabilities computes pinSpacing BEFORE #where-it-fits (10)!
        ScrollTrigger.create({
          id: 'capabilities-master',
          trigger: el,
          start: 'top top',
          end: () => `+=${scrollSpan}`,
          pin: true,
          pinSpacing: true,
          scrub: 0.45,
          anticipatePin: 1,
          refreshPriority: 20,
          invalidateOnRefresh: true,
          animation: tl,
          onUpdate: (self) => {
            const p = self.progress;
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleY(${Math.max(0.06, p).toFixed(4)})`;
            }
            let currentBatch = 0;
            for (let i = 0; i < switchThresholds.length; i++) {
              if (p >= switchThresholds[i]) currentBatch = i + 1;
            }
            if (currentBatch !== lastBatch && batchCounterRef.current) {
              lastBatch = currentBatch;
              batchCounterRef.current.textContent = `${String(currentBatch + 1).padStart(2, '0')} / ${String(batchCount).padStart(2, '0')}`;
            }
          },
        });

        // Enforce strict DOM-order refresh so downstream pinned sections (#where-it-fits) never start early
        window.requestAnimationFrame(() => {
          ScrollTrigger.sort();
          ScrollTrigger.refresh();
        });
      }, el);
    };

    setup();

    return () => {
      mounted = false;
      if (retryTimer) window.clearTimeout(retryTimer);
      ctx?.revert();
    };
  }, [wantsPin, resizeTick]);

  const showPinnedDesktop = wantsPin && !fallbackNatural;

  return (
    <section
      id="capabilities"
      ref={sectionRef}
      aria-label="What we are building"
      className={cn(
        'relative scroll-mt-24 overflow-x-clip border-t border-[var(--border)] bg-[var(--background)] px-[var(--page-gutter)]',
        showPinnedDesktop
          ? 'min-h-[100svh] flex items-center pt-[76px] pb-[24px]'
          : 'py-[var(--section-spacing)]'
      )}
    >
      <div
        className={cn(
          'mx-auto grid w-full max-w-[1440px] grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14',
          showPinnedDesktop ? 'lg:items-center' : 'lg:items-start'
        )}
      >
        {/* Left side: Vertically centered heading + intro + synchronized batch indicator */}
        <div className={cn('lg:col-span-5', !showPinnedDesktop && 'lg:sticky lg:top-28')}>
          <h2 className="font-display text-[length:var(--fs-heading)] font-normal leading-[1.05] tracking-[-0.03em] text-[var(--foreground)]">
            {heading}
          </h2>
          <p className="mt-4 max-w-[44ch] font-body text-[length:var(--fs-body)] leading-[1.6] text-[var(--foreground-secondary)]">
            {subhead}
          </p>

          {showPinnedDesktop && (
            <div className="mt-8 hidden items-center gap-4 lg:flex">
              <div
                aria-hidden="true"
                className="relative h-12 w-[2px] overflow-hidden rounded-full bg-[var(--border)]"
              >
                <div
                  ref={progressBarRef}
                  className="h-full w-full origin-top rounded-full bg-[var(--accent)] will-change-transform"
                  style={{ transform: 'scaleY(0.06)' }}
                />
              </div>
              <div className="flex flex-col gap-0.5">
                <span
                  ref={batchCounterRef}
                  className="font-mono text-[13.5px] font-medium text-[var(--foreground)] tabular-nums"
                >
                  01 / {String(batches.length).padStart(2, '0')}
                </span>
                <span className="font-body text-[13px] text-[var(--foreground-muted)]">
                  Scroll to reveal details
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Right side — Desktop pinned multi-group physical-spread stage */}
        <div
          ref={stageRef}
          className={cn(
            'relative hidden lg:col-span-7 lg:block',
            !showPinnedDesktop && 'lg:hidden'
          )}
          style={{ height: '520px' }}
        >
          {batches.map((batch, bIdx) => (
            <div
              key={bIdx}
              data-cap-batch={bIdx}
              className={cn(
                'cap-batch absolute inset-0 will-change-transform',
                bIdx > 0 && 'opacity-0 pointer-events-none'
              )}
            >
              {batch.map((item) => (
                <article
                  key={item.number}
                  className="cap-entry absolute inset-x-0 top-0 will-change-transform"
                >
                  {/* Heading Row: only number + title visible initially; status badge appears last */}
                  <div className="cap-entry-head flex items-center justify-between gap-4">
                    <div className="flex items-baseline gap-3.5 min-w-0">
                      <span className="font-mono text-[14px] text-[var(--accent)] shrink-0">
                        {item.number}
                      </span>
                      <h3 className="truncate font-display text-[clamp(22px,2vw,28px)] font-medium leading-[1.2] tracking-[-0.025em] text-[var(--foreground)]">
                        {item.title}
                      </h3>
                    </div>

                    <span
                      className={cn(
                        'cap-status-badge shrink-0 rounded-full border px-3 py-0.5 font-body text-[12.5px] font-medium',
                        statusBadgeStyle(item.status)
                      )}
                    >
                      {item.status}
                    </span>
                  </div>

                  {/* Subtle horizontal rule revealing as entries physically separate */}
                  <div
                    aria-hidden="true"
                    className="cap-entry-rule mt-2 h-px w-full origin-left bg-[var(--border)]"
                  />

                  {/* Supporting content zone with faint emerge + luminous blue vertical scan wipe */}
                  <div className="cap-body-measure mt-2.5 pl-8">
                    <div className="relative">
                      {/* Faint pre-reveal silhouette layer */}
                      <div aria-hidden="true" className="cap-body-ghost">
                        <p className="max-w-xl font-body text-[14.5px] leading-[1.45] text-[var(--foreground-secondary)] xl:text-[15px]">
                          {item.summary}
                        </p>
                        <ul className="mt-1.5 grid grid-cols-2 gap-x-5 gap-y-1">
                          {item.points.map((pt) => (
                            <li
                              key={pt}
                              className="flex items-start gap-2 font-body text-[13px] leading-[1.35] text-[var(--foreground-secondary)] xl:text-[13.5px]"
                            >
                              <span className="mt-[0.42rem] h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]" />
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Full-contrast crisp layer unlocked left-to-right by the vertical blue scan line */}
                      <div className="cap-body-reveal absolute inset-0">
                        <p className="max-w-xl font-body text-[14.5px] leading-[1.45] text-[var(--foreground-secondary)] xl:text-[15px]">
                          {item.summary}
                        </p>
                        <ul className="mt-1.5 grid grid-cols-2 gap-x-5 gap-y-1">
                          {item.points.map((pt) => (
                            <li
                              key={pt}
                              className="flex items-start gap-2 font-body text-[13px] leading-[1.35] text-[var(--foreground-secondary)] xl:text-[13.5px]"
                            >
                              <span className="mt-[0.42rem] h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]" />
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Thin theme-aware vertical scanning wipe line (royal blue/indigo in light mode, luminous cyan in dark) */}
                      <div
                        aria-hidden="true"
                        className="cap-scan-line pointer-events-none absolute -top-0.5 bottom-0 w-[2.5px] rounded-full"
                        style={{
                          left: '0%',
                          opacity: 0,
                          backgroundColor: 'var(--wipe-line-color)',
                          boxShadow: '0 0 14px 2.5px var(--wipe-line-glow)',
                        }}
                      />
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ))}
        </div>

        {/* Desktop natural-scrolling fallback when viewport height cannot fit 3 expanded items */}
        {!showPinnedDesktop && isDesktop && (
          <div className="hidden divide-y divide-[var(--border)] border-t border-b border-[var(--border)] lg:col-span-7 lg:block">
            {items.map((item) => (
              <article key={item.number} className="py-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-baseline gap-4 min-w-0">
                    <span className="font-mono text-[14px] text-[var(--accent)] shrink-0">
                      {item.number}
                    </span>
                    <h3 className="font-display text-[clamp(22px,2vw,28px)] font-medium leading-[1.18] tracking-[-0.025em] text-[var(--foreground)]">
                      {item.title}
                    </h3>
                  </div>
                  <span
                    className={cn(
                      'shrink-0 rounded-full border px-3 py-0.5 font-body text-[12.5px] font-medium',
                      statusBadgeStyle(item.status)
                    )}
                  >
                    {item.status}
                  </span>
                </div>
                <div className="pt-2.5 pl-8">
                  <p className="max-w-xl font-body text-[15.5px] leading-[1.55] text-[var(--foreground-secondary)]">
                    {item.summary}
                  </p>
                  <ul className="mt-2.5 grid grid-cols-1 gap-x-6 gap-y-1.5 sm:grid-cols-2">
                    {item.points.map((pt) => (
                      <li
                        key={pt}
                        className="flex items-start gap-2 font-body text-[14px] leading-[1.42] text-[var(--foreground-secondary)]"
                      >
                        <span className="mt-[0.46rem] h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Mobile / Tablet sequential expandable rows without forced pinning */}
        <div className="divide-y divide-[var(--border)] border-t border-b border-[var(--border)] lg:hidden">
          {items.map((item) => {
            const isOpen = reducedMotion || mobileOpenIdx === item.number;
            return (
              <article key={item.number} className="py-5">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() =>
                    setMobileOpenIdx((prev) => (prev === item.number ? null : item.number))
                  }
                  className="flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="font-mono text-[13.5px] text-[var(--accent)]">
                        {item.number}
                      </span>
                      <span
                        className={cn(
                          'rounded-full border px-2.5 py-0.5 font-body text-[12.5px] font-medium',
                          statusBadgeStyle(item.status)
                        )}
                      >
                        {item.status}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display text-[22px] font-medium leading-[1.2] tracking-[-0.02em] text-[var(--foreground)]">
                      {item.title}
                    </h3>
                  </div>
                  <ChevronDown
                    className={cn(
                      'h-5 w-5 shrink-0 text-[var(--foreground-muted)] transition-transform duration-300',
                      isOpen && 'rotate-180 text-[var(--accent)]'
                    )}
                    aria-hidden="true"
                  />
                </button>

                <div
                  className={cn(
                    'grid transition-[grid-template-rows,opacity] duration-300 ease-out',
                    isOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                  )}
                >
                  <div className="overflow-hidden">
                    <div className="pt-3.5">
                      <p className="font-body text-[15.5px] leading-[1.58] text-[var(--foreground-secondary)]">
                        {item.summary}
                      </p>
                      <ul className="mt-3 space-y-1.5">
                        {item.points.map((pt) => (
                          <li
                            key={pt}
                            className="flex items-start gap-2 font-body text-[14.5px] leading-[1.48] text-[var(--foreground-secondary)]"
                          >
                            <span className="mt-[0.52rem] h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
