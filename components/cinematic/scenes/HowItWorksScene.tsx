import React from 'react';
import { ExternalLink, Search } from 'lucide-react';
import { SEARCH_ENGINE_CONTENT } from '@/data/marketing-content';
import { BlurText } from '@/components/motion/BlurText';
import { PerspectivePanel } from '@/components/motion/PerspectivePanel';
import { cn } from '@/lib/utils';

interface HowItWorksSceneProps {
  activeStep: number;
  onSelectStep: (index: number) => void;
}

const STEP_ENTER_ANIMATIONS = [
  'animate-step-reveal',
  'animate-step-reveal',
  'animate-step-reveal',
  'animate-step-reveal',
];

export function HowItWorksScene({ activeStep, onSelectStep }: HowItWorksSceneProps) {
  const { howItWorksHeading, steps } = SEARCH_ENGINE_CONTENT;

  return (
    <section
      id="how-it-works"
      data-scene="how-it-works"
      aria-label="How Does It Work"
      className="film-scene relative isolate overflow-hidden bg-[#08090F] px-6 py-28 sm:py-36 lg:py-44"
    >
      <div
        className="pointer-events-none absolute inset-0 -z-10"
        aria-hidden="true"
        style={{
          background:
            'radial-gradient(ellipse 55% 45% at 22% 55%, rgba(48, 85, 146, 0.14) 0%, transparent 72%)',
        }}
      />

      <div className="mx-auto w-full max-w-6xl">
        <div className="mb-14 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <BlurText
            text={howItWorksHeading}
            emphasisWords={['work?']}
            className="text-[clamp(34px,4.4vw,64px)] leading-[1.06]"
          />
          <span className="font-body text-sm text-[#939BAC]">Conceptual process</span>
        </div>

        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Left Stage — Interactive & Scroll-Synchronized Visualization */}
          <div className="how-preview-panel order-2 lg:order-1 lg:col-span-6">
            <PerspectivePanel className="border-0 bg-transparent p-0">
              <div className="flex min-h-[268px] flex-col justify-between rounded-2xl border border-[#AFC8FA]/15 bg-[#151C2C] p-6 sm:p-8">
                <div className="mb-5 flex items-center justify-between border-b border-[#AFC8FA]/12 pb-3.5 text-xs">
                  <span className="font-body font-medium text-[#AFC8FA]">
                    {steps[activeStep]?.label}
                  </span>
                  <span className="font-body text-[#939BAC]">Conceptual preview</span>
                </div>

                <div key={activeStep} className={STEP_ENTER_ANIMATIONS[activeStep] ?? ''}>
                  {activeStep === 0 && (
                    <div className="flex flex-col gap-3.5">
                      <div className="flex items-center gap-3 rounded-xl border border-[#AFC8FA]/30 bg-[#0D1220] px-4 py-3">
                        <Search className="h-4 w-4 shrink-0 text-[#AFC8FA]" aria-hidden="true" />
                        <span className="font-body text-sm text-[#F2F0EA]">
                          why does my database slow down when lots of people use it
                        </span>
                      </div>
                      <p className="font-body text-sm leading-relaxed text-[#B3B9C7]">
                        Natural-language question or keyword phrase entered directly into search.
                      </p>
                    </div>
                  )}

                  {activeStep === 1 && (
                    <div className="flex flex-col gap-4">
                      <div className="flex flex-wrap gap-2">
                        {['database slowdown', 'concurrent users', 'connection pooling', 'locks'].map(
                          (token) => (
                            <span
                              key={token}
                              className="rounded-lg border border-[#AFC8FA]/30 bg-[#1C273B] px-3 py-1.5 font-body text-xs font-medium text-[#AFC8FA]"
                            >
                              {token}
                            </span>
                          )
                        )}
                      </div>
                      <p className="font-body text-sm leading-relaxed text-[#B3B9C7]">
                        Topics and meaning-related concepts are identified alongside exact terms.
                      </p>
                    </div>
                  )}

                  {activeStep === 2 && (
                    <div className="flex flex-col gap-2.5">
                      {[
                        { domain: 'postgresql.org/docs', topic: 'Connection management' },
                        { domain: 'wiki.architecture.dev', topic: 'Locks and concurrency' },
                        { domain: 'db-tuning.guide', topic: 'Indexing fundamentals' },
                      ].map((doc) => (
                        <div
                          key={doc.domain}
                          className="flex items-center justify-between rounded-xl border border-[#AFC8FA]/12 bg-[#0D1220] px-4 py-3 text-xs"
                        >
                          <span className="font-mono text-[#AFC8FA]">{doc.domain}</span>
                          <span className="font-body text-[#B3B9C7]">{doc.topic}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {activeStep === 3 && (
                    <div className="flex flex-col gap-3">
                      <div className="flex items-start justify-between gap-3 rounded-xl border border-[#AFC8FA]/30 bg-[#0D1220] p-4">
                        <div>
                          <p className="font-title text-sm font-medium text-[#F2F0EA]">
                            Connection pooling explained
                          </p>
                          <p className="mt-1 font-body text-xs leading-relaxed text-[#B3B9C7]">
                            Reuse database connections cleanly under high concurrent traffic.
                          </p>
                        </div>
                        <ExternalLink className="h-4 w-4 shrink-0 text-[#AFC8FA]" aria-hidden="true" />
                      </div>
                      <p className="font-body text-sm leading-relaxed text-[#B3B9C7]">
                        Open relevant pages directly and keep exploring connected ideas.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </PerspectivePanel>
          </div>

          {/* Right Continuous Vertical Cobalt Light Trail & Interactive Steps */}
          <div className="how-steps-col order-1 relative flex gap-6 lg:order-2 lg:col-span-6">
            <div className="relative hidden w-4 shrink-0 sm:block" aria-hidden="true">
              <svg viewBox="0 0 16 360" preserveAspectRatio="none" className="h-full w-4 overflow-visible">
                <line
                  x1="8"
                  y1="14"
                  x2="8"
                  y2="346"
                  stroke="rgba(175, 200, 250, 0.16)"
                  strokeWidth="1.25"
                  strokeDasharray="4 4"
                />
                <line
                  x1="8"
                  y1="14"
                  x2="8"
                  y2="346"
                  stroke="#305592"
                  strokeWidth="1.75"
                  strokeDasharray="340"
                  className="how-vertical-line"
                />
                <circle cx="8" cy="14" r="4" fill="#AFC8FA" className="how-vertical-head" />
              </svg>
            </div>

            <div className="flex w-full flex-col divide-y divide-[#AFC8FA]/12">
              {steps.map((step, idx) => {
                const isActive = idx === activeStep;
                return (
                  <button
                    key={step.number}
                    type="button"
                    onClick={() => onSelectStep(idx)}
                    className={cn(
                      'group flex flex-col gap-1.5 py-5 text-left transition-opacity duration-200 cursor-pointer first:pt-1 last:pb-1',
                      isActive ? 'opacity-100' : 'opacity-45 hover:opacity-80'
                    )}
                  >
                    <span
                      className={cn(
                        'font-body text-xs font-medium',
                        isActive ? 'text-[#AFC8FA]' : 'text-[#939BAC]'
                      )}
                    >
                      {step.label}
                    </span>
                    <h3 className="font-display text-2xl font-medium tracking-[-0.025em] text-[#F2F0EA] sm:text-[28px]">
                      {step.title}
                    </h3>
                    <p className="font-body text-sm leading-relaxed text-[#B3B9C7]">
                      {step.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
