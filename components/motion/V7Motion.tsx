'use client';

import { useEffect } from 'react';
import { useReducedMotion } from '@/hooks/useReducedMotion';

/*
 * Additive motion layer taken from SearchEngine_spaced_v7.html.
 * It only adds classes and CSS variables at runtime. It does not change any
 * component markup, props, or the existing GSAP / framer-motion code.
 *
 * Targets (edit these selectors if you want more or fewer elements):
 *  - headings:  every <h2> inside <main> sections that holds plain text only
 *  - reveals:   elements inside <main> sections that have .v7-reveal
 *  - camera:    the same reveal targets get a scroll-based tilt / shrink / blur
 */
const HEADING_SELECTOR = 'main section:not(#capabilities):not(#audience):not(#our-approach):not(#explore) h2';
// Cards (<article>) are not targeted: their sections already animate them, and a second
// layer of opacity / tilt / blur on the same element could make them vanish on scroll.
const REVEAL_SELECTOR = 'main section .v7-reveal';
const ANIMS = ['rise', 'left', 'right', 'blur', 'scale', 'flip', 'tilt'];

export function V7Motion() {
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;

    // 1) Split headings into letters (text-only headings, a11y label preserved)
    const headings = Array.from(document.querySelectorAll<HTMLElement>(HEADING_SELECTOR));
    headings.forEach((h) => {
      if (h.dataset.v7Split || h.children.length > 0) return;
      const text = h.textContent ?? '';
      if (!text.trim()) return;
      h.dataset.v7Split = '1';
      h.setAttribute('aria-label', text);
      h.textContent = '';
      // Letters are grouped per word so a line can only break between words, never inside one
      let i = 0;
      text.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) {
          h.appendChild(document.createTextNode(' '));
          i += 1;
          return;
        }
        const word = document.createElement('span');
        word.setAttribute('aria-hidden', 'true');
        word.style.display = 'inline-block';
        word.style.whiteSpace = 'nowrap';
        Array.from(part).forEach((ch) => {
          const span = document.createElement('span');
          span.className = 'v7-ch';
          span.style.setProperty('--i', String(i++));
          span.textContent = ch;
          word.appendChild(span);
        });
        h.appendChild(word);
      });
      h.classList.add('v7-heading');
    });

    // 2) Directional reveals + camera classes on card-like elements
    const revealTargets = Array.from(document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR));
    revealTargets.forEach((el, i) => {
      if (el.dataset.v7Init) return;
      el.dataset.v7Init = '1';
      el.classList.add('v7-rv', 'v7-cam', ANIMS[i % ANIMS.length]);
      el.style.setProperty('--v7d', `${(i % 4) * 120}ms`);
    });

    // 3) One observer triggers entry for headings and reveal targets
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          (e.target as HTMLElement).classList.add('v7-in');
          io.unobserve(e.target);
        });
      },
      { threshold: 0.15, rootMargin: '0px 0px -8% 0px' }
    );
    headings.forEach((h) => h.dataset.v7Split && io.observe(h));
    revealTargets.forEach((el) => io.observe(el));

    // 4) Scroll-driven camera effect (tilt / shrink / blur by distance from centre)
    let raf = 0;
    const updateCamera = () => {
      raf = 0;
      const H = window.innerHeight;
      document.querySelectorAll<HTMLElement>('.v7-cam.v7-in').forEach((c) => {
        const r = c.getBoundingClientRect();
        const d = (r.top + r.height / 2 - H / 2) / (H / 2);
        const e = Math.max(0, Math.min(Math.abs(d), 1.5) - 0.35);
        c.style.setProperty('--v7rx', `${(Math.sign(d) * Math.min(e * 14, 14)).toFixed(2)}deg`);
        c.style.setProperty('--v7sc', (1 - Math.min(e * 0.05, 0.05)).toFixed(3));
        c.style.setProperty('--v7bl', `${Math.min(e * 2, 2).toFixed(2)}px`);
      });
    };
    const requestUpdate = () => {
      if (!raf) raf = requestAnimationFrame(updateCamera);
    };
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    requestUpdate();

    return () => {
      io.disconnect();
      window.removeEventListener('scroll', requestUpdate);
      window.removeEventListener('resize', requestUpdate);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [reducedMotion]);

  /* "Join the Waitlist" (Hero) already fires searchengine:scrollto -> #waitlist.
     When it lands, focus the real form and pulse it. No changes to WaitlistScene. */
  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onScrollTo = (ev: Event) => {
      if ((ev as CustomEvent<string>).detail !== '#waitlist') return;
      clearTimeout(timer);
      timer = setTimeout(() => {
        const wl = document.getElementById('waitlist');
        if (!wl) return;
        const input = wl.querySelector<HTMLInputElement>('input:not([type="hidden"])');
        input?.focus({ preventScroll: true });
        const target = wl.querySelector<HTMLElement>('.waitlist-form-reveal') ?? wl;
        target.classList.remove('v7-hl');
        void target.offsetWidth;
        target.classList.add('v7-hl');
      }, 800);
    };
    window.addEventListener('searchengine:scrollto', onScrollTo);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('searchengine:scrollto', onScrollTo);
    };
  }, [reducedMotion]);

  // Note: #explore navigation is handled exclusively by useSectionRouting + Lenis
  // to avoid competing scroll engines during smooth or reverse scrolling.

  return null;
}
