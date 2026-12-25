'use client';

import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import type gsap from 'gsap';
import { KEYWORD_SEMANTIC_STOPS } from '@/components/sections/KeywordSemanticSection';

export type PlaybackMode = 'idle' | 'autoplay' | 'manual' | 'completed';

interface UseDemoPlaybackOptions {
  trackRef: RefObject<HTMLElement | null>;
  reducedMotion: boolean;
  onSyncLenis?: (y: number) => void;
}

interface JourneySegment {
  toY: number;
  duration: number;
  ease: string;
  pauseAfter?: number;
}

const CANCEL_KEY_CODES = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Space',
  ' ',
  'PageUp',
  'PageDown',
  'Home',
  'End',
  'Escape',
]);

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    tag === 'INPUT' ||
    tag === 'TEXTAREA' ||
    tag === 'SELECT' ||
    target.isContentEditable
  );
}

function isAutoplayExemptTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest('[data-autoplay-exempt="true"]'));
}

function docTopOf(el: Element | null): number | null {
  if (!el || typeof window === 'undefined') return null;
  const pinSpacer = el.closest('.pin-spacer') as HTMLElement | null;
  const target = pinSpacer || el;
  return Math.max(0, Math.round(window.scrollY + target.getBoundingClientRect().top));
}

export function useDemoPlayback({
  trackRef,
  reducedMotion,
  onSyncLenis,
}: UseDemoPlaybackOptions) {
  const [mode, setMode] = useState<PlaybackMode>('idle');
  const modeRef = useRef<PlaybackMode>('idle');

  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const activateTimerRef = useRef<number | null>(null);
  const programmaticTargetYRef = useRef<number>(0);
  const programmaticWriteAtRef = useRef<number>(0);
  const scrollBoundsRef = useRef<{ start: number; end: number } | null>(null);

  const setPlaybackMode = useCallback((next: PlaybackMode) => {
    modeRef.current = next;
    setMode(next);
  }, []);

  const setScrollBounds = useCallback((bounds: { start: number; end: number } | null) => {
    scrollBoundsRef.current = bounds;
  }, []);

  const computeBounds = useCallback((): { start: number; end: number } | null => {
    if (scrollBoundsRef.current) {
      return scrollBoundsRef.current;
    }
    const el = trackRef.current;
    if (!el || typeof window === 'undefined') return null;
    const rect = el.getBoundingClientRect();
    const start = Math.max(0, window.scrollY + rect.top);
    const span = Math.max(1, el.offsetHeight - window.innerHeight);
    return { start, end: start + span };
  }, [trackRef]);

  const getWaitlistTargetY = useCallback((): number => {
    if (typeof window === 'undefined') return 0;
    const waitlistEl = document.getElementById('waitlist');
    const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    if (!waitlistEl) return maxScroll;
    const top = Math.max(0, Math.round(window.scrollY + waitlistEl.getBoundingClientRect().top - 64));
    return Math.min(top, maxScroll);
  }, []);

  // Build coordinated variable-paced journey totaling ~36–37.5s (~1.5s typing + ~36s scroll & reading dwells)
  const buildFullJourneySegments = useCallback((): JourneySegment[] => {
    if (typeof window === 'undefined') return [];
    const vh = window.innerHeight;
    const bounds = computeBounds();
    const howEl = document.getElementById('how-it-works');
    const approachEl = document.getElementById('our-approach');
    const probEl = document.getElementById('problem');
    const capEl = document.getElementById('capabilities');
    const devEl = document.getElementById('developers');
    const whereEl = document.getElementById('where-it-works') ?? document.getElementById('where-it-fits');
    const audienceEl = document.getElementById('audience');
    const waitlistY = getWaitlistTargetY();

    const segments: JourneySegment[] = [];

    if (bounds && howEl && bounds.end > bounds.start + vh * 0.4) {
      // Desktop pinned 6-stage Apple-style film with calm, unhurried reading holds between every stage
      const span = bounds.end - bounds.start;
      segments.push(
        { toY: bounds.start + span * 0.06, duration: 1.8, ease: 'power2.inOut', pauseAfter: 0.45 },
        { toY: bounds.start + span * 0.25, duration: 2.7, ease: 'power2.inOut', pauseAfter: 0.9 },
        { toY: bounds.start + span * 0.41, duration: 2.8, ease: 'power1.inOut', pauseAfter: 0.9 },
        { toY: bounds.start + span * 0.635, duration: 3.4, ease: 'none', pauseAfter: 1.2 },
        { toY: bounds.start + span * 0.785, duration: 2.8, ease: 'power2.inOut', pauseAfter: 1.0 },
        { toY: bounds.end, duration: 2.2, ease: 'power2.out', pauseAfter: 3.8 }
      );
    } else if (howEl) {
      // Unpinned stacked mobile/compact flow across all 6 stages with comfortable reading pauses
      const m0 = docTopOf(document.getElementById('mobile-stage-0')) ?? (docTopOf(howEl) ?? 0);
      const m1 = docTopOf(document.getElementById('mobile-stage-1')) ?? m0 + vh * 0.45;
      const m2 = docTopOf(document.getElementById('mobile-stage-2')) ?? m1 + vh * 0.45;
      const m3 = docTopOf(document.getElementById('mobile-stage-3')) ?? m2 + vh * 0.45;
      const m5 = docTopOf(document.getElementById('mobile-stage-5')) ?? m3 + vh * 0.55;
      segments.push(
        { toY: Math.max(0, m0 - 88), duration: 1.4, ease: 'power2.inOut', pauseAfter: 0.6 },
        { toY: Math.max(0, m1 - 92), duration: 2.2, ease: 'power2.inOut', pauseAfter: 0.8 },
        { toY: Math.max(0, m2 - 92), duration: 2.2, ease: 'power1.inOut', pauseAfter: 0.8 },
        { toY: Math.max(0, m3 - 92), duration: 2.5, ease: 'power2.inOut', pauseAfter: 0.9 },
        { toY: Math.max(0, m5 - 88), duration: 2.2, ease: 'power2.out', pauseAfter: 4.1 }
      );
    }

    // Two ways of searching, unified — stops strictly at completed animation keyframes
    const approachTop = docTopOf(approachEl);
    if (approachTop !== null && approachEl) {
      const navOffset = Math.max(
        64,
        (document.querySelector('header')?.getBoundingClientRect().height ?? 72) + 12
      );
      const approachSpan = Math.max(0, approachEl.offsetHeight - vh);
      if (approachSpan > vh * 0.4) {
        // Desktop pinned 3D stack: synchronized directly with KEYWORD_SEMANTIC_STOPS
        segments.push(
          {
            toY: approachTop + approachSpan * KEYWORD_SEMANTIC_STOPS.intro,
            duration: 2.3,
            ease: 'power2.inOut',
            pauseAfter: 1.2,
          },
          {
            toY: approachTop + approachSpan * KEYWORD_SEMANTIC_STOPS.keyword,
            duration: 2.2,
            ease: 'power2.inOut',
            pauseAfter: 1.4,
          },
          {
            toY: approachTop + approachSpan * KEYWORD_SEMANTIC_STOPS.semantic,
            duration: 2.0,
            ease: 'power2.inOut',
            pauseAfter: 1.4,
          },
          {
            toY: approachTop + approachSpan * KEYWORD_SEMANTIC_STOPS.unified,
            duration: 2.2,
            ease: 'power2.inOut',
            pauseAfter: 1.6,
          }
        );
      } else {
        // Mobile / tablet normal-flow stack: center heading & each card cleanly below navbar
        segments.push({
          toY: Math.max(0, approachTop - navOffset),
          duration: 1.8,
          ease: 'power2.inOut',
          pauseAfter: 1.2,
        });
        const cards = Array.from(approachEl.querySelectorAll('article')) as HTMLElement[];
        const holds = [1.4, 1.4, 1.6];
        cards.forEach((card, idx) => {
          const cardTop = docTopOf(card);
          if (cardTop === null) return;
          const centeredOffset = Math.max(
            navOffset,
            Math.round((vh - card.offsetHeight) * 0.5)
          );
          segments.push({
            toY: Math.max(0, cardTop - centeredOffset),
            duration: 1.4,
            ease: 'power2.inOut',
            pauseAfter: holds[idx] ?? 1.4,
          });
        });
      }
    }

    // Problem, Capabilities & Developers (~6.1s)
    const probTop = docTopOf(probEl);
    const capTop = docTopOf(capEl);
    const devTop = docTopOf(devEl);
    if (probTop !== null) {
      segments.push({
        toY: Math.max(0, probTop - 56),
        duration: 1.4,
        ease: 'power2.inOut',
        pauseAfter: 0.25,
      });
    }
    if (capTop !== null && devTop !== null) {
      // Capabilities: smoothly scrub through pinned Group 1 -> Group 2 sequentially
      const capPinSpacer = capEl?.closest('.pin-spacer') as HTMLElement | null;
      if (capPinSpacer && capEl && capPinSpacer.offsetHeight > capEl.offsetHeight + 40) {
        const capStart = Math.max(0, docTopOf(capEl) ?? 0);
        const capSpan = capPinSpacer.offsetHeight - capEl.offsetHeight;
        segments.push(
          { toY: capStart + capSpan * 0.04, duration: 0.9, ease: 'power2.inOut', pauseAfter: 0.35 },
          { toY: capStart + capSpan * 0.38, duration: 2.3, ease: 'power1.inOut', pauseAfter: 1.5 },
          { toY: capStart + capSpan * 0.56, duration: 1.1, ease: 'power2.inOut', pauseAfter: 0.25 },
          { toY: capStart + capSpan * 0.92, duration: 2.3, ease: 'power1.inOut', pauseAfter: 1.5 }
        );
      } else {
        segments.push({
          toY: Math.max(0, capTop - 96),
          duration: 2.1,
          ease: 'power1.inOut',
          pauseAfter: 1.4,
        });
        let viewBottom = capTop - 96 + window.innerHeight;
        capEl?.querySelectorAll('article').forEach((card) => {
          const top = docTopOf(card as HTMLElement);
          if (top === null || top + (card as HTMLElement).offsetHeight <= viewBottom) return;
          segments.push({ toY: top - 104, duration: 1.8, ease: 'power1.inOut', pauseAfter: 1.6 });
          viewBottom = top - 104 + window.innerHeight;
        });
      }
      segments.push({
        toY: Math.max(0, devTop - 96),
        duration: 1.8,
        ease: 'power2.inOut',
        pauseAfter: 0.75,
      });
    } else if (capTop !== null || devTop !== null) {
      segments.push({
        toY: Math.max(0, (capTop ?? devTop ?? 0) - 96),
        duration: 2.4,
        ease: 'power2.inOut',
        pauseAfter: 0.5,
      });
    }

    // Where it fits Carousel (~3.7s) — scrubs smoothly across pinned distance when pinned
    if (whereEl) {
      const pinSpacer = whereEl.closest('.pin-spacer') as HTMLElement | null;
      const whereStart = Math.max(0, docTopOf(whereEl) ?? 0);
      if (pinSpacer && pinSpacer.offsetHeight > whereEl.offsetHeight + 40) {
        const whereEnd = whereStart + (pinSpacer.offsetHeight - whereEl.offsetHeight);
        segments.push(
          { toY: whereStart, duration: 0.9, ease: 'power2.inOut' },
          { toY: whereEnd, duration: 2.6, ease: 'power1.inOut', pauseAfter: 0.25 }
        );
      } else {
        segments.push({
          toY: Math.max(0, whereStart - 72),
          duration: 2.8,
          ease: 'power2.inOut',
          pauseAfter: 0.3,
        });
      }
    }

    // Audience & Waitlist form (~3.6s, settles gently onto Waitlist form without auto-focus)
    const audienceTop = docTopOf(audienceEl);
    if (audienceTop !== null) {
      segments.push(
        { toY: Math.max(0, audienceTop - 64), duration: 1.5, ease: 'power2.inOut', pauseAfter: 0.3 },
        { toY: waitlistY, duration: 1.8, ease: 'power3.out' }
      );
    } else {
      segments.push({ toY: waitlistY, duration: 2.2, ease: 'power3.out' });
    }

    return segments;
  }, [computeBounds, getWaitlistTargetY]);

  const killAutoplayOnly = useCallback(() => {
    if (activateTimerRef.current !== null) {
      window.clearTimeout(activateTimerRef.current);
      activateTimerRef.current = null;
    }
    if (timelineRef.current) {
      timelineRef.current.kill();
      timelineRef.current = null;
    }
  }, []);

  const cancelAutoplayToManual = useCallback(() => {
    if (modeRef.current !== 'autoplay') return;
    killAutoplayOnly();
    setPlaybackMode('manual');
  }, [killAutoplayOnly, setPlaybackMode]);

  const applyScrollPosition = useCallback(
    (y: number, stMod?: typeof import('gsap/ScrollTrigger').ScrollTrigger) => {
      programmaticTargetYRef.current = y;
      programmaticWriteAtRef.current = performance.now();
      if (onSyncLenis) {
        onSyncLenis(y);
      } else {
        window.scrollTo({ top: y, behavior: 'auto' });
      }
      stMod?.update();
    },
    [onSyncLenis]
  );

  const runJourneyFromY = useCallback(
    async (startY: number) => {
      const [{ default: gsapMod }, { ScrollTrigger: stMod }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      gsapMod.registerPlugin(stMod);

      killAutoplayOnly();
      if (modeRef.current !== 'autoplay') return;

      const allSegments = buildFullJourneySegments();
      // Filter remaining segments starting from current scrollY, scaling partially completed first segment
      const remaining: JourneySegment[] = [];
      let prevSegEndY = 0;
      for (const seg of allSegments) {
        if (seg.toY > startY + 12) {
          if (remaining.length === 0 && startY > prevSegEndY) {
            const fullSpan = Math.max(1, seg.toY - prevSegEndY);
            const leftSpan = Math.max(0, seg.toY - startY);
            const ratio = Math.min(1, Math.max(0.25, leftSpan / fullSpan));
            remaining.push({ ...seg, duration: seg.duration * ratio });
          } else {
            remaining.push(seg);
          }
        }
        prevSegEndY = seg.toY;
      }
      if (remaining.length === 0) {
        setPlaybackMode('completed');
        return;
      }

      const proxy = { y: startY };
      programmaticTargetYRef.current = startY;
      programmaticWriteAtRef.current = performance.now();

      const tl = gsapMod.timeline({
        onComplete: () => {
          timelineRef.current = null;
          if (modeRef.current === 'autoplay') {
            setPlaybackMode('completed');
          }
        },
      });

      let cursorY = startY;
      for (const seg of remaining) {
        const dist = Math.max(0, seg.toY - cursorY);
        if (dist <= 2) continue;
        tl.to(proxy, {
          y: seg.toY,
          duration: Math.max(0.35, seg.duration),
          ease: seg.ease,
          onUpdate: () => {
            if (modeRef.current !== 'autoplay') return;
            applyScrollPosition(proxy.y, stMod);
          },
        });
        if (seg.pauseAfter && seg.pauseAfter > 0) {
          tl.to(proxy, { y: seg.toY, duration: seg.pauseAfter, ease: 'none' });
        }
        cursorY = seg.toY;
      }

      timelineRef.current = tl;
    },
    [applyScrollPosition, buildFullJourneySegments, killAutoplayOnly, setPlaybackMode]
  );

  const startFromSelection = useCallback(
    (typingDelayMs = 1480) => {
      if (typeof window === 'undefined') return;
      killAutoplayOnly();

      if (reducedMotion) {
        const waitlistY = getWaitlistTargetY();
        window.scrollTo({ top: waitlistY, behavior: 'auto' });
        setPlaybackMode('completed');
        return;
      }

      // Gently frame the central glass search input while typing runs
      const exploreEl = document.getElementById('explore');
      if (exploreEl) {
        const targetExploreY = Math.max(
          0,
          Math.round(window.scrollY + exploreEl.getBoundingClientRect().top - 48)
        );
        if (Math.abs(window.scrollY - targetExploreY) > 120) {
          programmaticTargetYRef.current = targetExploreY;
          programmaticWriteAtRef.current = performance.now();
          if (onSyncLenis) {
            onSyncLenis(targetExploreY);
          } else {
            window.scrollTo({ top: targetExploreY, behavior: 'auto' });
          }
        }
      }

      setPlaybackMode('autoplay');

      activateTimerRef.current = window.setTimeout(() => {
        activateTimerRef.current = null;
        if (modeRef.current !== 'autoplay') return;
        void runJourneyFromY(window.scrollY);
      }, typingDelayMs);
    },
    [getWaitlistTargetY, killAutoplayOnly, onSyncLenis, reducedMotion, runJourneyFromY, setPlaybackMode]
  );

  const pauseDemo = useCallback(() => {
    killAutoplayOnly();
    if (modeRef.current === 'autoplay') {
      setPlaybackMode('manual');
    }
  }, [killAutoplayOnly, setPlaybackMode]);

  const completeDemo = useCallback(() => {
    killAutoplayOnly();
    if (modeRef.current !== 'completed') {
      setPlaybackMode('completed');
    }
  }, [killAutoplayOnly, setPlaybackMode]);

  const resumeDemo = useCallback(() => {
    if (typeof window === 'undefined' || reducedMotion) return;
    setPlaybackMode('autoplay');
    void runJourneyFromY(window.scrollY);
  }, [reducedMotion, runJourneyFromY, setPlaybackMode]);

  const replayDemo = useCallback(() => {
    if (typeof window === 'undefined') return;
    killAutoplayOnly();

    const startTarget =
      docTopOf(document.getElementById('how-it-works')) ?? computeBounds()?.start ?? 0;

    if (reducedMotion) {
      window.scrollTo({ top: startTarget, behavior: 'auto' });
      setPlaybackMode('completed');
      return;
    }

    applyScrollPosition(startTarget);
    setPlaybackMode('autoplay');
    void runJourneyFromY(startTarget);
  }, [applyScrollPosition, computeBounds, killAutoplayOnly, reducedMotion, runJourneyFromY, setPlaybackMode]);

  const smoothJumpToY = useCallback(
    async (targetY: number) => {
      if (typeof window === 'undefined') return;
      const [{ default: gsapMod }, { ScrollTrigger: stMod }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
      gsapMod.registerPlugin(stMod);

      if (reducedMotion) {
        applyScrollPosition(targetY, stMod);
        return;
      }

      const proxy = { y: window.scrollY };
      const tl = gsapMod.timeline({
        onComplete: () => {
          if (timelineRef.current === tl) timelineRef.current = null;
          stMod.update();
        },
      });
      tl.to(proxy, {
        y: targetY,
        duration: 0.72,
        ease: 'power2.inOut',
        onUpdate: () => applyScrollPosition(proxy.y, stMod),
      });
      timelineRef.current = tl;
    },
    [applyScrollPosition, reducedMotion]
  );

  const skipDemo = useCallback(() => {
    killAutoplayOnly();
    setPlaybackMode('completed');
    void smoothJumpToY(getWaitlistTargetY());
  }, [getWaitlistTargetY, killAutoplayOnly, setPlaybackMode, smoothJumpToY]);

  const jumpToStageProgress = useCallback(
    (normalizedProgress: number) => {
      const bounds = computeBounds();
      if (!bounds) return;
      killAutoplayOnly();
      setPlaybackMode('manual');
      const targetY =
        bounds.start + (bounds.end - bounds.start) * Math.min(Math.max(normalizedProgress, 0), 1);
      void smoothJumpToY(targetY);
    },
    [computeBounds, killAutoplayOnly, setPlaybackMode, smoothJumpToY]
  );

  // Intentional user-input interruption listeners ONLY during active autoplay.
  // Distinguishes deliberate user intent from minor trackpad jitter, taps, address-bar resizes,
  // and programmatic scroll writes so playback never pauses accidentally at 2%.
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let touchStartY: number | null = null;
    let touchStartX: number | null = null;

    const onWheel = (e: WheelEvent) => {
      if (modeRef.current !== 'autoplay') {
        if (timelineRef.current && Math.abs(e.deltaY) >= 12) killAutoplayOnly();
        return;
      }
      // Ignore tiny incidental trackpad micro-movements / inertia tails
      if (Math.abs(e.deltaY) < 12 && Math.abs(e.deltaX) < 12) return;
      cancelAutoplayToManual();
    };

    const onTouchStart = (e: TouchEvent) => {
      if (isAutoplayExemptTarget(e.target) || e.touches.length === 0) {
        touchStartY = null;
        touchStartX = null;
        return;
      }
      touchStartY = e.touches[0].clientY;
      touchStartX = e.touches[0].clientX;
    };

    const onTouchMove = (e: TouchEvent) => {
      if (touchStartY === null || touchStartX === null || e.touches.length === 0) return;
      const dy = Math.abs(e.touches[0].clientY - touchStartY);
      const dx = Math.abs(e.touches[0].clientX - touchStartX);
      // Only cancel on intentional swipe gesture (>= 18px), never micro-taps
      if (dy >= 18 || dx >= 18) {
        touchStartY = null;
        touchStartX = null;
        if (modeRef.current === 'autoplay') {
          cancelAutoplayToManual();
        } else if (timelineRef.current) {
          killAutoplayOnly();
        }
      }
    };

    const onTouchEnd = () => {
      touchStartY = null;
      touchStartX = null;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (modeRef.current !== 'autoplay') return;
      // Only scrollbar grabs cancel immediately; ordinary clicks on page text/UI shouldn't falsely pause
      const isScrollbarClick = e.clientX >= document.documentElement.clientWidth;
      if (isScrollbarClick) {
        cancelAutoplayToManual();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (modeRef.current !== 'autoplay') return;
      if (isEditableElement(e.target)) return;
      if (CANCEL_KEY_CODES.has(e.key)) {
        cancelAutoplayToManual();
      }
    };

    const onScroll = () => {
      if (modeRef.current !== 'autoplay' || !timelineRef.current) return;
      const elapsed = performance.now() - programmaticWriteAtRef.current;
      const delta = Math.abs(window.scrollY - programmaticTargetYRef.current);
      // Generous window (240ms / 64px) ignores programmatic sync jitter & mobile bar height shifts
      if (elapsed > 240 && delta > 64) {
        cancelAutoplayToManual();
      }
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchmove', onTouchMove, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('scroll', onScroll, { passive: true });

    return () => {
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('scroll', onScroll);
    };
  }, [cancelAutoplayToManual, killAutoplayOnly]);

  // Recalculate autoplay stopping positions on viewport resize (ignoring mobile address-bar jitter)
  // and orientation changes without breaking playback continuity.
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let lastW = window.innerWidth;
    let lastH = window.innerHeight;
    let resizeTimer: number | null = null;

    const handleViewportChange = (force: boolean) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const widthChanged = Math.abs(w - lastW) > 8;
      const desktopHeightChanged = w >= 1024 && Math.abs(h - lastH) > 40;
      if (!force && !widthChanged && !desktopHeightChanged) return;
      lastW = w;
      lastH = h;

      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        if (modeRef.current === 'autoplay' && timelineRef.current) {
          void runJourneyFromY(window.scrollY);
        }
      }, 220);
    };

    const onResize = () => handleViewportChange(false);
    const onOrientation = () => handleViewportChange(true);
    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('orientationchange', onOrientation, { passive: true });
    return () => {
      if (resizeTimer !== null) window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('orientationchange', onOrientation);
    };
  }, [runJourneyFromY]);

  useEffect(() => {
    return () => {
      killAutoplayOnly();
    };
  }, [killAutoplayOnly]);

  return {
    mode,
    setPlaybackMode,
    setScrollBounds,
    startFromSelection,
    pauseDemo,
    completeDemo,
    resumeDemo,
    replayDemo,
    skipDemo,
    jumpToStageProgress,
    computeBounds,
  };
}
