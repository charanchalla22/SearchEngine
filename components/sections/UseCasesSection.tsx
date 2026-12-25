'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Code2, FileText, GitBranch, MessageSquare, Network, Sparkles } from 'lucide-react';
import { USE_CASES_CONTENT } from '@/data/capabilities';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useViewportCapabilities } from '@/hooks/useViewportCapabilities';
import { cn } from '@/lib/utils';

function CardVisual({ index, active }: { index: number; active: boolean }) {
  // 01 — AI Chatbots: interactive chat bubbles revealing cited sources on hover/tap
  if (index === 0) {
    return (
      <div className="glass-subtle flex h-[clamp(124px,16.5vh,168px)] flex-col justify-between rounded-2xl border border-[var(--border)] p-3.5 sm:p-4">
        <div className="self-end rounded-2xl rounded-tr-sm border border-[var(--glass-border)] bg-[var(--surface-elevated)] px-3 py-1.5 font-body text-[14px] text-[var(--foreground)]">
          What changed in the latest spec?
        </div>
        <div
          className={cn(
            'self-start rounded-2xl rounded-tl-sm border px-3 py-2 font-body text-[14px] leading-[1.4] transition-all duration-300',
            active
              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--foreground)] translate-y-0 opacity-100'
              : 'border-[var(--border)] bg-[var(--glass-subtle)] text-[var(--foreground-secondary)] translate-y-1 opacity-85'
          )}
        >
          <div className="flex flex-wrap items-center gap-1.5 text-[14px]">
            <MessageSquare className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <span>Grounded with sources</span>
            <span className="rounded bg-[var(--accent)] px-1.5 py-0.5 font-mono text-[14px] text-white">
              [1]
            </span>
            <span className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 font-mono text-[14px] text-[var(--accent)]">
              [2]
            </span>
          </div>
        </div>
      </div>
    );
  }

  // 02 — Autonomous Agents: branching workflow nodes activating sequentially
  if (index === 1) {
    const steps = ['Goal', 'Search', 'Slice', 'Act'];
    return (
      <div className="glass-subtle flex h-[clamp(124px,16.5vh,168px)] flex-col justify-center rounded-2xl border border-[var(--border)] p-3.5 sm:p-4">
        <div className="flex items-center justify-between gap-1.5">
          {steps.map((label, i) => (
            <React.Fragment key={label}>
              <div className="flex flex-col items-center gap-1.5 text-center">
                <span
                  className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-full border font-mono text-[14px] transition-all duration-300 sm:h-9 sm:w-9',
                    active
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-white shadow-[0_0_16px_var(--ambient-glow)]'
                      : i === 0
                        ? 'border-[var(--accent)]/60 bg-[var(--accent-soft)] text-[var(--foreground)]'
                        : 'border-[var(--border)] text-[var(--foreground-secondary)]'
                  )}
                  style={{ transitionDelay: active ? `${i * 55}ms` : '0ms' }}
                >
                  {i === 1 ? <GitBranch className="h-4 w-4" aria-hidden="true" /> : i + 1}
                </span>
                <span className="font-body text-[14px] text-[var(--foreground-secondary)]">
                  {label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div
                  className={cn(
                    'h-[2px] flex-1 -mt-5 rounded-full transition-colors duration-300',
                    active ? 'bg-[var(--accent)]' : 'bg-[var(--border)]'
                  )}
                />
              )}
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  }

  // 03 — Business Assistants: layered glass documents fanning apart on hover
  if (index === 2) {
    return (
      <div className="glass-subtle relative flex h-[clamp(124px,16.5vh,168px)] items-center justify-center overflow-hidden rounded-2xl border border-[var(--border)] p-3.5 sm:p-4">
        <div
          className={cn(
            'glass-subtle absolute w-[78%] rounded-xl p-3 transition-all duration-300',
            active ? '-translate-x-4 -translate-y-3.5 -rotate-3 opacity-85' : '-translate-x-2 -translate-y-2 opacity-60'
          )}
        >
          <span className="font-body text-[14px] text-[var(--foreground-muted)]">
            Quarterly Policy Memo
          </span>
        </div>
        <div
          className={cn(
            'glass-frosted relative z-10 w-[84%] rounded-xl p-3.5 transition-all duration-300',
            active ? 'translate-x-2.5 translate-y-1.5 border-[var(--accent)]' : 'translate-y-1'
          )}
        >
          <div className="flex items-center gap-2 font-body text-[14px] font-medium text-[var(--foreground)]">
            <FileText className="h-4 w-4 shrink-0 text-[var(--accent)]" aria-hidden="true" />
            <span>Highlighted brief &amp; provenance</span>
          </div>
          <p className="mt-1 line-clamp-1 font-body text-[14px] text-[var(--foreground-secondary)]">
            Key metrics traced to source docs.
          </p>
        </div>
      </div>
    );
  }

  // 04 — Research Tools: layered paper cards revealing extracted passages
  if (index === 3) {
    return (
      <div className="glass-subtle flex min-h-[clamp(124px,16.5vh,168px)] flex-col justify-between gap-2 rounded-2xl border border-[var(--border)] p-3.5 sm:p-4">
        <div className="flex items-center justify-between font-body text-[14px] text-[var(--foreground-secondary)]">
          <span>Indexed sources</span>
          <span className="font-mono text-[14px] text-[var(--accent)]">3 passages</span>
        </div>
        <div
          className={cn(
            'rounded-xl border p-2.5 sm:p-3 transition-all duration-300',
            active
              ? 'border-[var(--accent)] bg-[var(--accent-soft)] translate-y-0'
              : 'border-[var(--border)] bg-[var(--glass-subtle)] translate-y-0.5'
          )}
        >
          <p className="line-clamp-2 font-body text-[14px] leading-[1.35] text-[var(--foreground)]">
            &ldquo;Dense passage alignment across primary papers.&rdquo;
          </p>
          <span className="mt-1 block font-mono text-[14px] text-[var(--accent-ice)]">
            Ref [2] · Verified
          </span>
        </div>
      </div>
    );
  }

  // 05 — Developer Applications: compact interactive code snippet view
  if (index === 4) {
    return (
      <div className="glass-subtle flex h-[clamp(124px,16.5vh,168px)] flex-col justify-between rounded-2xl border border-[var(--border)] p-3.5 font-mono text-[14px] sm:p-4">
        <div className="flex items-center justify-between text-[var(--foreground-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <Code2 className="h-4 w-4 text-[var(--accent)]" aria-hidden="true" />
            <span>searchQuery</span>
          </span>
          <span className={active ? 'text-[var(--success)]' : 'text-[var(--accent-amber)]'}>
            {active ? 'Slices ready' : 'Planned API'}
          </span>
        </div>
        <pre className="overflow-hidden text-[14px] leading-[1.4] text-[var(--foreground-secondary)]">
          <code>{`query: "vector retrieval"\nmode: "hybrid"`}</code>
        </pre>
        <div
          className={cn(
            'rounded-lg border px-3 py-1 text-[14px] transition-colors duration-300',
            active
              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--foreground)]'
              : 'border-[var(--border)] text-[var(--foreground-muted)]'
          )}
        >
          → Ranked JSON + URLs
        </div>
      </div>
    );
  }

  // 06 — Personal Knowledge Workflows: interconnected topic nodes drawing closer on hover
  const topics = ['Embeddings', 'Notes', 'Sources'];
  return (
    <div className="relative flex h-[clamp(124px,16.5vh,168px)] flex-col items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--background)]/45 p-3.5 sm:p-4">
      <div className="flex flex-wrap items-center justify-center gap-2">
        {topics.map((topic, i) => (
          <span
            key={topic}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-body text-[14px] transition-all duration-300',
              active
                ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--foreground)]'
                : 'border-[var(--border)] bg-[var(--glass-subtle)] text-[var(--foreground-secondary)]'
            )}
            style={{
              transform: active
                ? `translateX(${i === 0 ? 5 : i === 2 ? -5 : 0}px) translateY(${i === 1 ? -3 : 2}px)`
                : `translateX(${i === 0 ? -3 : i === 2 ? 3 : 0}px)`,
            }}
          >
            {i === 1 ? (
              <Network className="h-3.5 w-3.5 text-[var(--accent)]" aria-hidden="true" />
            ) : (
              <Sparkles className="h-3.5 w-3.5 text-[var(--accent-amber)]" aria-hidden="true" />
            )}
            <span>{topic}</span>
          </span>
        ))}
      </div>
      <p className="mt-3 text-center font-body text-[14px] text-[var(--foreground-muted)]">
        Related notes converge cleanly
      </p>
    </div>
  );
}

export function UseCasesSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const compositionRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const scrollBoundsRef = useRef<{ start: number; end: number } | null>(null);
  const reducedMotion = useReducedMotion();
  const { canPinHeight } = useViewportCapabilities();
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const [isPinnedActive, setIsPinnedActive] = useState(false);
  const [mobileActiveIdx, setMobileActiveIdx] = useState(0);
  const { heading, subhead, items } = USE_CASES_CONTENT;

  useEffect(() => {
    const section = sectionRef.current;
    const composition = compositionRef.current;
    const viewport = viewportRef.current;
    const track = trackRef.current;

    if (!section || !composition || !viewport || !track || reducedMotion || !canPinHeight) {
      setIsPinnedActive(false);
      if (track) track.style.transform = '';
      return;
    }

    let ctx: { revert: () => void } | null = null;
    let mounted = true;

    const setup = async () => {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      if (!mounted) return;
      await new Promise<void>((resolve) => window.requestAnimationFrame(() => resolve()));
      if (!mounted) return;

      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      if (!mounted) return;
      gsap.registerPlugin(ScrollTrigger);

      const getDistance = () => Math.max(0, track.scrollWidth - viewport.clientWidth + 16);
      const fitsViewport = () => {
        const dist = getDistance();
        const availH = window.innerHeight;
        return dist > 24 && composition.scrollHeight <= availH;
      };

      if (!fitsViewport()) {
        setIsPinnedActive(false);
        return;
      }

      setIsPinnedActive(true);

      ctx = gsap.context(() => {
        const tween = gsap.to(track, {
          x: () => -getDistance(),
          ease: 'none',
          scrollTrigger: {
            id: 'where-it-fits-carousel',
            trigger: section,
            start: 'top top',
            end: () => `+=${getDistance()}`,
            pin: true,
            pinSpacing: true,
            scrub: 0.55,
            invalidateOnRefresh: true,
            anticipatePin: 1,
            refreshPriority: 10,
            onRefresh: (self) => {
              scrollBoundsRef.current = { start: self.start, end: self.end };
            },
            onUpdate: (self) => {
              if (progressBarRef.current) {
                progressBarRef.current.style.transform = `scaleX(${Math.max(0.06, self.progress).toFixed(4)})`;
              }
            },
          },
        });

        const st = tween.scrollTrigger;
        if (st) {
          scrollBoundsRef.current = { start: st.start, end: st.end };
        }

        window.requestAnimationFrame(() => {
          ScrollTrigger.sort();
          ScrollTrigger.refresh();
        });
      }, section);
    };

    setup();

    return () => {
      mounted = false;
      scrollBoundsRef.current = null;
      ctx?.revert();
    };
  }, [canPinHeight, reducedMotion]);

  const handleControl = (dir: 'prev' | 'next') => {
    const bounds = scrollBoundsRef.current;
    const viewport = viewportRef.current;

    if (isPinnedActive && bounds && typeof window !== 'undefined') {
      const span = Math.max(1, bounds.end - bounds.start);
      const step = Math.min(span * 0.34, 460);
      const nextY = Math.min(
        bounds.end,
        Math.max(bounds.start, window.scrollY + (dir === 'next' ? step : -step))
      );
      window.scrollTo({ top: nextY, behavior: reducedMotion ? 'auto' : 'smooth' });
      return;
    }

    if (viewport) {
      viewport.scrollBy({
        left: dir === 'next' ? 360 : -360,
        behavior: reducedMotion ? 'auto' : 'smooth',
      });
    }
  };

  return (
    <section
      id="where-it-fits"
      ref={sectionRef}
      aria-label="Where it fits"
      className={cn(
        'relative scroll-mt-24 overflow-x-clip border-t border-[var(--border)] bg-[var(--background)]',
        isPinnedActive && 'flex flex-col justify-center lg:min-h-[100svh]'
      )}
    >
      <div
        ref={compositionRef}
        className="mx-auto flex w-full max-w-[1480px] flex-col justify-center px-[var(--page-gutter)] pt-[clamp(78px,10vh,112px)] pb-[clamp(28px,5vh,64px)]"
      >
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-3xl">
            <h2 className="font-display text-[length:var(--fs-heading)] font-normal leading-[1.06] tracking-[-0.03em] text-[var(--foreground)]">
              {heading}
            </h2>
            <p className="mt-[clamp(10px,1.8vh,18px)] max-w-[62ch] font-body text-[length:var(--fs-body)] leading-[1.55] text-[var(--foreground-secondary)]">
              {subhead}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() => handleControl('prev')}
              aria-label="Previous use case card"
              className="glass-frosted flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[var(--foreground)] transition-colors hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => handleControl('next')}
              aria-label="Next use case card"
              className="glass-frosted flex h-11 w-11 cursor-pointer items-center justify-center rounded-full text-[var(--foreground)] transition-colors hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Horizontal Carousel Viewport: Pin-driven on desktop when height fits; horizontal swipe fallback when short/zoomed/mobile */}
        <div
          ref={viewportRef}
          onScroll={(e) => {
            if (isPinnedActive) return;
            const vp = e.currentTarget;
            const cardWidth = vp.firstElementChild?.firstElementChild?.clientWidth ?? 320;
            const idx = Math.round(vp.scrollLeft / Math.max(1, cardWidth + 20));
            setMobileActiveIdx(Math.min(items.length - 1, Math.max(0, idx)));
          }}
          className={cn(
            'mt-[clamp(20px,3.6vh,44px)] pb-3 touch-pan-x',
            isPinnedActive
              ? 'lg:overflow-visible lg:pb-0'
              : 'overflow-x-auto snap-x snap-mandatory hide-scrollbar'
          )}
        >
          <div ref={trackRef} data-carousel-track="true" className="flex w-max gap-5 sm:gap-7">
            {items.map((item, idx) => {
              const isHovered = hoveredCard === idx;
              return (
                <article
                  key={item.number}
                  onMouseEnter={() => setHoveredCard(idx)}
                  onMouseLeave={() => setHoveredCard(null)}
                  onClick={() => setHoveredCard((prev) => (prev === idx ? null : idx))}
                  className={cn(
                    'glass-frosted group flex w-[84vw] shrink-0 snap-start flex-col justify-between rounded-[28px] p-[var(--card-padding)] transition-all duration-300 sm:w-[390px] lg:min-h-[clamp(285px,39vh,415px)] lg:w-[clamp(320px,30vw,460px)] lg:rounded-[32px]',
                    isHovered &&
                      '-translate-y-1.5 border-[var(--accent)] shadow-[0_24px_60px_-20px_var(--ambient-glow)]'
                  )}
                >
                  <div>
                    <div className="mb-[clamp(12px,1.8vh,20px)] flex items-center justify-between gap-2">
                      <span className="font-mono text-[15px] text-[var(--foreground-muted)]">
                        {item.number}
                      </span>
                      <span className="font-body text-[length:var(--fs-small)] text-[var(--foreground-secondary)]">
                        {item.tag}
                      </span>
                    </div>

                    <CardVisual index={idx} active={isHovered} />
                  </div>

                  <div className="mt-[clamp(16px,2.2vh,26px)]">
                    <h3 className="font-display text-[length:var(--fs-card-title)] font-medium leading-[1.15] tracking-[-0.025em] text-[var(--foreground)]">
                      {item.title}
                    </h3>
                    <p className="mt-2 font-body text-[length:var(--fs-body)] leading-[1.55] text-[var(--foreground-secondary)]">
                      {item.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {/* Continuous horizontal scroll progress track when pinned */}
        {isPinnedActive ? (
          <div
            aria-hidden="true"
            className="mt-[clamp(16px,2.5vh,28px)] hidden h-[2px] w-full overflow-hidden rounded-full bg-[var(--border)] lg:block"
          >
            <div
              ref={progressBarRef}
              className="h-full origin-left bg-[var(--accent)]"
              style={{ transform: 'scaleX(0.16)' }}
            />
          </div>
        ) : (
          <div
            className="mt-5 flex items-center justify-center gap-2 lg:hidden"
            role="tablist"
            aria-label="Use case slides"
          >
            {items.map((item, idx) => (
              <button
                key={item.number}
                type="button"
                role="tab"
                aria-selected={mobileActiveIdx === idx}
                aria-label={`View ${item.title}`}
                onClick={() => {
                  const vp = viewportRef.current;
                  const card = vp?.querySelectorAll('article')[idx];
                  if (vp && card) {
                    vp.scrollTo({
                      left: card.offsetLeft - vp.offsetLeft,
                      behavior: reducedMotion ? 'auto' : 'smooth',
                    });
                    setMobileActiveIdx(idx);
                  }
                }}
                className={cn(
                  'h-1.5 cursor-pointer rounded-full transition-all duration-300',
                  mobileActiveIdx === idx
                    ? 'w-6 bg-[var(--accent)]'
                    : 'w-1.5 bg-[var(--foreground-muted)]/35 hover:bg-[var(--accent)]/60'
                )}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
