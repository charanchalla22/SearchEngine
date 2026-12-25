'use client';

import React from 'react';
import { Globe, Layers } from 'lucide-react';
import type { CandidatePage } from '@/data/searchDemo';
import { cn } from '@/lib/utils';

interface DiscoverRetrieveStageProps {
  candidatePages: CandidatePage[];
  keywords: string[];
  isLight: boolean;
  isActive: boolean;
}

function highlightKeywords(text: string, keywords: string[], isLight: boolean) {
  if (!keywords.length) return text;
  const escaped = keywords
    .filter(Boolean)
    .sort((a, b) => b.length - a.length)
    .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  if (!escaped.length) return text;
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  return text.split(regex).map((part, idx) => {
    const matched = keywords.some((k) => k.toLowerCase() === part.toLowerCase());
    if (!matched) return <React.Fragment key={idx}>{part}</React.Fragment>;
    return (
      <span
        key={idx}
        className="rounded px-1 font-medium text-[var(--accent)]"
        style={{
          backgroundColor: isLight ? 'rgba(29, 78, 216, 0.14)' : 'rgba(59, 130, 246, 0.22)',
        }}
      >
        {part}
      </span>
    );
  });
}

/**
 * Shared-element Discover → Retrieve stage.
 * - Dedicated heading zone with >= 32px clearance above the floating card arena.
 * - Balanced 2×2 floating browser gallery with measured non-overlapping spacing.
 * - Strict sequential transformation: fade candidate 4 → straighten → vertical separation → width expand.
 * - Complementary clip-path scanning mask eliminates double-text ghosting completely.
 */
export function DiscoverRetrieveStage({
  candidatePages,
  keywords,
  isLight,
  isActive,
}: DiscoverRetrieveStageProps) {
  const docs = candidatePages.slice(0, 4);

  return (
    <div
      className={cn(
        'stage-dr-layer absolute inset-0 flex flex-col items-center justify-center opacity-0',
        !isActive && 'pointer-events-none'
      )}
    >
      <div className="relative flex h-full w-full max-w-[980px] flex-col items-center justify-center">
        {/* Dedicated Heading Area — guaranteed >= 32px clearance from cards below */}
        <div className="relative mb-8 h-[clamp(30px,4.4vh,44px)] w-full shrink-0 text-center xl:mb-9">
          <h3 className="dr-heading-discover absolute inset-x-0 top-0 font-display text-[clamp(20px,2.1vw,32px)] font-normal leading-[1.12] tracking-[-0.03em] text-[var(--foreground)]">
            Scanning the index for candidate webpages.
          </h3>
          <h3 className="dr-heading-retrieve absolute inset-x-0 top-0 font-display text-[clamp(20px,2.1vw,32px)] font-normal leading-[1.12] tracking-[-0.03em] text-[var(--foreground)] opacity-0">
            Isolating relevant passages from the web.
          </h3>
        </div>

        {/* Bounded Card Arena (strictly below heading — impossible to overlap heading!) */}
        <div
          className="dr-arena relative h-[clamp(340px,54vh,460px)] w-full shrink-0 overflow-hidden"
          style={{ perspective: '1400px', transformStyle: 'preserve-3d' }}
        >
          {/* Subtle atmospheric illumination behind cards */}
          <div
            aria-hidden="true"
            className="dr-focus-glow pointer-events-none absolute left-1/2 top-1/2 h-[240px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[95px] opacity-0 will-change-transform"
            style={{
              background: isLight
                ? 'radial-gradient(ellipse, rgba(29, 78, 216, 0.2) 0%, rgba(109, 40, 217, 0.1) 55%, transparent 78%)'
                : 'radial-gradient(ellipse, rgba(59, 130, 246, 0.24) 0%, rgba(139, 92, 246, 0.1) 55%, transparent 78%)',
            }}
          />

          {docs.map((page, i) => {
            const isSelected = i < 3;
            const relevantSlice = page.slices.find((s) => s.relevant) ?? page.slices[0];
            const noiseSlice = page.slices.find((s) => s !== relevantSlice);

            return (
              <article
                key={`dr-slot-${i}`}
                data-dr-doc={i}
                data-dr-doc-id={page.id}
                data-dr-selected={isSelected ? 'true' : 'false'}
                className={`dr-doc dr-doc-${i} absolute left-1/2 top-1/2 w-[360px] max-w-[94%] will-change-transform`}
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* LAYER A — Original Browser Document Card (masked out cleanly L→R as beam scans!) */}
                <div
                  className={cn(
                    `dr-doc-shell dr-doc-shell-${i} relative overflow-hidden rounded-[18px] border`,
                    isLight
                      ? isSelected
                        ? 'border-[#1d4ed8]/30 bg-gradient-to-br from-white via-[#f5f8ff] to-[#e9f0ff] shadow-[0_18px_44px_-22px_rgba(30,58,138,0.24)]'
                        : 'border-[#1d4ed8]/16 bg-gradient-to-br from-white/95 to-[#ebf1fe]/90 shadow-[0_14px_34px_-22px_rgba(30,58,138,0.16)]'
                      : isSelected
                        ? 'border-[#93c5fd]/26 bg-gradient-to-br from-[#111b30] via-[#0e1626] to-[#09101d] shadow-[0_22px_54px_-22px_rgba(0,0,0,0.72)]'
                        : 'border-white/12 bg-gradient-to-br from-[#0f1727] to-[#0a101b] shadow-[0_16px_40px_-22px_rgba(0,0,0,0.62)]'
                  )}
                >
                  {/* Specular top edge highlight */}
                  <div
                    aria-hidden="true"
                    className={`dr-edge-glow dr-edge-glow-${i} pointer-events-none absolute inset-x-6 top-0 h-px opacity-55`}
                    style={{
                      background: isLight
                        ? 'linear-gradient(90deg, transparent, rgba(29, 78, 216, 0.72), rgba(109, 40, 217, 0.36), transparent)'
                        : 'linear-gradient(90deg, transparent, rgba(147, 197, 253, 0.8), rgba(167, 139, 250, 0.35), transparent)',
                    }}
                  />

                  {/* Minimal Browser Window Header */}
                  <div className="dr-chrome flex items-center justify-between gap-2 border-b border-[var(--border)] px-3.5 py-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span
                        aria-hidden="true"
                        className="dr-traffic-dots flex shrink-0 items-center gap-1"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--foreground-muted)]/35" />
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--foreground-muted)]/35" />
                        <span className="h-1.5 w-1.5 rounded-full bg-[var(--foreground-muted)]/35" />
                      </span>
                      <Globe
                        className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]"
                        aria-hidden="true"
                      />
                      <span className="truncate font-mono text-[11.5px] text-[var(--accent-ice)]">
                        {page.domain}
                      </span>
                    </div>
                    <span className="shrink-0 font-body text-[11px] text-[var(--foreground-muted)]">
                      {page.sourceType}
                    </span>
                  </div>

                  {/* Document Body Content */}
                  <div className="px-4 py-2.5 xl:px-5 xl:py-3">
                    <h4 className="line-clamp-2 font-display text-[14.5px] font-medium leading-[1.28] tracking-[-0.015em] text-[var(--foreground)] xl:text-[15.5px]">
                      {highlightKeywords(page.title, keywords, isLight)}
                    </h4>

                    <div
                      className={`dr-skeleton dr-skeleton-${i} mt-2 flex items-center gap-2`}
                      aria-hidden="true"
                    >
                      <div className="h-1.5 flex-1 rounded-full bg-[var(--foreground-muted)]/16" />
                      <div className="h-1.5 w-1/3 rounded-full bg-[var(--accent)]/24" />
                    </div>

                    {isSelected && noiseSlice && (
                      <div
                        className={`dr-slices dr-slices-${i} mt-1.5 flex items-center gap-2 opacity-0`}
                      >
                        <span
                          className="inline-flex min-w-0 items-center gap-1.5 rounded bg-[var(--background)]/30 px-2 py-0.5 text-[11px] text-[var(--foreground-muted)]"
                          aria-label={`Filtered ${noiseSlice.kind}: ${noiseSlice.label}`}
                        >
                          <span className="font-mono text-[10px] uppercase tracking-[0.06em] opacity-70">
                            {noiseSlice.kind}
                          </span>
                          <span className="truncate">{noiseSlice.label}</span>
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* LAYER B — Extracted Passage Strip (revealed via complementary left-to-right clip-path!) */}
                {isSelected && relevantSlice && (
                  <div
                    data-dr-extract={i}
                    className={cn(
                      `dr-extract dr-extract-${i} pointer-events-none absolute inset-0 z-30 flex flex-col justify-center rounded-[18px] border px-4 py-2.5 will-change-transform xl:px-5 xl:py-3`,
                      isLight
                        ? 'border-[#1d4ed8]/55 bg-gradient-to-br from-white via-[#f3f7ff] to-[#e7efff] shadow-[0_18px_40px_-18px_rgba(29,78,216,0.28)]'
                        : 'border-[#60a5fa]/52 bg-gradient-to-br from-[#12203a] via-[#0f1930] to-[#131d36] shadow-[0_22px_48px_-18px_rgba(59,130,246,0.3)]'
                    )}
                    style={{ clipPath: 'inset(0% 100% 0% 0%)' }}
                    aria-label={`Extracted passage from ${page.domain}: ${relevantSlice.label}`}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-6 top-0 h-[1.5px]"
                      style={{
                        background: isLight
                          ? 'linear-gradient(90deg, transparent, #1d4ed8, #4f46e5, transparent)'
                          : 'linear-gradient(90deg, transparent, #7dd3fc, #60a5fa, transparent)',
                      }}
                    />

                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="inline-flex min-w-0 items-center gap-1.5 font-mono text-[11.5px] text-[var(--accent)]">
                            <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            <span className="truncate">{page.domain}</span>
                          </span>
                          <span className="shrink-0 font-mono text-[10.5px] uppercase tracking-[0.08em] text-[var(--foreground-muted)]">
                            {relevantSlice.kind}
                          </span>
                        </div>

                        <p className="mt-1 line-clamp-2 font-display text-[14px] font-medium leading-[1.32] tracking-[-0.015em] text-[var(--foreground)] xl:text-[15.5px]">
                          {relevantSlice.label}
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Single Shared Luminous Scanning Beam sweeping across BOTH complementary clip-path masks */}
                {isSelected && (
                  <div
                    aria-hidden="true"
                    className={`dr-scan-edge dr-scan-edge-${i} pointer-events-none absolute top-0 bottom-0 z-40 w-[2px] -translate-x-1/2`}
                    style={{
                      left: '0%',
                      opacity: 0,
                      background: isLight
                        ? 'linear-gradient(180deg, transparent 0%, #1d4ed8 18%, #312e81 50%, #1d4ed8 82%, transparent 100%)'
                        : 'linear-gradient(180deg, transparent 0%, #7dd3fc 18%, #ffffff 50%, #60a5fa 82%, transparent 100%)',
                      boxShadow: isLight
                        ? '0 0 18px 3px rgba(29, 78, 216, 0.55)'
                        : '0 0 18px 3px rgba(125, 211, 252, 0.65)',
                    }}
                  />
                )}
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
}
