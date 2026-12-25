'use client';

import React from 'react';
import { cn } from '@/lib/utils';

export type GlassOrbVariant = 'ambient' | 'accent' | 'refraction';

interface GlassOrbProps {
  variant?: GlassOrbVariant;
  className?: string;
  children?: React.ReactNode;
  ariaHidden?: boolean;
}

/**
 * Optical liquid-glass sphere with three visual depth presets.
 * Adapts automatically to Midnight Glass (dark) and Arctic Glass (light) tokens.
 */
export function GlassOrb({
  variant = 'ambient',
  className,
  children,
  ariaHidden = false,
}: GlassOrbProps) {
  const variantClasses: Record<GlassOrbVariant, string> = {
    ambient:
      'glass-orb glass-orb--ambient border border-[var(--glass-border)] shadow-[0_28px_80px_-24px_var(--ambient-glow)]',
    accent:
      'glass-orb glass-orb--accent border border-[var(--glass-highlight)] shadow-[0_24px_70px_-18px_var(--ambient-glow)]',
    refraction:
      'glass-orb glass-orb--refraction border border-[var(--glass-highlight)] shadow-[0_32px_90px_-20px_var(--ambient-glow)]',
  };

  return (
    <div
      aria-hidden={ariaHidden || undefined}
      className={cn(
        'relative overflow-hidden rounded-full backdrop-blur-xl transition-colors duration-300',
        variantClasses[variant],
        className
      )}
    >
      {/* Internal specular top-left rim arc */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-full"
        style={{
          background:
            variant === 'refraction'
              ? 'radial-gradient(circle at 28% 24%, var(--orb-specular) 0%, transparent 52%), radial-gradient(circle at 78% 82%, var(--orb-secondary) 0%, transparent 60%)'
              : variant === 'accent'
                ? 'radial-gradient(circle at 30% 25%, var(--orb-primary) 0%, transparent 62%), radial-gradient(circle at 72% 76%, var(--orb-specular) 0%, transparent 55%)'
                : 'radial-gradient(circle at 35% 30%, var(--orb-primary) 0%, transparent 68%)',
        }}
      />
      {/* Hairline inner ring highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-[1px] rounded-full border border-[var(--glass-highlight)] opacity-45"
      />
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
}
