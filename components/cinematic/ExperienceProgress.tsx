'use client';

import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { STAGE_LABELS } from '@/data/searchDemo';
import { cn } from '@/lib/utils';

interface ExperienceProgressProps {
  activeStageIndex: number;
  progress: number;
  progressBarRef?: React.RefObject<HTMLDivElement | null>;
  progressLabelRef?: React.RefObject<HTMLSpanElement | null>;
  variant?: 'desktop' | 'mobile';
  onJumpToStage: (stageIndex: number) => void;
}

export function ExperienceProgress({
  activeStageIndex,
  progress,
  progressBarRef,
  progressLabelRef,
  variant = 'desktop',
  onJumpToStage,
}: ExperienceProgressProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const fillPercent = Math.min(100, Math.max(4, Math.round(progress * 1000) / 10));

  if (variant === 'mobile') {
    return (
      <div
        data-autoplay-exempt="true"
        className="flex w-full items-center gap-2 overflow-x-auto pb-1 hide-scrollbar lg:hidden"
        role="tablist"
        aria-label="Search stages"
      >
        {STAGE_LABELS.map((stage, idx) => {
          const isCurrent = idx === activeStageIndex;
          const isDone = idx < activeStageIndex;
          return (
            <button
              key={stage.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              onClick={() => onJumpToStage(idx)}
              data-autoplay-exempt="true"
              className={cn(
                'flex shrink-0 cursor-pointer items-center gap-2 rounded-full border px-3.5 py-2 font-body text-[14px] transition-all',
                isCurrent
                  ? 'border-[var(--accent)] bg-[var(--accent-soft)] font-medium text-[var(--foreground)]'
                  : isDone
                    ? 'border-[var(--glass-border)] bg-[var(--glass-subtle)] text-[var(--foreground-secondary)]'
                    : 'border-[var(--border)] text-[var(--foreground-muted)]'
              )}
            >
              <span
                className={cn(
                  'h-2.5 w-2.5 rounded-full',
                  isCurrent
                    ? 'bg-[var(--accent)] shadow-[0_0_8px_var(--accent)]'
                    : isDone
                      ? 'bg-[var(--accent)]/60'
                      : 'border border-[var(--foreground-muted)]'
                )}
              />
              <span>{stage.label}</span>
            </button>
          );
        })}
      </div>
    );
  }

  return (
      <nav
        aria-label="Search demonstration pipeline"
        data-pipeline-desktop="true"
        data-autoplay-exempt="true"
        className="glass-frosted hidden lg:flex w-[264px] shrink-0 flex-col rounded-3xl p-6"
      >
        <div className="mb-5 flex items-center justify-between border-b border-[var(--border)] pb-3.5">
          <span className="font-body text-[15px] font-medium text-[var(--foreground)]">
            Search pipeline
          </span>
          <span
            ref={progressLabelRef}
            className="font-mono text-[14px] text-[var(--accent)] tabular-nums"
          >
            {Math.round(progress * 100)}%
          </span>
        </div>

        <div className="relative flex flex-col gap-5 pl-2">
          {/* Background vertical track */}
          <div
            aria-hidden="true"
            className="absolute left-[19px] top-3 bottom-3 w-[2px] rounded-full bg-[var(--border)]"
          />

          {/* Continuous glowing scroll-linked progress track (GPU scaleY driven directly by ScrollTrigger ref) */}
          <div
            ref={progressBarRef}
            aria-hidden="true"
            className="absolute left-[19px] top-3 bottom-3 w-[2px] origin-top rounded-full bg-[var(--accent)] shadow-[0_0_12px_var(--accent)] will-change-transform"
            style={{
              transform: `scaleY(${Math.min(1, Math.max(0.04, fillPercent / 100))})`,
            }}
          />

          {STAGE_LABELS.map((stage, idx) => {
            const isCurrent = idx === activeStageIndex;
            const isDone = idx < activeStageIndex;
            const isHovered = hoveredIdx === idx;
            const showDetails = isCurrent || isHovered;

            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => onJumpToStage(idx)}
                onMouseEnter={() => setHoveredIdx(idx)}
                onMouseLeave={() => setHoveredIdx(null)}
                data-autoplay-exempt="true"
                aria-current={isCurrent ? 'step' : undefined}
                className="group relative flex cursor-pointer items-start gap-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-xl p-1 -m-1"
              >
                {/* Circular node indicator */}
                <span className="relative mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center">
                  {/* Radiating translucent outer halo on active or hover */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute inset-[-5px] rounded-full bg-[var(--accent)] transition-all duration-300',
                      isCurrent
                        ? 'scale-110 opacity-25'
                        : isHovered
                          ? 'scale-105 opacity-20'
                          : 'scale-75 opacity-0'
                    )}
                  />

                  <span
                    className={cn(
                      'relative z-10 flex items-center justify-center rounded-full border transition-all duration-250',
                      isCurrent
                        ? 'h-5 w-5 border-[var(--accent)] bg-[var(--accent)] shadow-[0_0_16px_var(--accent)]'
                        : isDone
                          ? 'h-5 w-5 border-[var(--accent)] bg-[var(--surface)] text-[var(--accent)]'
                          : 'h-4 w-4 border-[var(--foreground-muted)]/55 bg-[var(--background)] group-hover:scale-110 group-hover:border-[var(--accent)]'
                    )}
                  >
                    {isCurrent && (
                      <span className="h-2 w-2 rounded-full bg-white" aria-hidden="true" />
                    )}
                    {isDone && !isCurrent && (
                      <Check className="h-3 w-3 stroke-[2.5]" aria-hidden="true" />
                    )}
                  </span>
                </span>

                {/* Readable Step Label (17-19px) + Hover/Active Explanation (14px) */}
                <span className="min-w-0 flex-1">
                  <span
                    className={cn(
                      'block font-display text-[18px] leading-[1.25] tracking-[-0.015em] transition-transform duration-200',
                      isCurrent
                        ? 'font-medium text-[var(--foreground)] translate-x-1'
                        : isDone
                          ? 'font-medium text-[var(--foreground-secondary)] group-hover:translate-x-1 group-hover:text-[var(--foreground)]'
                          : 'font-normal text-[var(--foreground-secondary)] group-hover:translate-x-1 group-hover:text-[var(--foreground)]'
                    )}
                  >
                    {stage.label}
                  </span>

                  <span
                    className={cn(
                      'block overflow-hidden font-body text-[14px] leading-[1.45] text-[var(--foreground-secondary)] transition-all duration-250',
                      showDetails ? 'mt-1 max-h-16 opacity-100' : 'max-h-0 opacity-0'
                    )}
                  >
                    {stage.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </nav>
  );
}
