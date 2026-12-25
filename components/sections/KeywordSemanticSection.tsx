'use client';

import React, { useEffect, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { KEYWORD_SEMANTIC_CONTENT } from '@/data/capabilities';
import type { QuestionId, SearchDemoQuestion } from '@/data/searchDemo';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useViewportCapabilities } from '@/hooks/useViewportCapabilities';
import { cn } from '@/lib/utils';

interface StackCopy {
  literalSnippet: Array<{ text: string; hit?: boolean }>;
  semanticSnippet: Array<{ text: string; hit?: boolean }>;
  unifiedSummary: string;
  unifiedSource: string;
}

const STACK_COPY_BY_QUERY: Record<QuestionId, StackCopy> = {
  'vector-db': {
    literalSnippet: [
      { text: '…' },
      { text: 'vector databases', hit: true },
      { text: ' persist dense numeric ' },
      { text: 'embeddings', hit: true },
      { text: ' alongside metadata to ' },
      { text: 'store', hit: true },
      { text: ' high-dimensional features…' },
    ],
    semanticSnippet: [
      { text: '…' },
      { text: 'HNSW graphs organize nearby meanings', hit: true },
      { text: ' into clusters so ' },
      { text: 'conceptually related items', hit: true },
      { text: ' surface without scanning every record…' },
    ],
    unifiedSummary:
      'Hybrid retrieval ranks passages containing exact storage terminology alongside architectural explanations of HNSW and IVF indexing.',
    unifiedSource: 'example.org/embeddings-storage · example.net/vector-indexes',
  },
  'agent-search': {
    literalSnippet: [
      { text: '…when an ' },
      { text: 'AI agent', hit: true },
      { text: ' calls a ' },
      { text: 'search', hit: true },
      { text: ' tool against the ' },
      { text: 'web', hit: true },
      { text: ', it submits a focused query string…' },
    ],
    semanticSnippet: [
      { text: '…stripping scripts and banners ' },
      { text: 'preserves model context budget', hit: true },
      { text: ' and carries ' },
      { text: 'verifiable source provenance', hit: true },
      { text: ' into every reasoning step…' },
    ],
    unifiedSummary:
      'Combines tool-calling invocation guides with structured passage extraction principles so agents receive clean, citable context.',
    unifiedSource: 'example.org/agent-tool-calling · example.net/retrieval-for-agents',
  },
  'sql-nosql': {
    literalSnippet: [
      { text: '…comparing ' },
      { text: 'SQL', hit: true },
      { text: ' tables against ' },
      { text: 'NoSQL', hit: true },
      { text: ' stores clarifies the ' },
      { text: 'difference', hit: true },
      { text: ' in query flexibility…' },
    ],
    semanticSnippet: [
      { text: '…choosing between ' },
      { text: 'strict transactional integrity', hit: true },
      { text: ' and ' },
      { text: 'horizontal schema agility', hit: true },
      { text: ' depends on evolving workload shapes…' },
    ],
    unifiedSummary:
      'Pairs concrete table-vs-document definitions with workload decision guidance to answer comparative questions clearly.',
    unifiedSource: 'example.org/relational-foundations · example.com/choosing-data-stores',
  },
  'semantic-search': {
    literalSnippet: [
      { text: '…' },
      { text: 'semantic search', hit: true },
      { text: ' pipelines blend lexical scoring to ' },
      { text: 'understand', hit: true },
      { text: ' user ' },
      { text: 'meaning', hit: true },
      { text: ' accurately…' },
    ],
    semanticSnippet: [
      { text: '…encoders map phrases into ' },
      { text: 'continuous geometric space', hit: true },
      { text: ' so ' },
      { text: 'similar ideas cluster closely', hit: true },
      { text: ' regardless of exact spelling…' },
    ],
    unifiedSummary:
      'Merges exact lexical anchors with embedding-space proximity to surface explanations that match both wording and intent.',
    unifiedSource: 'example.org/meaning-vectors · example.net/hybrid-ranking',
  },
};

/**
 * Authoritative normalized scroll stopping positions for autoplay inside #our-approach.
 * Each stop sits strictly inside a completed, motionless reading window AFTER all
 * corresponding reveal/rotation/translation/opacity tweens have finished.
 */
export const KEYWORD_SEMANTIC_STOPS = {
  intro: 0.365,    // Typography intro complete (0.35), lift starts at 0.38 -> hold 1.2s
  keyword: 0.615,  // Keyword plate settled (0.60), Semantic starts at 0.635 -> hold 1.4s
  semantic: 0.785, // Semantic plate settled (0.77), unification starts at 0.805 -> hold 1.4s
  unified: 0.965,  // Unified plate & fade-out settled (0.945) -> hold 1.6s
} as const;

interface KeywordSemanticSectionProps {
  question?: SearchDemoQuestion;
}

/**
 * Restored original "Two ways of searching, unified." typography reveal +
 * Codrops-inspired overlapping 3D Glass Stack (`>= 1024px && >= 660px`).
 *
 * Normalized section progress:
 *   0.00–0.15  Phase 1: Oversized UNIFIED backdrop + centered "Two ways of searching," (no cards)
 *   0.15–0.28  Phase 2: Blue-to-violet gradient "unified." masked left-to-right reveal on line 2
 *   0.28–0.38  Description fades up gently with brief reading hold
 *   0.38–0.48  Heading composition lifts calmly; UNIFIED fades gently; stack enters
 *   0.48–0.65  Keyword Search glass plate sweeps in from lower-left (-4° tilt -> straightens)
 *   0.65–0.82  Keyword recedes in 3D depth; Semantic overlaps asymmetrically from lower-right (+4°)
 *   0.82–0.95  Both straighten & blend into Unified Result foreground plate
 *   0.95–1.00  Smooth natural release into ProblemSection
 */
export function KeywordSemanticSection({ question }: KeywordSemanticSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const reducedMotion = useReducedMotion();
  const { isDesktop, canPinHeight } = useViewportCapabilities();
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === 'light';

  const useDesktopStack = isDesktop && canPinHeight && !reducedMotion;

  const { subhead, left, right, center } = KEYWORD_SEMANTIC_CONTENT;
  const activeQueryId: QuestionId = question?.id ?? 'vector-db';
  const activeQueryText =
    question?.question ?? 'How do vector databases store embeddings?';
  const copy = useMemo(() => STACK_COPY_BY_QUERY[activeQueryId], [activeQueryId]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !useDesktopStack) return;

    let ctx: { revert: () => void } | null = null;
    let mounted = true;

    const setup = async () => {
      const [{ default: gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      if (!mounted) return;
      gsap.registerPlugin(ScrollTrigger);

      ctx = gsap.context(() => {
        // ── PHASE 1 INITIAL STATE: ONLY oversized UNIFIED backdrop + "Two ways of searching," ──
        gsap.set('.ks3d-head', { y: 0, scale: 1, opacity: 1 });
        gsap.set('.ks3d-unified-word', { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.98 });
        gsap.set('.ks3d-sub', { opacity: 0, y: 16 });
        gsap.set('.ks3d-ambient-blue', { opacity: 0.32, scale: 0.92, x: '-6%' });
        gsap.set('.ks3d-ambient-violet', { opacity: 0.24, scale: 0.9, x: '6%' });
        gsap.set('.ks3d-bg-word', { opacity: 0.045, y: 10, scale: 1.02 });

        // Zero glass cards visible during Phases 1 & 2!
        gsap.set('.ks3d-panel-kw', {
          xPercent: -24,
          yPercent: 68,
          z: 0,
          rotationZ: -4.2,
          rotationX: 5.5,
          rotationY: 3.5,
          scale: 0.95,
          opacity: 0,
          clipPath: 'inset(0% 0% 0% 0%)',
        });
        gsap.set('.ks3d-kw-backsheet', {
          xPercent: -2.5,
          yPercent: 4,
          rotationZ: -2,
          opacity: 0,
        });
        gsap.set('.ks3d-panel-sem', {
          xPercent: 24,
          yPercent: 74,
          z: 40,
          rotationZ: 4.2,
          rotationX: 5.5,
          rotationY: -3.5,
          scale: 0.96,
          opacity: 0,
          clipPath: 'inset(0% 0% 0% 0%)',
        });
        gsap.set('.ks3d-panel-unified', {
          yPercent: 8,
          z: 86,
          scale: 0.97,
          opacity: 0,
          clipPath: 'inset(0% 100% 0% 0%)',
        });
        gsap.set('.ks3d-unified-copy', { opacity: 0, y: 12 });

        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: {
            id: 'keyword-semantic-3d-stack',
            trigger: el,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.45,
            invalidateOnRefresh: true,
          },
        });

        // ── 0.00–0.15: PHASE 1 — Oversized UNIFIED parallax + ambient glow ──
        tl.to('.ks3d-ambient-blue', { opacity: 0.56, scale: 1.04, duration: 0.15 }, 0)
          .to('.ks3d-ambient-violet', { opacity: 0.46, scale: 1.04, duration: 0.15 }, 0)
          .to('.ks3d-bg-word', { opacity: 0.075, y: -10, duration: 0.15 }, 0)

          // ── 0.15–0.28: PHASE 2 — Masked left-to-right gradient reveal of "unified." ──
          .to(
            '.ks3d-head',
            { y: -14, duration: 0.13, ease: 'power2.out' },
            0.15
          )
          .to(
            '.ks3d-unified-word',
            { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.13, ease: 'power2.out' },
            0.15
          )
          .to('.ks3d-bg-word', { opacity: 0.09, y: -22, duration: 0.13 }, 0.15)

          // ── 0.28–0.38: Supporting description fades up + brief reading hold ──
          .to(
            '.ks3d-sub',
            { opacity: 1, y: 0, duration: 0.07, ease: 'power2.out' },
            0.28
          )

          // ── 0.38–0.48: Heading lifts cleanly; oversized UNIFIED fades gently ──
          .to(
            '.ks3d-head',
            {
              y: () => -Math.min(window.innerHeight * 0.26, 195),
              scale: 0.74,
              duration: 0.1,
              ease: 'power2.inOut',
            },
            0.38
          )
          .to('.ks3d-sub', { opacity: 0, y: -10, duration: 0.06, ease: 'power2.in' }, 0.38)
          .to('.ks3d-bg-word', { opacity: 0.025, y: -36, duration: 0.12 }, 0.38)

          // ── 0.44–0.65: Keyword Search glass plate sweeps in from lower-left ──
          .to(
            '.ks3d-panel-kw',
            {
              xPercent: -9,
              yPercent: 4,
              z: 24,
              rotationZ: -1.4,
              rotationX: 1,
              rotationY: 2,
              scale: 1,
              opacity: 1,
              duration: 0.15,
              ease: 'power2.out',
            },
            0.44
          )
          .to(
            '.ks3d-kw-backsheet',
            { opacity: 0.62, xPercent: -3.2, yPercent: 5, duration: 0.14, ease: 'power2.out' },
            0.46
          )
          .to('.ks3d-ambient-blue', { opacity: 0.74, x: '-14%', duration: 0.16 }, 0.44)

          // ── 0.635–0.77: Keyword recedes in 3D depth; Semantic overlaps from lower-right ──
          // (Settled reading window across 0.77–0.805; autoplay stops cleanly at 0.785)
          .to(
            '.ks3d-panel-kw',
            {
              xPercent: -18,
              yPercent: -3,
              z: -80,
              rotationZ: -2.6,
              rotationX: -3,
              rotationY: 4.5,
              scale: 0.93,
              opacity: 0.74,
              duration: 0.13,
              ease: 'power2.inOut',
            },
            0.635
          )
          .to('.ks3d-kw-backsheet', { opacity: 0.2, duration: 0.11 }, 0.635)
          .to(
            '.ks3d-panel-sem',
            {
              xPercent: 11,
              yPercent: 6,
              z: 38,
              rotationZ: 1.4,
              rotationX: 1,
              rotationY: -2,
              scale: 1,
              opacity: 1,
              duration: 0.13,
              ease: 'power2.out',
            },
            0.64
          )
          .to('.ks3d-ambient-blue', { opacity: 0.4, duration: 0.12 }, 0.64)
          .to('.ks3d-ambient-violet', { opacity: 0.78, x: '12%', duration: 0.13 }, 0.64)

          // ── 0.805–0.945: Both straighten & blend into Unified Result via 1:1 complementary clip masks ──
          // (Settled reading window across 0.945–1.00; autoplay stops cleanly at 0.965)
          .to(
            '.ks3d-panel-kw',
            {
              xPercent: 0,
              yPercent: 2,
              z: -24,
              rotationZ: 0,
              rotationX: 0,
              rotationY: 0,
              scale: 1,
              opacity: 0.52,
              duration: 0.045,
              ease: 'power2.inOut',
            },
            0.805
          )
          .to(
            '.ks3d-panel-sem',
            {
              xPercent: 0,
              yPercent: 2,
              z: -12,
              rotationZ: 0,
              rotationX: 0,
              rotationY: 0,
              scale: 1,
              opacity: 0.62,
              duration: 0.045,
              ease: 'power2.inOut',
            },
            0.805
          )
          .to('.ks3d-kw-backsheet', { opacity: 0, duration: 0.045 }, 0.805)
          .to('.ks3d-ambient-blue', { opacity: 0.48, x: '-2%', scale: 1.04, duration: 0.085 }, 0.815)
          .to('.ks3d-ambient-violet', { opacity: 0.48, x: '2%', scale: 1.04, duration: 0.085 }, 0.815)
          // Synchronized 1:1 complementary clip-path sweep: ZERO double-text overlap on every frame!
          .to(
            '.ks3d-panel-kw',
            {
              clipPath: 'inset(0% 0% 0% 100%)',
              duration: 0.085,
              ease: 'power2.inOut',
            },
            0.835
          )
          .to(
            '.ks3d-panel-sem',
            {
              clipPath: 'inset(0% 0% 0% 100%)',
              duration: 0.085,
              ease: 'power2.inOut',
            },
            0.835
          )
          .to(
            '.ks3d-panel-unified',
            {
              yPercent: 2,
              z: 44,
              scale: 1,
              opacity: 1,
              clipPath: 'inset(0% 0% 0% 0%)',
              duration: 0.085,
              ease: 'power2.inOut',
            },
            0.835
          )
          .to('.ks3d-unified-copy', { opacity: 1, y: 0, duration: 0.055, ease: 'power2.out' }, 0.865)

          // ── 0.92–0.95: Calm final settle before autoplay hold at 0.965 ──
          .to('.ks3d-panel-kw', { opacity: 0, duration: 0.025 }, 0.92)
          .to('.ks3d-panel-sem', { opacity: 0, duration: 0.025 }, 0.92)
          .to('.ks3d-ambient-blue', { opacity: 0.24, duration: 0.03 }, 0.92)
          .to('.ks3d-ambient-violet', { opacity: 0.2, duration: 0.03 }, 0.92);

        ScrollTrigger.refresh();
      }, el);
    };

    setup();

    return () => {
      mounted = false;
      ctx?.revert();
    };
  }, [useDesktopStack]);

  const panelBaseStyle: React.CSSProperties = isLight
    ? {
        background:
          'linear-gradient(150deg, rgba(255, 255, 255, 0.94) 0%, rgba(235, 242, 255, 0.84) 100%)',
        boxShadow:
          'inset 0 1.5px 0 rgba(255, 255, 255, 0.98), 0 32px 80px -28px rgba(30, 58, 138, 0.28)',
      }
    : {
        background:
          'linear-gradient(150deg, rgba(16, 24, 42, 0.88) 0%, rgba(9, 14, 26, 0.92) 100%)',
        boxShadow:
          'inset 0 1px 0 rgba(219, 234, 254, 0.22), 0 38px 90px -26px rgba(0, 0, 0, 0.72)',
      };

  // Dedicated normal-flow Mobile / Tablet stack with proportional UNIFIED typography reveal
  if (!useDesktopStack) {
    const mobileInitial = reducedMotion
      ? false
      : { opacity: 0, y: 35, scale: 0.96, rotateX: 5 };
    const mobileInView = { opacity: 1, y: 0, scale: 1, rotateX: 0 };

    return (
      <section
        id="our-approach"
        ref={sectionRef}
        aria-label="Two ways of searching, unified"
        className="relative z-10 scroll-mt-24 overflow-x-clip border-t border-[var(--border)] bg-[var(--background)] px-[var(--page-gutter)] py-[clamp(48px,7vw,72px)]"
      >
        <div className="relative mx-auto max-w-3xl">
          {/* Proportional subtle background UNIFIED watermark */}
          <div
            aria-hidden="true"
            className="pointer-events-none select-none overflow-hidden text-center font-display text-[clamp(4rem,18vw,9rem)] font-medium leading-none tracking-[-0.06em] text-[var(--foreground)] opacity-[0.045] -mb-[0.62em]"
          >
            UNIFIED
          </div>

          <motion.div
            className="relative z-10 text-center"
            initial={reducedMotion ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, amount: 'some' }}
          >
            <h2 className="font-display text-[clamp(2rem,6vw,3.1rem)] font-normal leading-[1.06] tracking-[-0.03em] text-[var(--foreground)]">
              <span className="block">Two ways of searching,</span>
              <motion.span
                variants={{
                  hidden: { clipPath: 'inset(0% 100% 0% 0%)', opacity: 0.95 },
                  visible: {
                    clipPath: 'inset(0% 0% 0% 0%)',
                    opacity: 1,
                    transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
                  },
                }}
                className="mt-1 inline-block bg-clip-text text-transparent"
                style={{
                  backgroundImage: isLight
                    ? 'linear-gradient(95deg, #1d4ed8 0%, #6d28d9 100%)'
                    : 'linear-gradient(95deg, #93c5fd 0%, #60a5fa 45%, #a78bfa 100%)',
                }}
              >
                unified.
              </motion.span>
            </h2>
            <motion.p
              variants={{
                hidden: { opacity: 0, y: 12 },
                visible: {
                  opacity: 1,
                  y: 0,
                  transition: { duration: 0.75, delay: 0.16, ease: [0.22, 1, 0.36, 1] },
                },
              }}
              className="mx-auto mt-4 max-w-[52ch] font-body text-[15.5px] leading-[1.6] text-[var(--foreground-secondary)] sm:text-[16.5px]"
            >
              {subhead}
            </motion.p>
          </motion.div>

          <div
            className="mt-8 flex flex-col gap-4 sm:mt-10 sm:gap-5"
            style={{ perspective: '900px' }}
          >
            <motion.article
              initial={mobileInitial}
              whileInView={mobileInView}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
              style={panelBaseStyle}
              className={cn(
                'rounded-[24px] border p-5 backdrop-blur-lg sm:rounded-[28px] sm:p-7',
                isLight ? 'border-[#1d4ed8]/30' : 'border-[#3b82f6]/35'
              )}
            >
              <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[var(--accent)]">
                01 · {left.title}
              </span>
              <p className="mt-2.5 font-display text-[clamp(1.2rem,3.6vw,1.55rem)] font-normal leading-[1.35] tracking-[-0.02em] text-[var(--foreground)]">
                {copy.literalSnippet.map((seg, i) =>
                  seg.hit ? (
                    <span
                      key={i}
                      className="rounded px-1 text-[var(--accent)]"
                      style={{
                        backgroundColor: isLight
                          ? 'rgba(29, 78, 216, 0.14)'
                          : 'rgba(59, 130, 246, 0.22)',
                      }}
                    >
                      {seg.text}
                    </span>
                  ) : (
                    <React.Fragment key={i}>{seg.text}</React.Fragment>
                  )
                )}
              </p>
              <p className="mt-2.5 font-body text-[14px] text-[var(--foreground-secondary)]">
                {left.description}
              </p>
            </motion.article>

            <motion.article
              initial={mobileInitial}
              whileInView={mobileInView}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.88, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
              style={panelBaseStyle}
              className={cn(
                'rounded-[24px] border p-5 backdrop-blur-lg sm:rounded-[28px] sm:p-7',
                isLight ? 'border-[#6d28d9]/30' : 'border-[#a78bfa]/35'
              )}
            >
              <span className="font-mono text-[11.5px] uppercase tracking-[0.08em] text-[#6d28d9] dark:text-[#c4b5fd]">
                02 · {right.title}
              </span>
              <p className="mt-2.5 font-display text-[clamp(1.2rem,3.6vw,1.55rem)] font-normal leading-[1.35] tracking-[-0.02em] text-[var(--foreground)]">
                {copy.semanticSnippet.map((seg, i) =>
                  seg.hit ? (
                    <span
                      key={i}
                      className="rounded px-1 text-[#5b21b6] dark:text-[#ddd6fe]"
                      style={{
                        backgroundColor: isLight
                          ? 'rgba(109, 40, 217, 0.12)'
                          : 'rgba(139, 92, 246, 0.24)',
                      }}
                    >
                      {seg.text}
                    </span>
                  ) : (
                    <React.Fragment key={i}>{seg.text}</React.Fragment>
                  )
                )}
              </p>
              <p className="mt-2.5 font-body text-[14px] text-[var(--foreground-secondary)]">
                {right.description}
              </p>
            </motion.article>

            <motion.article
              initial={mobileInitial}
              whileInView={mobileInView}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.92, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              style={panelBaseStyle}
              className="rounded-[24px] border border-[var(--glass-border)] p-5 backdrop-blur-lg sm:rounded-[28px] sm:p-7"
            >
              <span className="font-display text-[19px] font-medium tracking-[-0.02em] text-[var(--foreground)]">
                {center.title} · Unified result
              </span>
              <p className="mt-2 font-body text-[15px] leading-[1.6] text-[var(--foreground-secondary)]">
                {copy.unifiedSummary}
              </p>
              <p className="mt-3.5 border-t border-[var(--border)] pt-3 font-mono text-[11.5px] text-[var(--foreground-muted)]">
                {activeQueryText} · {copy.unifiedSource}
              </p>
            </motion.article>
          </div>
        </div>
      </section>
    );
  }

  // DESKTOP: RESTORED ORIGINAL UNIFIED TYPOGRAPHY REVEAL + CODROPS 3D GLASS STACK
  return (
    <section
      id="our-approach"
      ref={sectionRef}
      aria-label="Two ways of searching, unified"
      className="relative z-10 isolate h-[265svh] scroll-mt-24 border-t border-[var(--border)] bg-[var(--background)]"
    >
      <div className="sticky top-0 flex h-[100dvh] w-full flex-col items-center justify-center overflow-hidden px-[var(--page-gutter)] pt-16 pb-8">
        {/* Soft diffused blue & violet atmospheric illumination */}
        <div
          aria-hidden="true"
          className="ks3d-ambient-blue pointer-events-none absolute left-[18%] top-[30%] h-[460px] w-[560px] -translate-y-1/2 rounded-full blur-[110px] will-change-transform"
          style={{
            background: isLight
              ? 'radial-gradient(circle, rgba(29, 78, 216, 0.34) 0%, transparent 72%)'
              : 'radial-gradient(circle, rgba(59, 130, 246, 0.36) 0%, transparent 72%)',
          }}
        />
        <div
          aria-hidden="true"
          className="ks3d-ambient-violet pointer-events-none absolute right-[16%] top-[56%] h-[440px] w-[560px] -translate-y-1/2 rounded-full blur-[115px] will-change-transform"
          style={{
            background: isLight
              ? 'radial-gradient(circle, rgba(109, 40, 217, 0.28) 0%, transparent 72%)'
              : 'radial-gradient(circle, rgba(139, 92, 246, 0.34) 0%, transparent 72%)',
          }}
        />

        {/* Restored Oversized Uppercase UNIFIED Background Typography (~60–65% viewport width) */}
        <div
          aria-hidden="true"
          className="ks3d-bg-word pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 select-none text-center font-display text-[clamp(7.5rem,17vw,19rem)] font-medium leading-none tracking-[-0.06em] text-[var(--foreground)] will-change-transform"
        >
          UNIFIED
        </div>

        {/* Phase 1 & 2: Two-line centered typography reveal ("Two ways of searching," -> "unified." -> description) */}
        <div className="ks3d-head relative z-30 flex flex-col items-center text-center will-change-transform">
          <h2 className="font-display text-[clamp(2.4rem,min(4.8vw,6.8vh),5.1rem)] font-normal leading-[1.04] tracking-[-0.035em] text-[var(--foreground)]">
            <span className="block">Two ways of searching,</span>
            <span
              className="ks3d-unified-word mt-1 inline-block bg-clip-text text-transparent"
              style={{
                backgroundImage: isLight
                  ? 'linear-gradient(95deg, #1d4ed8 0%, #4338ca 52%, #6d28d9 100%)'
                  : 'linear-gradient(95deg, #93c5fd 0%, #60a5fa 45%, #a78bfa 100%)',
              }}
            >
              unified.
            </span>
          </h2>
          <p className="ks3d-sub mt-5 max-w-[54ch] font-body text-[clamp(1rem,1.2vw,1.15rem)] leading-[1.6] text-[var(--foreground-secondary)]">
            {subhead}
          </p>
        </div>

        {/* Phase 3: Overlapping 3D Perspective Glass Stack Stage */}
        <div
          className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-[var(--page-gutter)] pt-20"
          style={{ perspective: '1250px' }}
        >
          <div
            className="relative h-[clamp(300px,46vh,430px)] w-full max-w-[820px]"
            style={{ transformStyle: 'preserve-3d' }}
          >
            <div
              aria-hidden="true"
              className="ks3d-kw-backsheet absolute inset-0 rounded-[32px] border border-[var(--accent)]/15 will-change-transform"
              style={{
                background: isLight
                  ? 'linear-gradient(155deg, rgba(224, 234, 255, 0.7), rgba(240, 245, 255, 0.4))'
                  : 'linear-gradient(155deg, rgba(15, 23, 42, 0.55), rgba(8, 13, 22, 0.35))',
              }}
            />

            {/* 01 — Keyword Search Glass Plate */}
            <article
              style={{
                ...panelBaseStyle,
                borderColor: isLight
                  ? 'rgba(29, 78, 216, 0.38)'
                  : 'rgba(96, 165, 250, 0.42)',
              }}
              className="ks3d-panel-kw pointer-events-auto absolute inset-0 flex flex-col justify-between rounded-[32px] border p-8 backdrop-blur-2xl will-change-transform lg:p-11"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-0 h-px"
                style={{
                  background: isLight
                    ? 'linear-gradient(90deg, transparent, rgba(29, 78, 216, 0.65), transparent)'
                    : 'linear-gradient(90deg, transparent, rgba(147, 197, 253, 0.75), transparent)',
                }}
              />

              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-[12.5px] uppercase tracking-[0.12em] text-[var(--accent)]">
                  {left.title}
                </span>
                <span className="truncate font-mono text-[12px] text-[var(--foreground-muted)] max-w-[340px]">
                  “{activeQueryText}”
                </span>
              </div>

              <p className="font-display text-[clamp(1.45rem,2.4vw,2.1rem)] font-normal leading-[1.3] tracking-[-0.025em] text-[var(--foreground)]">
                {copy.literalSnippet.map((seg, i) =>
                  seg.hit ? (
                    <span
                      key={i}
                      className="rounded-lg px-1.5 py-0.5 text-[var(--accent)]"
                      style={{
                        backgroundColor: isLight
                          ? 'rgba(29, 78, 216, 0.14)'
                          : 'rgba(59, 130, 246, 0.24)',
                      }}
                    >
                      {seg.text}
                    </span>
                  ) : (
                    <React.Fragment key={i}>{seg.text}</React.Fragment>
                  )
                )}
              </p>

              <p className="font-body text-[15px] text-[var(--foreground-secondary)]">
                {left.description}
              </p>
            </article>

            {/* 02 — Semantic Search Glass Plate */}
            <article
              style={{
                ...panelBaseStyle,
                borderColor: isLight
                  ? 'rgba(109, 40, 217, 0.36)'
                  : 'rgba(167, 139, 250, 0.42)',
              }}
              className="ks3d-panel-sem pointer-events-auto absolute inset-0 flex flex-col justify-between rounded-[32px] border p-8 backdrop-blur-2xl will-change-transform lg:p-11"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-0 h-px"
                style={{
                  background: isLight
                    ? 'linear-gradient(90deg, transparent, rgba(109, 40, 217, 0.62), transparent)'
                    : 'linear-gradient(90deg, transparent, rgba(196, 181, 253, 0.78), transparent)',
                }}
              />

              <div className="flex items-center justify-between gap-4">
                <span className="font-mono text-[12.5px] uppercase tracking-[0.12em] text-[#6d28d9] dark:text-[#c4b5fd]">
                  {right.title}
                </span>
                <span className="font-mono text-[12px] text-[var(--foreground-muted)]">
                  Meaning &amp; intent
                </span>
              </div>

              <p className="font-display text-[clamp(1.45rem,2.4vw,2.1rem)] font-normal leading-[1.3] tracking-[-0.025em] text-[var(--foreground)]">
                {copy.semanticSnippet.map((seg, i) =>
                  seg.hit ? (
                    <span
                      key={i}
                      className="rounded-lg px-1.5 py-0.5 text-[#5b21b6] dark:text-[#ddd6fe]"
                      style={{
                        backgroundColor: isLight
                          ? 'rgba(109, 40, 217, 0.13)'
                          : 'rgba(139, 92, 246, 0.26)',
                      }}
                    >
                      {seg.text}
                    </span>
                  ) : (
                    <React.Fragment key={i}>{seg.text}</React.Fragment>
                  )
                )}
              </p>

              <p className="font-body text-[15px] text-[var(--foreground-secondary)]">
                {right.description}
              </p>
            </article>

            {/* 03 — Unified Wide Glass Surface */}
            <article
              style={{
                ...(isLight
                  ? {
                      background:
                        'linear-gradient(145deg, rgba(255, 255, 255, 0.96) 0%, rgba(238, 242, 255, 0.92) 55%, rgba(243, 238, 255, 0.9) 100%)',
                      boxShadow:
                        'inset 0 1.5px 0 rgba(255, 255, 255, 0.98), 0 36px 90px -28px rgba(49, 46, 129, 0.3)',
                    }
                  : {
                      background:
                        'linear-gradient(145deg, rgba(16, 26, 48, 0.92) 0%, rgba(14, 18, 36, 0.94) 55%, rgba(22, 18, 44, 0.92) 100%)',
                      boxShadow:
                        'inset 0 1px 0 rgba(219, 234, 254, 0.28), 0 42px 100px -24px rgba(0, 0, 0, 0.78)',
                    }),
                borderColor: isLight
                  ? 'rgba(67, 56, 202, 0.36)'
                  : 'rgba(129, 140, 248, 0.45)',
              }}
              className="ks3d-panel-unified pointer-events-auto absolute inset-0 flex flex-col justify-between rounded-[32px] border p-8 backdrop-blur-2xl will-change-transform lg:p-12"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 top-0 h-[1.5px]"
                style={{
                  background: isLight
                    ? 'linear-gradient(90deg, transparent, #1d4ed8 30%, #6d28d9 70%, transparent)'
                    : 'linear-gradient(90deg, transparent, #60a5fa 30%, #a78bfa 70%, transparent)',
                }}
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-display text-[clamp(1.25rem,1.9vw,1.65rem)] font-medium tracking-[-0.025em] text-[var(--foreground)]">
                  {center.title} · Unified result
                </span>
                <span className="font-mono text-[12px] uppercase tracking-[0.1em] text-[var(--accent)]">
                  {center.subtitle}
                </span>
              </div>

              <div className="ks3d-unified-copy">
                <p className="font-display text-[clamp(1.35rem,2.1vw,1.85rem)] font-normal leading-[1.36] tracking-[-0.022em] text-[var(--foreground)]">
                  {copy.unifiedSummary}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border)] pt-4 font-mono text-[12.5px] text-[var(--foreground-muted)]">
                <span className="truncate max-w-[380px]">“{activeQueryText}”</span>
                <span>{copy.unifiedSource}</span>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}
