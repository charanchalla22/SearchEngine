'use client';

import React from 'react';
import { FastForward, Pause, Play, RotateCcw } from 'lucide-react';
import type { PlaybackMode } from '@/hooks/useDemoPlayback';
import { cn } from '@/lib/utils';

interface PlaybackControlsProps {
  mode: PlaybackMode;
  visible: boolean;
  onPause: () => void;
  onResume: () => void;
  onReplay: () => void;
  onSkip: () => void;
}

export function PlaybackControls({
  mode,
  visible,
  onPause,
  onResume,
  onReplay,
  onSkip,
}: PlaybackControlsProps) {
  if (!visible) return null;

  const statusText =
    mode === 'autoplay'
      ? 'Auto-playing · Scroll or click to pause'
      : mode === 'manual'
        ? 'Paused · Scroll freely or resume'
        : mode === 'completed'
          ? 'Demo complete'
          : 'Scroll to inspect stages';

  return (
    <div
      data-autoplay-exempt="true"
      aria-label="Demonstration playback controls"
      className={cn(
        'glass-optical fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2.5 rounded-full px-4 py-2.5 shadow-[0_16px_42px_-14px_var(--ambient-glow)] sm:bottom-6 sm:gap-3.5 sm:px-5'
      )}
    >
      <span className="hidden items-center gap-2.5 pl-1 font-body text-[14px] text-[var(--foreground-secondary)] md:inline-flex">
        <span
          className={cn(
            'h-2.5 w-2.5 rounded-full',
            mode === 'autoplay'
              ? 'bg-[var(--accent)] animate-pulse'
              : mode === 'completed'
                ? 'bg-[var(--success)]'
                : 'bg-[var(--accent-amber)]'
          )}
          aria-hidden="true"
        />
        <span className="whitespace-nowrap">{statusText}</span>
      </span>

      <div className="flex items-center gap-2">
        {mode === 'autoplay' ? (
          <button
            type="button"
            onClick={onPause}
            data-autoplay-exempt="true"
            className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-[var(--glass-border)] bg-[var(--glass-subtle)] px-4 py-1.5 font-body text-[14px] font-medium text-[var(--foreground)] transition-all hover:border-[var(--accent)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <Pause className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Pause demo</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={mode === 'manual' ? onResume : onReplay}
            data-autoplay-exempt="true"
            className="btn-primary-gloss inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-[var(--accent)] px-4 py-1.5 font-body text-[14px] font-medium text-white transition-all active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <Play className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{mode === 'manual' ? 'Resume' : 'Replay demo'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onReplay}
          data-autoplay-exempt="true"
          title="Replay from Stage 01"
          aria-label="Replay demo from start"
          className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--glass-border)] bg-[var(--glass-subtle)] px-3.5 py-1.5 font-body text-[14px] text-[var(--foreground-secondary)] transition-all hover:border-[var(--accent)]/60 hover:text-[var(--foreground)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">Replay</span>
        </button>

        {mode !== 'completed' && (
          <button
            type="button"
            onClick={onSkip}
            data-autoplay-exempt="true"
            aria-label="Skip to Waitlist"
            className="inline-flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[var(--glass-border)] bg-[var(--glass-subtle)] px-3.5 py-1.5 font-body text-[14px] text-[var(--foreground-secondary)] transition-all hover:border-[var(--accent)]/60 hover:text-[var(--foreground)] active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <span>Skip to Waitlist</span>
            <FastForward className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
