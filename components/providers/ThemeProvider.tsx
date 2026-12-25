'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useSyncExternalStore,
} from 'react';
import { flushSync } from 'react-dom';

export type ThemePreference = 'dark' | 'light' | 'system';
export type ResolvedTheme = 'dark' | 'light';

const STORAGE_KEY = 'se-theme-mode';
const THEME_EVENT = 'se-theme-change';

interface ThemeContextValue {
  preference: ThemePreference;
  resolvedTheme: ResolvedTheme;
  setTheme: (next: ThemePreference, origin?: { x: number; y: number } | null) => void;
  toggleTheme: (origin?: { x: number; y: number } | null) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function readPreference(): ThemePreference {
  if (typeof window === 'undefined') return 'system';
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === 'dark' || raw === 'light' || raw === 'system') {
      return raw;
    }
  } catch {
    // Ignore storage errors
  }
  // Respect system preference on first visit until the user explicitly toggles
  return 'system';
}

function resolveSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'dark';
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

function resolvePreference(pref: ThemePreference): ResolvedTheme {
  return pref === 'system' ? resolveSystemTheme() : pref;
}

function subscribeThemeStore(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const mq = window.matchMedia('(prefers-color-scheme: light)');
  window.addEventListener(THEME_EVENT, callback);
  window.addEventListener('storage', callback);
  mq.addEventListener('change', callback);
  return () => {
    window.removeEventListener(THEME_EVENT, callback);
    window.removeEventListener('storage', callback);
    mq.removeEventListener('change', callback);
  };
}

function getPreferenceSnapshot(): ThemePreference {
  return readPreference();
}

function getResolvedSnapshot(): ResolvedTheme {
  return resolvePreference(readPreference());
}

function applyThemeToDocument(resolved: ResolvedTheme) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.setAttribute('data-theme', resolved);
  root.classList.toggle('dark', resolved === 'dark');
  root.classList.toggle('light', resolved === 'light');
  root.style.colorScheme = resolved;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const preference = useSyncExternalStore<ThemePreference>(
    subscribeThemeStore,
    getPreferenceSnapshot,
    () => 'dark'
  );
  const resolvedTheme = useSyncExternalStore<ResolvedTheme>(
    subscribeThemeStore,
    getResolvedSnapshot,
    () => 'dark'
  );

  const fallbackTimerRef = useRef<number>(0);
  const activeTransitionRef = useRef<{ skipTransition?: () => void } | null>(null);

  // Keep DOM attributes synchronized whenever resolvedTheme changes
  useEffect(() => {
    applyThemeToDocument(resolvedTheme);
  }, [resolvedTheme]);

  const commitTheme = useCallback((nextPref: ThemePreference) => {
    const nextResolved = resolvePreference(nextPref);
    try {
      window.localStorage.setItem(STORAGE_KEY, nextPref);
    } catch {
      // Ignore storage errors
    }
    applyThemeToDocument(nextResolved);
    window.dispatchEvent(new Event(THEME_EVENT));
  }, []);

  const setTheme = useCallback(
    (nextPref: ThemePreference, origin?: { x: number; y: number } | null) => {
      const nextResolved = resolvePreference(nextPref);
      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      const docWithTransition = document as Document & {
        startViewTransition?: (cb: () => void) => {
          ready: Promise<void>;
          finished: Promise<void>;
          skipTransition?: () => void;
        };
      };

      if (typeof document === 'undefined' || nextResolved === resolvedTheme) {
        commitTheme(nextPref);
        return;
      }

      const root = document.documentElement;

      // Reduced-motion or unsupported View Transitions API -> smooth 600ms CSS fallback
      if (!docWithTransition.startViewTransition || reducedMotion) {
        if (reducedMotion) {
          commitTheme(nextPref);
          return;
        }
        if (fallbackTimerRef.current) window.clearTimeout(fallbackTimerRef.current);
        root.classList.add('theme-css-fallback');
        commitTheme(nextPref);
        fallbackTimerRef.current = window.setTimeout(() => {
          fallbackTimerRef.current = 0;
          root.classList.remove('theme-css-fallback');
        }, 620);
        return;
      }

      activeTransitionRef.current?.skipTransition?.();

      const x = origin?.x ?? window.innerWidth - 96;
      const y = origin?.y ?? 36;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      root.classList.add('theme-transitioning');

      const transition = docWithTransition.startViewTransition(() => {
        flushSync(() => {
          commitTheme(nextPref);
        });
      });
      activeTransitionRef.current = transition;

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 600,
              easing: 'ease-in-out',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        })
        .catch(() => {})
        .finally(() => {
          transition.finished
            .catch(() => {})
            .finally(() => {
              if (activeTransitionRef.current === transition) {
                activeTransitionRef.current = null;
                root.classList.remove('theme-transitioning');
              }
            });
        });
    },
    [commitTheme, resolvedTheme]
  );

  const toggleTheme = useCallback(
    (origin?: { x: number; y: number } | null) => {
      setTheme(resolvedTheme === 'dark' ? 'light' : 'dark', origin);
    },
    [resolvedTheme, setTheme]
  );

  return (
    <ThemeContext.Provider value={{ preference, resolvedTheme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return {
      preference: 'dark',
      resolvedTheme: 'dark',
      setTheme: () => {},
      toggleTheme: () => {},
    };
  }
  return ctx;
}
