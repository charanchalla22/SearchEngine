'use client';

import React, { useMemo } from 'react';
import { Check } from 'lucide-react';
import { evaluatePasswordStrength } from '@/lib/validation';
import { cn } from '@/lib/utils';

interface PasswordStrengthMeterProps {
  password: string;
}

const SCORE_COLORS = [
  'bg-[var(--border)]',
  'bg-[var(--error)]',
  'bg-[var(--accent-amber)]',
  'bg-[var(--accent)]',
  'bg-[var(--success)]',
] as const;

export function PasswordStrengthMeter({ password }: PasswordStrengthMeterProps) {
  const result = useMemo(() => evaluatePasswordStrength(password), [password]);

  const rules = [
    { key: 'length', label: '10+ characters', met: result.checks.length },
    { key: 'uppercase', label: 'Uppercase', met: result.checks.uppercase },
    { key: 'lowercase', label: 'Lowercase', met: result.checks.lowercase },
    { key: 'number', label: 'Number', met: result.checks.number },
    { key: 'symbol', label: 'Symbol', met: result.checks.symbol },
  ] as const;

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--glass-subtle)] p-3.5">
      <div className="flex items-center justify-between gap-2 text-[12.5px]">
        <span className="font-body text-[var(--foreground-secondary)]">Password strength</span>
        <span
          className={cn(
            'font-medium transition-colors duration-200',
            result.score >= 3
              ? 'text-[var(--success)]'
              : result.score === 2
                ? 'text-[var(--accent-amber)]'
                : password
                  ? 'text-[var(--error)]'
                  : 'text-[var(--foreground-muted)]'
          )}
        >
          {password ? result.label : 'Required'}
        </span>
      </div>

      <div className="mt-2 grid grid-cols-4 gap-1.5" aria-hidden="true">
        {[1, 2, 3, 4].map((seg) => (
          <div
            key={seg}
            className={cn(
              'h-1.5 rounded-full transition-colors duration-300',
              password && result.score >= seg
                ? SCORE_COLORS[result.score]
                : 'bg-[var(--border)]'
            )}
          />
        ))}
      </div>

      <ul className="mt-3 flex flex-wrap gap-x-3.5 gap-y-1.5">
        {rules.map((rule) => (
          <li
            key={rule.key}
            className={cn(
              'inline-flex items-center gap-1.5 font-body text-[12px] transition-colors duration-200',
              rule.met ? 'text-[var(--success)]' : 'text-[var(--foreground-muted)]'
            )}
          >
            <Check
              className={cn('h-3 w-3 shrink-0', rule.met ? 'opacity-100' : 'opacity-30')}
              aria-hidden="true"
            />
            <span>{rule.label}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
