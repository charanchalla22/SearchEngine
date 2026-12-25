import React from 'react';
import { Search } from 'lucide-react';
import { UNDERSTANDING_DEMO } from '@/lib/demo-data';

export function SearchDemo() {
  return (
    <div className="flex w-full flex-col gap-5 rounded-2xl border border-[#AFC8FA]/15 bg-[#151C2C] p-5 shadow-[0_24px_60px_rgba(8,9,15,0.45)] sm:p-6">
      {/* Search Bar */}
      <div className="understanding-search-bar flex items-center gap-3 rounded-xl border border-[#AFC8FA]/30 bg-[#0D1220] px-4 py-3">
        <Search className="h-4 w-4 shrink-0 text-[#AFC8FA]" aria-hidden="true" />
        <span className="understanding-query-text font-body text-sm text-[#F2F0EA]">
          {UNDERSTANDING_DEMO.query}
        </span>
      </div>

      {/* Connecting Paths: Keyword Matching vs Meaning Discovery */}
      <svg
        viewBox="0 0 600 56"
        fill="none"
        aria-hidden="true"
        className="hidden h-12 w-full overflow-visible sm:block"
      >
        <path
          d="M 300 0 C 300 28, 150 22, 150 56"
          stroke="rgba(175, 200, 250, 0.2)"
          strokeWidth="1.25"
          strokeDasharray="4 4"
          className="understanding-branch-keyword"
        />
        <path
          d="M 300 0 C 300 28, 450 22, 450 56"
          stroke="#AFC8FA"
          strokeWidth="1.6"
          strokeDasharray="240"
          className="understanding-branch-meaning"
        />
        <circle cx="300" cy="4" r="3" fill="#AFC8FA" />
      </svg>

      {/* Dual Results Comparison */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {/* Keyword-Only Path */}
        <div className="understanding-keyword-card flex flex-col gap-3 rounded-xl border border-[#AFC8FA]/12 bg-[#0D1220] p-4">
          <span className="font-body text-xs font-medium text-[#939BAC]">
            Keyword-only search
          </span>
          {UNDERSTANDING_DEMO.keywordOnly.map((res) => (
            <div
              key={res.title}
              className="rounded-lg border border-[#AFC8FA]/10 bg-[#151C2C]/70 p-3.5"
            >
              <p className="font-title text-sm font-medium text-[#B3B9C7]">{res.title}</p>
              <p className="mt-1 font-body text-xs text-[#939BAC]">{res.source}</p>
              <p className="mt-2 font-body text-xs text-[#F7768E]">{res.matchLabel}</p>
            </div>
          ))}
        </div>

        {/* Keyword + Meaning Path */}
        <div className="understanding-meaning-card flex flex-col gap-2.5 rounded-xl border border-[#AFC8FA]/30 bg-[#1C273B]/75 p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-body text-xs font-medium text-[#AFC8FA]">
              Keyword + Meaning
            </span>
            <span className="font-body text-xs text-[#939BAC]">Illustrative demo</span>
          </div>

          {UNDERSTANDING_DEMO.keywordPlusMeaning.map((res) => (
            <div
              key={res.title}
              className="understanding-semantic-result rounded-lg border border-[#AFC8FA]/15 bg-[#0D1220]/90 p-3.5"
            >
              <p className="font-title text-sm font-medium text-[#F2F0EA]">{res.title}</p>
              <div className="mt-1.5 flex items-center justify-between gap-2 text-xs">
                <span className="font-body text-[#B3B9C7]">{res.source}</span>
                <span className="font-body font-medium text-[#AFC8FA]">
                  {res.matchLabel.replace('Illustrative demo: ', '')}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
