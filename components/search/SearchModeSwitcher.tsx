'use client';

import React, { useState } from 'react';
import { SEARCH_MODE_RESULTS, type SearchMode } from '@/lib/demo-data';
import { cn } from '@/lib/utils';

const MODES: { id: SearchMode; label: string }[] = [
  { id: 'keywords', label: 'Keywords' },
  { id: 'meaning', label: 'Meaning' },
  { id: 'both', label: 'Both' },
];

interface SearchModeSwitcherProps {
  controlledMode?: SearchMode;
}

export function SearchModeSwitcher({ controlledMode }: SearchModeSwitcherProps) {
  const [manualMode, setManualMode] = useState<SearchMode | null>(null);
  const activeMode = manualMode ?? controlledMode ?? 'both';
  const results = SEARCH_MODE_RESULTS[activeMode];

  return (
    <div className="rounded-2xl border border-[#AFC8FA]/15 bg-[#151C2C] p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Search Mode Switcher"
          className="inline-flex items-center gap-1 rounded-full border border-[#AFC8FA]/15 bg-[#0D1220] p-1"
        >
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              role="tab"
              aria-selected={activeMode === m.id}
              onClick={() => setManualMode(m.id)}
              className={cn(
                'rounded-full px-3.5 py-1.5 font-body text-xs font-medium transition-colors cursor-pointer',
                activeMode === m.id
                  ? 'bg-[#F2F0EA] text-[#08090F]'
                  : 'text-[#B3B9C7] hover:text-[#F2F0EA]'
              )}
            >
              {m.label}
            </button>
          ))}
        </div>

        <span className="font-body text-xs text-[#939BAC]">
          Interactive demo · {activeMode}
        </span>
      </div>

      <div key={activeMode} className="animate-step-reveal flex flex-col gap-3">
        {results.map((item) => (
          <div
            key={`${activeMode}-${item.title}`}
            className="rounded-xl border border-[#AFC8FA]/12 bg-[#0D1220] p-4"
          >
            <div className="flex items-center justify-between gap-3">
              <h4 className="font-title text-sm font-medium text-[#F2F0EA]">{item.title}</h4>
              <span className="shrink-0 font-body text-xs font-medium text-[#AFC8FA]">
                {item.tag}
              </span>
            </div>
            <p className="mt-1.5 font-body text-xs leading-relaxed text-[#B3B9C7]">
              {item.summary}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
