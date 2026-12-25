'use client';

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import './SpecularButton.css';

export interface SpecularButtonProps {
  children: React.ReactNode;
  className?: string;
  contentClassName?: string;
  style?: React.CSSProperties;
  href?: string;
  onClick?: React.MouseEventHandler<HTMLElement>;
  type?: 'button' | 'submit' | 'reset';
  disabled?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'custom';
  radius?: number | string;
  tint?: string;
  tintOpacity?: number;
  textColor?: string;
  lineColor?: string;
  baseColor?: string;
  intensity?: number;
  idleIntensity?: number;
  shineSize?: number;
  shineFade?: number;
  thickness?: number;
  glow?: number;
  followMouse?: boolean;
  proximity?: number;
  ariaLabel?: string;
  title?: string;
  dataAutoplayExempt?: boolean;
}

const DEFAULT_IDLE_ANGLE = -42;

/**
 * React Bits–style SpecularButton adapted to TypeScript & dual theme.
 * Tracks pointer position directly via CSS custom properties (zero React state churn).
 */
export function SpecularButton({
  children,
  className,
  contentClassName,
  style,
  href,
  onClick,
  type = 'button',
  disabled = false,
  size = 'lg',
  radius = 18,
  tint = '#ffffff',
  tintOpacity = 0.04,
  textColor,
  lineColor = '#ffffff',
  baseColor = '#525252',
  intensity = 1,
  idleIntensity = 0.35,
  shineSize = 10,
  shineFade = 34,
  thickness = 1.2,
  glow = 1,
  followMouse = true,
  proximity = 250,
  ariaLabel,
  title,
  dataAutoplayExempt = false,
}: SpecularButtonProps) {
  const elRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = elRef.current;
    if (!el || !followMouse || disabled) return;

    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    if (reduce || coarse) {
      el.style.setProperty('--spec-active', String(idleIntensity));
      el.style.setProperty('--spec-angle', `${DEFAULT_IDLE_ANGLE}deg`);
      return;
    }

    let rafId = 0;
    let lastX = 0;
    let lastY = 0;

    const update = () => {
      rafId = 0;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = Math.max(rect.left - lastX, 0, lastX - rect.right);
      const dy = Math.max(rect.top - lastY, 0, lastY - rect.bottom);
      const dist = Math.hypot(dx, dy);

      if (dist > proximity) {
        el.style.setProperty('--spec-active', String(idleIntensity));
        return;
      }

      const falloff = 1 - Math.min(1, dist / Math.max(1, proximity));
      const eased = falloff * falloff * (3 - 2 * falloff);
      const active = idleIntensity + (1 - idleIntensity) * eased;

      // CSS conic-gradient 0deg is at top (12 o'clock), going clockwise
      const angleRad = Math.atan2(lastY - cy, lastX - cx);
      const cssAngle = (angleRad * 180) / Math.PI + 90;

      el.style.setProperty('--spec-angle', `${cssAngle.toFixed(1)}deg`);
      el.style.setProperty('--spec-active', active.toFixed(3));
      el.style.setProperty('--spec-px', `${(lastX - rect.left).toFixed(1)}px`);
      el.style.setProperty('--spec-py', `${(lastY - rect.top).toFixed(1)}px`);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      lastX = e.clientX;
      lastY = e.clientY;
      if (!rafId) rafId = window.requestAnimationFrame(update);
    };

    const onPointerLeave = () => {
      el.style.setProperty('--spec-active', String(idleIntensity));
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeave);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [disabled, followMouse, idleIntensity, proximity]);

  const cssVars = {
    '--spec-radius': typeof radius === 'number' ? `${radius}px` : radius,
    '--spec-tint': tint,
    '--spec-tint-opacity': String(tintOpacity),
    ...(textColor ? { '--spec-text': textColor } : {}),
    '--spec-line': lineColor,
    '--spec-base': baseColor,
    '--spec-intensity': String(intensity),
    '--spec-idle': String(idleIntensity),
    '--spec-size': `${shineSize}deg`,
    '--spec-fade': `${shineFade}deg`,
    '--spec-thickness': `${thickness}px`,
    '--spec-glow': String(glow),
    '--spec-active': String(idleIntensity),
    ...style,
  } as React.CSSProperties;

  const sizeClass =
    size === 'sm'
      ? 'specular-button--sm'
      : size === 'md'
        ? 'specular-button--md'
        : size === 'lg'
          ? 'specular-button--lg'
          : '';

  const inner = (
    <>
      <span aria-hidden="true" className="specular-button__tint" />
      <span aria-hidden="true" className="specular-button__glow" />
      <span aria-hidden="true" className="specular-button__rim" />
      <span className={cn('specular-button__content', contentClassName)}>{children}</span>
    </>
  );

  if (href) {
    return (
      <Link
        ref={elRef as React.RefObject<HTMLAnchorElement>}
        href={href}
        onClick={onClick as React.MouseEventHandler<HTMLAnchorElement>}
        aria-label={ariaLabel}
        title={title}
        data-autoplay-exempt={dataAutoplayExempt ? 'true' : undefined}
        style={cssVars}
        className={cn('specular-button', sizeClass, className)}
      >
        {inner}
      </Link>
    );
  }

  return (
    <button
      ref={elRef as React.RefObject<HTMLButtonElement>}
      type={type}
      disabled={disabled}
      onClick={onClick as React.MouseEventHandler<HTMLButtonElement>}
      aria-label={ariaLabel}
      title={title}
      data-autoplay-exempt={dataAutoplayExempt ? 'true' : undefined}
      style={cssVars}
      className={cn('specular-button', sizeClass, className)}
    >
      {inner}
    </button>
  );
}

export default SpecularButton;
