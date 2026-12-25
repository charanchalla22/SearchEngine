'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import { getDemoQuestionById, type QuestionId } from '@/data/searchDemo';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useDemoPlayback } from '@/hooks/useDemoPlayback';
import { useSectionRouting } from '@/hooks/useSectionRouting';
import { Hero } from '@/components/sections/Hero';
import { QuestionSelector } from '@/components/sections/QuestionSelector';
import { SearchExperience } from '@/components/cinematic/SearchExperience';
import { KeywordSemanticSection } from '@/components/sections/KeywordSemanticSection';
import { ProblemSection } from '@/components/sections/ProblemSection';
import { CapabilitiesSection } from '@/components/sections/CapabilitiesSection';
import { DeveloperEcosystemSection } from '@/components/sections/DeveloperEcosystemSection';
import { UseCasesSection } from '@/components/sections/UseCasesSection';
import { AudienceSection } from '@/components/sections/AudienceSection';

export function CinematicExperience() {
  const reducedMotion = useReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);
  const storyTrackRef = useRef<HTMLDivElement>(null);

  const [selectedQuestionId, setSelectedQuestionId] = useState<QuestionId>('vector-db');
  const [activatingId, setActivatingId] = useState<QuestionId | null>(null);

  const syncLenisImmediate = useCallback((y: number) => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(y, { immediate: true, force: true });
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: y, behavior: 'auto' });
    }
  }, []);

  const {
    mode,
    setScrollBounds,
    startFromSelection,
    pauseDemo,
    resumeDemo,
    replayDemo,
    skipDemo,
    jumpToStageProgress,
  } = useDemoPlayback({
    trackRef: storyTrackRef,
    reducedMotion,
    onSyncLenis: syncLenisImmediate,
  });

  const { navigateToSection } = useSectionRouting({
    lenisRef,
    reducedMotion,
    onBeforeNavigate: pauseDemo,
  });

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;

    let rafTick: ((time: number) => void) | null = null;
    let tickerGsap: typeof import('gsap').default | null = null;

    const lenis = new Lenis({
      duration: 1.0,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.35,
    });
    lenisRef.current = lenis;

    import('gsap').then(async ({ default: gsapMod }) => {
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      gsapMod.registerPlugin(ScrollTrigger);
      tickerGsap = gsapMod;

      lenis.on('scroll', ScrollTrigger.update);
      rafTick = (time: number) => lenis.raf(time * 1000);
      gsapMod.ticker.add(rafTick);
      gsapMod.ticker.lagSmoothing(0);

      ScrollTrigger.sort();
      ScrollTrigger.refresh();
    });

    return () => {
      lenisRef.current = null;
      if (tickerGsap && rafTick) {
        tickerGsap.ticker.remove(rafTick);
      }
      lenis.destroy();
    };
  }, [reducedMotion]);

  // Coordinated hash-routing listener for Navbar, Hero, Waitlist links & stage CTAs
  useEffect(() => {
    const onScrollToEvent = (ev: Event) => {
      const detail = (ev as CustomEvent<string>).detail;
      if (!detail) return;
      navigateToSection(detail, { pushHistory: true });
    };

    window.addEventListener('searchengine:scrollto', onScrollToEvent);
    return () => window.removeEventListener('searchengine:scrollto', onScrollToEvent);
  }, [navigateToSection]);

  const handleSelectQuestion = useCallback(
    (id: QuestionId) => {
      setSelectedQuestionId(id);
      setActivatingId(id);
      startFromSelection(1520);
      window.setTimeout(() => {
        setActivatingId((prev) => (prev === id ? null : prev));
      }, 1900);
    },
    [startFromSelection]
  );

  // Keep full autoplay running continuously past Respond → Two Ways → Problem → Capabilities → Waitlist.
  // Playback transitions to 'completed' only when the master autoplay timeline settles at the Waitlist form.
  const handleProgressEndReached = useCallback(() => {}, []);

  const selectedQuestion = getDemoQuestionById(selectedQuestionId);

  return (
    <div className="relative bg-[var(--background)] text-[var(--foreground)]">
      {/* Hero with interactive silk Pattern Waves (#home) */}
      <Hero onSeeHowItWorks={() => navigateToSection('#explore')} />

      {/* Interactive magnetic glass question suggestions (#explore) */}
      <QuestionSelector
        selectedId={selectedQuestionId}
        activatingId={activatingId}
        onSelectQuestion={handleSelectQuestion}
      />

      {/* Pinned Six-Stage Product Film + Interactive Connected Pipeline Navigator (#how-it-works) */}
      <SearchExperience
        question={selectedQuestion}
        mode={mode}
        trackRef={storyTrackRef}
        onScrollBoundsChange={setScrollBounds}
        onProgressEndReached={handleProgressEndReached}
        onPause={pauseDemo}
        onResume={resumeDemo}
        onReplay={replayDemo}
        onSkip={skipDemo}
        onJumpToStageProgress={jumpToStageProgress}
        onExploreAnother={() => navigateToSection('#explore')}
        onJoinWaitlist={() => navigateToSection('#waitlist')}
      />

      {/* Interactive Split-Screen Keyword vs Semantic Comparison (#our-approach) */}
      <KeywordSemanticSection question={selectedQuestion} />

      {/* Open Editorial Problem & Approach */}
      <ProblemSection />

      {/* Alternating Left-Right Capabilities (#capabilities) */}
      <CapabilitiesSection />

      {/* Open Developer Ecosystem + Preview Schema (#developers) */}
      <DeveloperEcosystemSection />

      {/* Scroll-Driven Horizontal Carousel (#where-it-fits) */}
      <UseCasesSection />

      {/* Hover-Responsive Orbital Nodes (#audience) */}
      <AudienceSection />
    </div>
  );
}
