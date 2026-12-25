'use client';

import React from 'react';
import { Globe, Menu, Search } from 'lucide-react';
import { SEARCH_ENGINE_CONTENT } from '@/data/marketing-content';
import { TOPIC_NODES, UNDERSTANDING_DEMO } from '@/lib/demo-data';
import { BlurText } from '@/components/motion/BlurText';
import { RelevanceSignals } from '@/components/search/RelevanceSignals';
import { SearchModeSwitcher } from '@/components/search/SearchModeSwitcher';
import { cn } from '@/lib/utils';

interface FeaturesSceneProps {
  activeFeature: number;
  onJumpToFeature: (index: number) => void;
}

export function FeaturesScene({ activeFeature, onJumpToFeature }: FeaturesSceneProps) {
  const { featuresHeading, features } = SEARCH_ENGINE_CONTENT;

  return (
    <div id="features" className="relative bg-[#0D1220]">
      {/* Subtle Midnight Spectrum ambient radial glow */}
      <div
        className="pointer-events-none absolute inset-0 z-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 24% 35%, rgba(96, 40, 40, 0.14) 0%, rgba(48, 85, 146, 0.12) 45%, transparent 78%)',
        }}
      />

      <section
        data-scene="features"
        aria-label="A Smarter Way to Explore the Web"
        className="film-scene relative z-10 px-6 py-28 sm:py-36 lg:flex lg:min-h-[100svh] lg:flex-col lg:justify-center lg:py-16"
      >
        <div className="mx-auto w-full max-w-6xl">
          {/* Header + Quiet Chapter Progress Navigation */}
          <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end lg:mb-12">
            <BlurText
              text={featuresHeading}
              emphasisWords={['explore']}
              className="text-[clamp(34px,4.4vw,64px)] leading-[1.06]"
            />

            <div
              className="hidden items-center gap-2 lg:flex"
              role="tablist"
              aria-label="Capabilities progress"
            >
              {features.map((feat, idx) => (
                <button
                  key={feat.number}
                  type="button"
                  role="tab"
                  aria-label={feat.title}
                  aria-selected={activeFeature === idx}
                  onClick={() => onJumpToFeature(idx)}
                  className={cn(
                    'h-1.5 rounded-full transition-all duration-300 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#AFC8FA]',
                    activeFeature === idx
                      ? 'w-9 bg-[#AFC8FA]'
                      : 'w-2.5 bg-[#AFC8FA]/25 hover:bg-[#AFC8FA]/55'
                  )}
                />
              ))}
            </div>
          </div>

          {/* Desktop Overlapping Continuous Pinned Stage (All 5 mounted simultaneously) */}
          <div className="relative hidden h-[470px] w-full lg:block">
            {/* FEATURE 01: Search by meaning (Copy Left, Semantic Expansion UI Right) */}
            <div className="feature-stage-layer feature-stage-0 absolute inset-0 grid grid-cols-12 items-center gap-12">
              <div className="f1-copy col-span-5 flex flex-col gap-4">
                <h3 className="font-display text-[clamp(26px,3vw,44px)] font-medium leading-[1.08] tracking-[-0.03em] text-[#F2F0EA]">
                  {features[0].title}
                </h3>
                <p className="font-body text-[17px] leading-[1.6] text-[#B3B9C7]">
                  {features[0].description}
                </p>
              </div>
              <div className="f1-viz col-span-7">
                <Feature01SemanticUI />
              </div>
            </div>

            {/* FEATURE 02: Relevant results (Reversed: Visual Left, Copy Right) */}
            <div className="feature-stage-layer feature-stage-1 pointer-events-none absolute inset-0 grid grid-cols-12 items-center gap-12 opacity-0">
              <div className="f2-viz col-span-7">
                <Feature02RelevanceUI />
              </div>
              <div className="f2-copy col-span-5 flex flex-col gap-4">
                <h3 className="font-display text-[clamp(26px,3vw,44px)] font-medium leading-[1.08] tracking-[-0.03em] text-[#F2F0EA]">
                  {features[1].title}
                </h3>
                <p className="font-body text-[17px] leading-[1.6] text-[#B3B9C7]">
                  {features[1].description}
                </p>
              </div>
            </div>

            {/* FEATURE 03: Topic-focused discovery (Centered Expansive Network) */}
            <div className="feature-stage-layer feature-stage-2 pointer-events-none absolute inset-0 grid grid-cols-12 items-center gap-12 opacity-0">
              <div className="f3-copy col-span-5 flex flex-col gap-4">
                <h3 className="font-display text-[clamp(26px,3vw,44px)] font-medium leading-[1.08] tracking-[-0.03em] text-[#F2F0EA]">
                  {features[2].title}
                </h3>
                <p className="font-body text-[17px] leading-[1.6] text-[#B3B9C7]">
                  {features[2].description}
                </p>
              </div>
              <div className="f3-viz col-span-7">
                <Feature03TopicNetworkUI />
              </div>
            </div>

            {/* FEATURE 04: Multiple ways to search (Horizontal Interface + Live Switcher) */}
            <div className="feature-stage-layer feature-stage-3 pointer-events-none absolute inset-0 grid grid-cols-12 items-center gap-12 opacity-0">
              <div className="f4-copy col-span-5 flex flex-col gap-4">
                <h3 className="font-display text-[clamp(26px,3vw,44px)] font-medium leading-[1.08] tracking-[-0.03em] text-[#F2F0EA]">
                  {features[3].title}
                </h3>
                <p className="font-body text-[17px] leading-[1.6] text-[#B3B9C7]">
                  {features[3].description}
                </p>
              </div>
              <div className="f4-viz col-span-7">
                <SearchModeSwitcher />
              </div>
            </div>

            {/* FEATURE 05: Designed for accessibility (Realistic Multi-Device SearchEngine UIs) */}
            <div className="feature-stage-layer feature-stage-4 pointer-events-none absolute inset-0 grid grid-cols-12 items-center gap-10 opacity-0">
              <div className="f5-copy col-span-4 flex flex-col gap-4">
                <h3 className="font-display text-[clamp(26px,3vw,44px)] font-medium leading-[1.08] tracking-[-0.03em] text-[#F2F0EA]">
                  {features[4].title}
                </h3>
                <p className="font-body text-[17px] leading-[1.6] text-[#B3B9C7]">
                  {features[4].description}
                </p>
              </div>
              <div className="f5-viz col-span-8">
                <Feature05ResponsiveDevicesUI />
              </div>
            </div>
          </div>

          {/* Mobile & Tablet Natural Vertical Editorial Sequence */}
          <div className="flex flex-col divide-y divide-[#AFC8FA]/12 lg:hidden">
            {features.map((feat, idx) => (
              <article key={feat.number} className="py-12 first:pt-2 last:pb-2">
                <h3 className="font-display text-[clamp(28px,5.5vw,38px)] font-medium leading-[1.1] tracking-[-0.03em] text-[#F2F0EA]">
                  {feat.title}
                </h3>
                <p className="mt-3 max-w-xl font-body text-[16px] leading-[1.6] text-[#B3B9C7]">
                  {feat.description}
                </p>
                <div className="mt-6">
                  {idx === 0 && <Feature01SemanticUI />}
                  {idx === 1 && <Feature02RelevanceUI />}
                  {idx === 2 && <Feature03TopicNetworkUI />}
                  {idx === 3 && <SearchModeSwitcher />}
                  {idx === 4 && <Feature05ResponsiveDevicesUI />}
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

function Feature01SemanticUI() {
  const topResult = UNDERSTANDING_DEMO.keywordPlusMeaning[0];
  return (
    <div className="rounded-2xl border border-[#AFC8FA]/15 bg-[#151C2C] p-6 sm:p-7">
      {/* Typed Search Field */}
      <div className="flex items-center gap-3 rounded-xl border border-[#AFC8FA]/30 bg-[#0D1220] px-4 py-3">
        <Search className="h-4 w-4 shrink-0 text-[#AFC8FA]" aria-hidden="true" />
        <span className="font-body text-sm text-[#F2F0EA]">
          &quot;slow when many people use it&quot;
        </span>
      </div>

      {/* SVG Branching Concepts */}
      <svg viewBox="0 0 460 54" className="mx-auto my-1 h-11 w-full max-w-md" aria-hidden="true">
        <path
          d="M 230 0 C 230 26, 95 22, 95 54"
          stroke="#305592"
          strokeWidth="1.5"
          strokeDasharray="120"
          fill="none"
          className="f1-path"
        />
        <path
          d="M 230 0 L 230 54"
          stroke="#AFC8FA"
          strokeWidth="1.6"
          strokeDasharray="120"
          fill="none"
          className="f1-path"
        />
        <path
          d="M 230 0 C 230 26, 365 22, 365 54"
          stroke="#305592"
          strokeWidth="1.5"
          strokeDasharray="120"
          fill="none"
          className="f1-path"
        />
      </svg>

      {/* Concept Chips */}
      <div className="grid grid-cols-3 gap-2.5 text-center">
        {['concurrency', 'connection pooling', 'query locks'].map((term, i) => (
          <div
            key={term}
            className={cn(
              'f1-chip rounded-lg border px-2.5 py-2 font-body text-xs font-medium',
              i === 1
                ? 'border-[#AFC8FA]/45 bg-[#1C273B] text-[#AFC8FA]'
                : 'border-[#AFC8FA]/12 bg-[#0D1220] text-[#B3B9C7]'
            )}
          >
            {term}
          </div>
        ))}
      </div>

      {/* Discovered Meaningful Result */}
      <div className="mt-4 rounded-xl border border-[#AFC8FA]/25 bg-[#0D1220] p-4">
        <div className="flex items-center justify-between gap-3">
          <span className="font-title text-sm font-medium text-[#F2F0EA]">{topResult.title}</span>
          <span className="font-body text-xs font-medium text-[#AFC8FA]">
            {topResult.matchLabel.replace('Illustrative demo: ', '')}
          </span>
        </div>
        <p className="mt-1 font-body text-xs text-[#939BAC]">{topResult.source}</p>
      </div>
    </div>
  );
}

function Feature02RelevanceUI() {
  return (
    <div className="flex flex-col gap-3.5">
      <RelevanceSignals />
      <div className="f2-rows grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {UNDERSTANDING_DEMO.keywordPlusMeaning.slice(0, 2).map((res) => (
          <div
            key={res.title}
            className="f2-row rounded-xl border border-[#AFC8FA]/15 bg-[#0D1220] p-3.5"
          >
            <p className="font-title text-xs font-medium text-[#F2F0EA]">{res.title}</p>
            <p className="mt-1 font-body text-[11px] text-[#AFC8FA]">
              {res.matchLabel.replace('Illustrative demo: ', '')}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Feature03TopicNetworkUI() {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#AFC8FA]/15 bg-[#151C2C] p-6 sm:p-8">
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(circle at 50% 25%, rgba(96, 40, 40, 0.2) 0%, rgba(48, 85, 146, 0.12) 45%, transparent 75%)',
        }}
      />
      <div className="relative flex flex-col items-center gap-4">
        <div className="rounded-full border border-[#AFC8FA]/40 bg-[#1C273B] px-4 py-1.5 font-body text-xs font-medium text-[#F2F0EA]">
          SearchEngine
        </div>

        <svg viewBox="0 0 420 52" className="h-12 w-full max-w-md" aria-hidden="true">
          <path d="M 210 0 L 55 52" stroke="#AFC8FA" strokeWidth="1.35" strokeDasharray="140" className="f3-line" />
          <path d="M 210 0 L 158 52" stroke="#305592" strokeWidth="1.35" strokeDasharray="140" className="f3-line" />
          <path d="M 210 0 L 262 52" stroke="#305592" strokeWidth="1.35" strokeDasharray="140" className="f3-line" />
          <path d="M 210 0 L 365 52" stroke="#602828" strokeWidth="1.5" strokeDasharray="140" className="f3-line" />
        </svg>

        <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4">
          {TOPIC_NODES.map((topic) => (
            <div
              key={topic.label}
              className="f3-topic-card rounded-xl border border-[#AFC8FA]/15 bg-[#0D1220] px-3 py-4 text-center"
            >
              <span className="font-title text-sm font-medium text-[#F2F0EA]">{topic.label}</span>
              <p className="mt-1 font-body text-[11px] text-[#939BAC]">Topic index</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Feature05ResponsiveDevicesUI() {
  return (
    <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-12">
      {/* Realistic Miniature Desktop Window */}
      <div className="f5-desktop flex flex-col overflow-hidden rounded-xl border border-[#AFC8FA]/20 bg-[#151C2C] p-3.5 shadow-[0_16px_40px_rgba(8,9,15,0.45)] sm:col-span-6">
        <div className="mb-2.5 flex items-center justify-between border-b border-[#AFC8FA]/10 pb-2">
          <div className="flex items-center gap-1.5">
            <Search className="h-3 w-3 text-[#AFC8FA]" aria-hidden="true" />
            <span className="font-body text-[11px] font-medium text-[#F2F0EA]">SearchEngine</span>
          </div>
          <div className="flex gap-2 font-body text-[10px] text-[#939BAC]">
            <span>All</span>
            <span className="text-[#AFC8FA]">Meaning</span>
          </div>
        </div>
        <div className="mb-2.5 flex items-center gap-2 rounded-lg border border-[#AFC8FA]/25 bg-[#0D1220] px-2.5 py-1.5">
          <Search className="h-3 w-3 text-[#AFC8FA]" aria-hidden="true" />
          <span className="truncate font-body text-[11px] text-[#F2F0EA]">
            connection pooling explained
          </span>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="rounded-lg border border-[#AFC8FA]/12 bg-[#0D1220] p-2">
            <p className="font-title text-[11px] font-medium text-[#F2F0EA]">
              Connection pooling explained
            </p>
            <p className="mt-0.5 line-clamp-1 font-body text-[10px] text-[#B3B9C7]">
              Reuse persistent client connections under concurrent load.
            </p>
          </div>
          <div className="rounded-lg border border-[#AFC8FA]/10 bg-[#0D1220]/70 p-2">
            <p className="font-title text-[11px] font-medium text-[#B3B9C7]">
              How indexes speed up queries
            </p>
            <p className="mt-0.5 font-body text-[10px] text-[#939BAC]">SQL Performance</p>
          </div>
        </div>
        <span className="mt-2.5 font-body text-[11px] text-[#939BAC]">Desktop</span>
      </div>

      {/* Realistic Miniature Tablet Window */}
      <div className="f5-tablet flex flex-col overflow-hidden rounded-xl border border-[#AFC8FA]/20 bg-[#151C2C] p-3 shadow-[0_16px_40px_rgba(8,9,15,0.45)] sm:col-span-4">
        <div className="mb-2 flex items-center justify-between border-b border-[#AFC8FA]/10 pb-1.5">
          <span className="font-body text-[11px] font-medium text-[#F2F0EA]">SearchEngine</span>
          <Globe className="h-3 w-3 text-[#AFC8FA]" aria-hidden="true" />
        </div>
        <div className="mb-2 flex items-center gap-1.5 rounded-lg border border-[#AFC8FA]/25 bg-[#0D1220] px-2 py-1.5">
          <Search className="h-2.5 w-2.5 text-[#AFC8FA]" aria-hidden="true" />
          <span className="truncate font-body text-[10px] text-[#F2F0EA]">database locks</span>
        </div>
        <div className="flex flex-col gap-1.5">
          <div className="rounded-lg border border-[#AFC8FA]/12 bg-[#0D1220] p-2">
            <p className="font-title text-[10px] font-medium text-[#F2F0EA]">
              Locks &amp; concurrency
            </p>
            <p className="mt-0.5 font-body text-[9px] text-[#AFC8FA]">89% match</p>
          </div>
          <div className="rounded-lg border border-[#AFC8FA]/10 bg-[#0D1220]/70 p-2">
            <p className="font-title text-[10px] font-medium text-[#B3B9C7]">Connection pools</p>
          </div>
        </div>
        <span className="mt-2 font-body text-[11px] text-[#939BAC]">Tablet</span>
      </div>

      {/* Realistic Miniature Mobile Window */}
      <div className="f5-mobile flex flex-col overflow-hidden rounded-xl border border-[#AFC8FA]/20 bg-[#151C2C] p-2.5 shadow-[0_16px_40px_rgba(8,9,15,0.45)] sm:col-span-2">
        <div className="mb-2 flex items-center justify-between">
          <Search className="h-3 w-3 text-[#AFC8FA]" aria-hidden="true" />
          <Menu className="h-3 w-3 text-[#B3B9C7]" aria-hidden="true" />
        </div>
        <div className="mb-2 rounded-md border border-[#AFC8FA]/25 bg-[#0D1220] px-2 py-1">
          <span className="block truncate font-body text-[9px] text-[#F2F0EA]">Search web</span>
        </div>
        <div className="rounded-md border border-[#AFC8FA]/12 bg-[#0D1220] p-1.5">
          <p className="truncate font-title text-[9px] font-medium text-[#F2F0EA]">
            Connection pooling
          </p>
          <p className="mt-0.5 truncate font-body text-[8px] text-[#AFC8FA]">Meaning match</p>
        </div>
        <span className="mt-2.5 font-body text-[11px] text-[#939BAC]">Mobile</span>
      </div>
    </div>
  );
}
