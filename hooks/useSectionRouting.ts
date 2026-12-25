'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import type Lenis from 'lenis';

export const SECTION_IDS = [
  'home',
  'explore',
  'how-it-works',
  'our-approach',
  'capabilities',
  'developers',
  'where-it-fits',
  'audience',
  'waitlist',
] as const;

export type SectionId = (typeof SECTION_IDS)[number];

const HASH_ALIASES: Record<string, SectionId> = {
  hero: 'home',
  story: 'how-it-works',
  approach: 'our-approach',
  problem: 'our-approach',
  usecases: 'where-it-fits',
};

const NAV_OFFSET_PX = 96;

export function normalizeSectionId(rawHash: string | null | undefined): SectionId | null {
  if (!rawHash) return null;
  const cleaned = rawHash.replace(/^#/, '').trim().toLowerCase();
  if (!cleaned) return null;
  if ((SECTION_IDS as readonly string[]).includes(cleaned)) {
    return cleaned as SectionId;
  }
  return HASH_ALIASES[cleaned] ?? null;
}

interface UseSectionRoutingOptions {
  lenisRef: React.RefObject<Lenis | null>;
  reducedMotion: boolean;
  onBeforeNavigate?: () => void;
}

export function useSectionRouting({
  lenisRef,
  reducedMotion,
  onBeforeNavigate,
}: UseSectionRoutingOptions) {
  const [activeSection, setActiveSection] = useState<SectionId>('home');
  const activeSectionRef = useRef<SectionId>('home');
  const sectionOffsetsRef = useRef<Array<{ id: SectionId; top: number }>>([]);
  const intentionalNavLockUntilRef = useRef<number>(0);

  const measureSectionOffsets = useCallback(() => {
    if (typeof window === 'undefined') return;
    const measured: Array<{ id: SectionId; top: number }> = [];

    for (const id of SECTION_IDS) {
      const el = document.getElementById(id);
      if (!el) continue;

      // Account for GSAP ScrollTrigger pin-spacer wrapper if this section is pinned
      const pinSpacer = el.closest('.pin-spacer') as HTMLElement | null;
      const anchorEl = pinSpacer || el;
      const rect = anchorEl.getBoundingClientRect();
      const top = Math.max(0, Math.round(window.scrollY + rect.top));
      measured.push({ id, top });
    }

    measured.sort((a, b) => a.top - b.top);
    sectionOffsetsRef.current = measured;
  }, []);

  const getSectionTargetY = useCallback((id: SectionId): number | null => {
    const el = document.getElementById(id);
    if (!el || typeof window === 'undefined') return null;

    if (id === 'home') return 0;

    // For pinned sections (#how-it-works or #where-it-fits), check outer pin-spacer first
    const pinSpacer = el.closest('.pin-spacer') as HTMLElement | null;
    const targetEl = pinSpacer || el;
    const rect = targetEl.getBoundingClientRect();
    const rawTop = window.scrollY + rect.top;

    // Pinned stages expect top=0 framing (navbar sits transparently above built-in stage pt),
    // whereas normal editorial sections offset cleanly below the fixed navbar.
    const isPinnedRoot = Boolean(pinSpacer) || id === 'how-it-works';
    return Math.max(0, Math.round(isPinnedRoot ? rawTop : rawTop - NAV_OFFSET_PX));
  }, []);

  const replaceHashSilently = useCallback((id: SectionId) => {
    if (typeof window === 'undefined') return;
    const targetHash = `#${id}`;
    if (window.location.hash === targetHash) return;
    const nextUrl = `${window.location.pathname}${window.location.search}${targetHash}`;
    window.history.replaceState(window.history.state, '', nextUrl);
  }, []);

  const navigateToSection = useCallback(
    (
      rawId: string,
      options: { pushHistory?: boolean; instant?: boolean } = {}
    ) => {
      const { pushHistory = true, instant = false } = options;
      const id = normalizeSectionId(rawId);
      if (!id || typeof window === 'undefined') return;

      onBeforeNavigate?.();

      // Re-measure right before navigating so dynamic pin-spacers are exact
      measureSectionOffsets();
      const targetY = getSectionTargetY(id);
      if (targetY === null) return;

      activeSectionRef.current = id;
      setActiveSection(id);
      window.dispatchEvent(new CustomEvent('searchengine:activesection', { detail: id }));

      const nextHash = `#${id}`;
      const nextUrl = `${window.location.pathname}${window.location.search}${nextHash}`;
      if (pushHistory && window.location.hash !== nextHash) {
        window.history.pushState({ sectionId: id }, '', nextUrl);
      } else {
        window.history.replaceState(window.history.state, '', nextUrl);
      }

      // Lock passive scroll-spy updates briefly while smooth scroll travels across intermediate sections
      intentionalNavLockUntilRef.current = performance.now() + (instant || reducedMotion ? 180 : 1050);

      if (lenisRef.current) {
        lenisRef.current.scrollTo(targetY, {
          immediate: instant || reducedMotion,
          duration: instant || reducedMotion ? 0 : 0.9,
        });
      } else {
        window.scrollTo({
          top: targetY,
          behavior: instant || reducedMotion ? 'auto' : 'smooth',
        });
      }
    },
    [getSectionTargetY, lenisRef, measureSectionOffsets, onBeforeNavigate, reducedMotion]
  );

  // Determine active section from scrollY + measured offsets with hysteresis to avoid boundary flicker
  const syncActiveSectionFromScroll = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (performance.now() < intentionalNavLockUntilRef.current) return;

    if (sectionOffsetsRef.current.length === 0) {
      measureSectionOffsets();
    }

    const offsets = sectionOffsetsRef.current;
    if (offsets.length === 0) return;

    const probeY = window.scrollY + window.innerHeight * 0.34;
    let nextId: SectionId = offsets[0].id;

    for (let i = 0; i < offsets.length; i++) {
      const item = offsets[i];
      const threshold = item.id === activeSectionRef.current ? item.top - 50 : item.top;
      if (probeY >= threshold) {
        nextId = item.id;
      }
    }

    if (nextId !== activeSectionRef.current) {
      activeSectionRef.current = nextId;
      setActiveSection(nextId);
      replaceHashSilently(nextId);
      window.dispatchEvent(new CustomEvent('searchengine:activesection', { detail: nextId }));
    }
  }, [measureSectionOffsets, replaceHashSilently]);

  // Listen to ScrollTrigger refreshes, native/Lenis scrolling, popstate & deep link initialization
  useEffect(() => {
    if (typeof window === 'undefined') return;

    let rafId = 0;
    let mounted = true;
    let stModule: typeof import('gsap/ScrollTrigger').ScrollTrigger | null = null;

    const scheduleSync = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        syncActiveSectionFromScroll();
      });
    };

    const onRefresh = () => {
      measureSectionOffsets();
      scheduleSync();
    };

    // Deep-link support after initial render + ScrollTrigger pin spacers settle
    const initialHash = normalizeSectionId(window.location.hash);

    const init = async () => {
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      if (!mounted) return;
      stModule = ScrollTrigger;
      ScrollTrigger.addEventListener('refresh', onRefresh);

      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      if (!mounted) return;

      // Double RAF to allow pinned ScrollTriggers in child components to finish setup
      window.requestAnimationFrame(() => {
        window.requestAnimationFrame(() => {
          if (!mounted) return;
          ScrollTrigger.refresh();
          measureSectionOffsets();

          if (initialHash) {
            navigateToSection(initialHash, { pushHistory: false, instant: true });
          } else {
            syncActiveSectionFromScroll();
          }
        });
      });
    };

    init();

    const onPopState = () => {
      const target = normalizeSectionId(window.location.hash) ?? 'home';
      navigateToSection(target, { pushHistory: false });
    };

    const onHashChange = () => {
      const target = normalizeSectionId(window.location.hash);
      if (target) {
        navigateToSection(target, { pushHistory: false });
      }
    };

    window.addEventListener('scroll', scheduleSync, { passive: true });
    window.addEventListener('resize', onRefresh, { passive: true });
    window.addEventListener('popstate', onPopState);
    window.addEventListener('hashchange', onHashChange);

    let resizeTimer: number | null = null;
    let lastBodyHeight = document.body.scrollHeight;
    let lastBodyWidth = document.body.clientWidth;
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(() => {
            const nextH = document.body.scrollHeight;
            const nextW = document.body.clientWidth;
            // Ignore sub-pixel/trivial layout noise so ScrollTrigger.refresh() never interrupts active scrolling
            if (Math.abs(nextH - lastBodyHeight) < 24 && Math.abs(nextW - lastBodyWidth) < 4) {
              return;
            }
            lastBodyHeight = nextH;
            lastBodyWidth = nextW;
            if (resizeTimer) window.clearTimeout(resizeTimer);
            resizeTimer = window.setTimeout(() => {
              stModule?.refresh();
              onRefresh();
            }, 220);
          })
        : null;
    ro?.observe(document.body);

    return () => {
      mounted = false;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (resizeTimer) window.clearTimeout(resizeTimer);
      ro?.disconnect();
      stModule?.removeEventListener('refresh', onRefresh);
      window.removeEventListener('scroll', scheduleSync);
      window.removeEventListener('resize', onRefresh);
      window.removeEventListener('popstate', onPopState);
      window.removeEventListener('hashchange', onHashChange);
    };
  }, [measureSectionOffsets, navigateToSection, syncActiveSectionFromScroll]);

  return {
    activeSection,
    navigateToSection,
    measureSectionOffsets,
  };
}
