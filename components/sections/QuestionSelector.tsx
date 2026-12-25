'use client';

import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Search } from 'lucide-react';
import { DEMO_QUESTIONS, type QuestionId } from '@/data/searchDemo';
import { QUESTION_SELECTOR_CONTENT } from '@/data/capabilities';
import { BorderGlow } from '@/components/ui/BorderGlow';
import { SpecularButton } from '@/components/ui/SpecularButton';
import TextType from '@/components/ui/TextType';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/utils';

interface QuestionSelectorProps {
  selectedId: QuestionId;
  activatingId: QuestionId | null;
  onSelectQuestion: (id: QuestionId) => void;
}

export function QuestionSelector({
  selectedId,
  activatingId,
  onSelectQuestion,
}: QuestionSelectorProps) {
  const reducedMotion = useReducedMotion();
  const { resolvedTheme } = useTheme();
  const isLight = resolvedTheme === 'light';
  const sectionRef = useRef<HTMLElement>(null);
  const [hoveredId, setHoveredId] = useState<QuestionId | null>(null);
  const [doneTypingId, setDoneTypingId] = useState<QuestionId | null>(null);

  const glowColors: [string, string, string] = isLight
    ? ['#1d4ed8', '#312e81', '#4f46e5']
    : ['#3b82f6', '#38bdf8', '#818cf8'];

  const activeQuestion =
    DEMO_QUESTIONS.find((q) => q.id === (activatingId ?? hoveredId ?? selectedId)) ??
    DEMO_QUESTIONS[0];

  const activatingQuestion = activatingId
    ? DEMO_QUESTIONS.find((q) => q.id === activatingId) ?? null
    : null;

  const isDoneTyping = Boolean(activatingId) && (reducedMotion || doneTypingId === activatingId);

  // Calculate typing speed so selected question types naturally in ~1.45s
  const activatingTypingSpeed = activatingQuestion
    ? Math.max(18, Math.round(1380 / Math.max(1, activatingQuestion.question.length)))
    : 28;

  return (
    <section
      id="explore"
      ref={sectionRef}
      aria-label="Interactive question selector"
      className="relative scroll-mt-24 overflow-x-clip bg-[var(--background)] px-[var(--page-gutter)] py-[var(--section-spacing)]"
    >
      {/* Subtle responsive blue atmospheric glow behind central search field */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[720px] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full opacity-45 blur-3xl transition-opacity duration-500"
        style={{
          background: hoveredId
            ? 'radial-gradient(circle, var(--ambient-glow) 0%, transparent 72%)'
            : 'radial-gradient(circle, var(--accent-soft) 0%, transparent 72%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-5xl">
        {/* Heading Hierarchy */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="font-display text-[length:var(--fs-heading)] font-normal leading-[1.06] tracking-[-0.03em] text-[var(--foreground)]">
            {QUESTION_SELECTOR_CONTENT.heading}
          </h2>
          <p className="mt-4 mx-auto max-w-[54ch] font-body text-[length:var(--fs-body)] leading-[1.6] text-[var(--foreground-secondary)]">
            {QUESTION_SELECTOR_CONTENT.subhead}
          </p>
        </motion.div>

        {/* Central Prominent Glass Search Field with BorderGlow */}
        <motion.div
          initial={reducedMotion ? false : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-11 max-w-4xl sm:mt-13"
        >
          <BorderGlow
            edgeSensitivity={30}
            glowColor="217 91 60"
            borderRadius={28}
            glowRadius={40}
            glowIntensity={1}
            coneSpread={25}
            animated={false}
            colors={glowColors}
          >
            <div
              className={cn(
                'glass-optical relative rounded-[28px] px-4 py-4 sm:px-6 sm:py-5 transition-all duration-300',
                activatingId &&
                  'border-[var(--accent)]/70 shadow-[0_24px_64px_-22px_var(--ambient-glow)]'
              )}
            >
              <div className="flex flex-wrap items-center gap-3 sm:flex-nowrap sm:gap-4">
                <div
                  className={cn(
                    'hidden sm:flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition-colors duration-300',
                    activatingId
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-white shadow-[0_6px_20px_-6px_rgba(59,130,246,0.6)]'
                      : 'border-[var(--glass-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                  )}
                >
                  <Search className="h-5 w-5" aria-hidden="true" />
                </div>

                {/* Fixed minimum height prevents layout shifts during TextType entrance */}
                <div className="min-w-0 flex-1 flex min-h-[2.1rem] items-center">
                  <div className="w-full font-body text-[17px] leading-[1.35] text-[var(--foreground)] sm:text-[20px]">
                    {activatingQuestion ? (
                      <TextType
                        key={`activate-${activatingQuestion.id}`}
                        text={activatingQuestion.question}
                        as="span"
                        typingSpeed={activatingTypingSpeed}
                        typeEffect="fade"
                        cursorStyle="bar"
                        cursorColor="var(--accent)"
                        cursorGlide
                        showCursor
                        loop={false}
                        startOnVisible={false}
                        mistakes={0}
                        onTypingComplete={() => setDoneTypingId(activatingQuestion.id)}
                        className="text-[var(--foreground)] font-medium"
                      />
                    ) : hoveredId ? (
                      <span className="block truncate text-[var(--foreground)] transition-opacity duration-200">
                        {activeQuestion.question}
                      </span>
                    ) : (
                      <TextType
                        key="idle-prompt"
                        text="Ask a question to follow it through SearchEngine…"
                        as="span"
                        typingSpeed={24}
                        initialDelay={180}
                        typeEffect="fade"
                        cursorStyle="bar"
                        cursorColor="var(--accent)"
                        cursorGlide
                        showCursor
                        loop={false}
                        startOnVisible
                        mistakes={0}
                        className="text-[var(--foreground-secondary)]"
                      />
                    )}
                  </div>
                </div>

                <SpecularButton
                  type="button"
                  dataAutoplayExempt
                  onClick={() => onSelectQuestion(hoveredId ?? selectedId)}
                  size="custom"
                  radius={18}
                  tint="#ffffff"
                  tintOpacity={0.04}
                  textColor="#f5f5f5"
                  lineColor="#ffffff"
                  baseColor={isLight ? '#93c5fd' : '#525252'}
                  intensity={1}
                  idleIntensity={0.35}
                  shineSize={10}
                  shineFade={34}
                  thickness={1.2}
                  glow={isLight ? 0.65 : 1}
                  followMouse
                  proximity={250}
                  className={cn(
                    'btn-primary-gloss shrink-0 bg-[var(--accent)] px-5 py-2.5 font-body text-[15px] font-medium text-white sm:px-6 sm:py-3',
                    isDoneTyping
                      ? 'scale-[1.03] shadow-[0_0_24px_2px_var(--ambient-glow)] brightness-110'
                      : 'hover:brightness-110 active:scale-[0.98]'
                  )}
                  contentClassName="gap-2"
                >
                  <Search className="h-4 w-4 sm:hidden" aria-hidden="true" />
                  <span>Search</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </SpecularButton>
              </div>
            </div>
          </BorderGlow>
        </motion.div>

        {/* Balanced 2-Column Suggestion Grid (Desktop) / Single Column (Mobile) */}
        <div className="mx-auto mt-6 grid max-w-4xl grid-cols-1 gap-4 sm:mt-8 sm:grid-cols-2 sm:gap-5">
          {DEMO_QUESTIONS.map((q, idx) => {
            const isActivating = activatingId === q.id;
            const isSelected = selectedId === q.id;
            const dimmed =
              (hoveredId !== null && hoveredId !== q.id) ||
              (activatingId !== null && activatingId !== q.id);

            return (
              <motion.div
                key={q.id}
                initial={reducedMotion ? false : { opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.55,
                  delay: idx * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className={cn(
                  'h-full transition-opacity duration-300',
                  dimmed && 'opacity-55'
                )}
              >
                <BorderGlow
                  edgeSensitivity={30}
                  glowColor="217 91 60"
                  borderRadius={24}
                  glowRadius={40}
                  glowIntensity={0.95}
                  coneSpread={25}
                  animated={false}
                  colors={glowColors}
                  className="h-full"
                >
                  <button
                    type="button"
                    data-question-id={q.id}
                    data-autoplay-exempt="true"
                    onClick={() => onSelectQuestion(q.id)}
                    onMouseEnter={() => setHoveredId(q.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    className={cn(
                      'glass-frosted group relative flex h-full w-full cursor-pointer items-center justify-between gap-4 rounded-[24px] p-6 text-left transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] sm:p-7',
                      isActivating &&
                        'border-[var(--accent)] bg-[var(--accent-soft)] shadow-[0_18px_48px_-16px_var(--ambient-glow)]',
                      !isActivating && isSelected && 'border-[var(--glass-highlight)]',
                      'hover:-translate-y-0.5 hover:border-[var(--accent)]/60'
                    )}
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <span className="mt-1 shrink-0 font-mono text-[14px] font-medium text-[var(--accent)]">
                        {q.number}
                      </span>
                      <span className="block min-h-[2.8em] font-body text-[clamp(1.0625rem,1.35vw,1.2rem)] font-medium leading-[1.4] text-[var(--foreground)]">
                        <TextType
                          text={q.question}
                          as="span"
                          typingSpeed={10}
                          initialDelay={80 + idx * 70}
                          typeEffect="fade"
                          showCursor={false}
                          loop={false}
                          startOnVisible
                          mistakes={0}
                        />
                      </span>
                    </div>

                    <span
                      aria-hidden="true"
                      className={cn(
                        'flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--glass-border)] text-[var(--foreground-secondary)] transition-all duration-300',
                        'group-hover:translate-x-1 group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-white'
                      )}
                    >
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </button>
                </BorderGlow>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
