'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '@/components/providers/ThemeProvider';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { cn } from '@/lib/utils';

export function ThemeSwitcher({
  className,
}: {
  className?: string;
  showAllMobile?: boolean;
}) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const reducedMotion = useReducedMotion();
  const isLight = resolvedTheme === 'light';

  const handleToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    toggleTheme({
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    });
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
      aria-pressed={isLight}
      title={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
      data-autoplay-exempt="true"
      className={cn(
        'glass-subtle relative inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[var(--glass-border)] bg-[var(--glass-background)] text-[var(--foreground)] transition-colors duration-200 hover:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]',
        className
      )}
    >
      <motion.span
        initial={false}
        animate={
          reducedMotion
            ? { opacity: isLight ? 1 : 0 }
            : {
                scale: isLight ? 1 : 0.4,
                rotate: isLight ? 0 : -90,
                opacity: isLight ? 1 : 0,
              }
        }
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 flex items-center justify-center"
        aria-hidden="true"
      >
        <Sun className="h-3.5 w-3.5 text-[var(--accent)]" />
      </motion.span>
      <motion.span
        initial={false}
        animate={
          reducedMotion
            ? { opacity: isLight ? 0 : 1 }
            : {
                scale: isLight ? 0.4 : 1,
                rotate: isLight ? 90 : 0,
                opacity: isLight ? 0 : 1,
              }
        }
        transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
        className="absolute inset-0 flex items-center justify-center"
        aria-hidden="true"
      >
        <Moon className="h-3.5 w-3.5 text-[var(--accent-ice)]" />
      </motion.span>
    </button>
  );
}
