'use client';

import { useEffect, useRef, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '@/hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface TimelineSetupArgs {
  gsap: typeof gsap;
  ScrollTrigger: typeof ScrollTrigger;
  isDesktop: boolean;
}

/**
 * Coordinates the single pinned master ScrollTrigger timeline on desktop
 * while gracefully keeping reduced-motion and mobile experiences clean.
 */
export function useCinematicTimeline(
  containerRef: RefObject<HTMLElement | null>,
  buildTimeline: (args: TimelineSetupArgs) => void
): void {
  const reducedMotion = useReducedMotion();
  const builderRef = useRef(buildTimeline);

  useEffect(() => {
    builderRef.current = buildTimeline;
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el || reducedMotion) return;

    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => {
      mm.add(
        {
          isDesktop: '(min-width: 1024px)',
          isMobile: '(max-width: 1023px)',
        },
        (context) => {
          const isDesktop = Boolean(context.conditions?.isDesktop);
          builderRef.current({ gsap, ScrollTrigger, isDesktop });
        }
      );
    }, el);

    const onResize = () => {
      ScrollTrigger.refresh();
    };
    window.addEventListener('resize', onResize, { passive: true });

    return () => {
      window.removeEventListener('resize', onResize);
      ctx.revert();
      mm.revert();
    };
  }, [containerRef, reducedMotion]);
}
