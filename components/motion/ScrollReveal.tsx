'use client';

import { useEffect } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

// Pinned sections and the hero have their own animations, so they are left alone.
const SECTIONS = 'main section:not(#home):not(#explore):not(#how-it-works):not(#our-approach):not(#capabilities):not(#audience):not(#where-it-fits):not(#waitlist)';

// `translate` and `scale` do not overwrite the `transform` that GSAP / framer-motion use.
const EFFECTS: { select: string; from: Keyframe }[] = [
  { select: 'p', from: { opacity: 0, translate: '0 28px' } },
  { select: 'li', from: { opacity: 0, translate: '-32px 0' } },
  { select: 'span.rounded-full.border, span.rounded-xl.border', from: { opacity: 0, scale: '0.6' } },
  { select: 'pre', from: { opacity: 0, translate: '0 48px', scale: '0.94' } },
];

/**
 * Elements stay visible by default. An animation is only played at the moment an element
 * scrolls into view, so a missed event can never leave content hidden.
 */
export function ScrollReveal() {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const effects = new Map<Element, Keyframe>();

    const io = new IntersectionObserver((entries) => {
      let order = 0;
      entries.forEach((entry) => {
        const from = effects.get(entry.target);
        if (!entry.isIntersecting || !from) return;
        io.unobserve(entry.target);
        entry.target.animate([from, { opacity: 1, translate: '0 0', scale: '1' }], {
          duration: 800,
          delay: Math.min(order++, 6) * 90,
          easing: 'cubic-bezier(0.16, 0.84, 0.24, 1)',
          fill: 'backwards',
        });
      });
    });

    EFFECTS.forEach(({ select, from }) => {
      document.querySelectorAll(SECTIONS).forEach((section) => {
        section.querySelectorAll(select).forEach((el) => {
          // Skip anything already on screen, to avoid a flash
          if (el.getBoundingClientRect().top < window.innerHeight) return;
          effects.set(el, from);
          io.observe(el);
        });
      });
    });

    return () => io.disconnect();
  }, [reducedMotion]);

  return null;
}
