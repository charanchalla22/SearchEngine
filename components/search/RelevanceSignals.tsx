import React from 'react';
import { RELEVANCE_SIGNALS_DEMO } from '@/lib/demo-data';

export function RelevanceSignals() {
  return (
    <div className="flex flex-col gap-5 rounded-2xl border border-[#AFC8FA]/15 bg-[#151C2C] p-6">
      <div className="flex items-center justify-between gap-2">
        <span className="font-title text-sm font-medium text-[#F2F0EA]">Relevance signals</span>
        <span className="font-body text-xs text-[#939BAC]">Illustrative demo values</span>
      </div>

      <div className="flex flex-col gap-4">
        {RELEVANCE_SIGNALS_DEMO.map((sig, idx) => (
          <div
            key={sig.label}
            className="signal-bar-row flex flex-col gap-2 rounded-xl border border-[#AFC8FA]/12 bg-[#0D1220] p-4"
          >
            <div className="flex items-center justify-between text-sm">
              <span className="font-body font-medium text-[#F2F0EA]">{sig.label}</span>
              <span className="font-mono text-xs text-[#AFC8FA] tabular-nums">{sig.value}%</span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#1C273B]">
              <div
                style={{ width: `${sig.value}%` }}
                className={
                  idx === 0
                    ? 'feature-signal-bar h-full origin-left rounded-full bg-[#AFC8FA]'
                    : 'feature-signal-bar h-full origin-left rounded-full bg-[#305592]'
                }
              />
            </div>
            <p className="font-body text-xs text-[#B3B9C7]">{sig.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
