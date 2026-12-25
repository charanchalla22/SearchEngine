'use client';

import React, { useRef } from 'react';
import { cn } from '@/lib/utils';
import { useReducedMotion } from '@/hooks/useReducedMotion';

interface MagneticButtonProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  type?: 'button' | 'submit';
  disabled?: boolean;
  ariaLabel?: string;
  dataAutoplayExempt?: boolean;
}

/**
 * Interactive button with subtle magnetic pull and cursor reflection.
 * Preserves normal click/keyboard behavior and stays static under reduced motion.
 */
export function MagneticButton({
  children,
  className,
  onClick,
  type = 'button',
  disabled = false,
  ariaLabel,
  dataAutoplayExempt = false,
}: MagneticButtonProps) {
  const btnRef = useRef<HTMLButtonElement>(null);
  const reducedMotion = useReducedMotion();

  const onPointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reducedMotion || disabled || e.pointerType === 'touch') return;
    const el = btnRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const rx = ((e.clientX - rect.left) / rect.width - 0.5) * 8;
    const ry = ((e.clientY - rect.top) / rect.height - 0.5) * 6;
    el.style.transform = `translate3d(${rx.toFixed(1)}px, ${ry.toFixed(1)}px, 0)`;
    el.style.setProperty('--mx', `${Math.round(e.clientX - rect.left)}px`);
    el.style.setProperty('--my', `${Math.round(e.clientY - rect.top)}px`);
  };

  const onPointerLeave = () => {
    const el = btnRef.current;
    if (!el) return;
    el.style.transform = 'translate3d(0px, 0px, 0)';
  };

  return (
    <button
      ref={btnRef}
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel}
      data-autoplay-exempt={dataAutoplayExempt ? 'true' : undefined}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
      className={cn(
        'group relative overflow-hidden transition-transform duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
        className
      )}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100"
        style={{
          background:
            'radial-gradient(140px circle at var(--mx, 50%) var(--my, 50%), var(--orb-specular), transparent 70%)',
        }}
      />
      <span className="relative z-10 inline-flex items-center gap-2.5">{children}</span>
    </button>
  );
}
