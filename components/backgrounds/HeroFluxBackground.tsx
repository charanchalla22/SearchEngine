'use client';

import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import FluxLines from './FluxLines';
import { useReducedMotion } from '@/hooks/useReducedMotion';

function subscribeTouch(cb: () => void): () => void {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mq = window.matchMedia('(max-width: 767px), (pointer: coarse)');
  mq.addEventListener('change', cb);
  return () => mq.removeEventListener('change', cb);
}

function getTouchSnapshot(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
}

/**
 * Hero-exclusive React Bits FluxLines (JS-CSS) background.
 * Confined strictly inside the hero section and automatically pauses WebGL
 * rendering via IntersectionObserver + paused prop when offscreen.
 */
export function HeroFluxBackground() {
  const hostRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const isTouchOrMobile = useSyncExternalStore(
    subscribeTouch,
    getTouchSnapshot,
    () => false
  );
  const [heroVisible, setHeroVisible] = useState(true);

  useEffect(() => {
    const el = hostRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        setHeroVisible(entries.some((entry) => entry.isIntersecting));
      },
      { rootMargin: '80px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={hostRef} className="relative h-full w-full" aria-hidden="true">
      <FluxLines
        colors={['#602828', '#305592', '#ffffff']}
        speed={0.35}
        scale={1.45}
        glow={3.4}
        rimWidth={0.28}
        sharpness={1.8}
        lineWidth={1.6}
        flowDirection="down"
        mouseInteraction={!isTouchOrMobile && !reducedMotion && heroVisible}
        clickSwirl={!isTouchOrMobile && !reducedMotion && heroVisible}
        paused={!heroVisible || reducedMotion}
        intro={false}
        opacity={0.95}
        dpr={1}
      />
    </div>
  );
}
