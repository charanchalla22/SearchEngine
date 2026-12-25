'use client';

import { useEffect, useRef } from 'react';

/**
 * Refined theme-aware blue cursor glow.
 * Uses direct DOM updates inside rAF, skips touch/coarse devices and reduced motion,
 * and never intercepts pointer events or washes out text/cards.
 */
export function CursorGlow() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    if (reduce || coarse) return;

    let rafId = 0;
    let x = 0;
    let y = 0;
    let visible = false;

    const paint = () => {
      rafId = 0;
      el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (!visible) {
        visible = true;
        el.style.opacity = '1';
      }
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      x = e.clientX;
      y = e.clientY;
      if (!rafId) rafId = window.requestAnimationFrame(paint);
    };

    const hide = () => {
      visible = false;
      el.style.opacity = '0';
    };

    window.addEventListener('pointermove', move, { passive: true });
    document.documentElement.addEventListener('pointerleave', hide);
    window.addEventListener('blur', hide);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', move);
      document.documentElement.removeEventListener('pointerleave', hide);
      window.removeEventListener('blur', hide);
    };
  }, []);

  return <div ref={ref} aria-hidden="true" className="cursor-glow" />;
}
