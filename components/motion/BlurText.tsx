import React from 'react';
import { cn } from '@/lib/utils';

interface BlurTextProps {
  text: string;
  emphasisWords?: string[];
  className?: string;
  wordClassName?: string;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'div';
}

/**
 * Editorial Host Grotesk headline broken into span words for coordinated
 * blur-to-focus reveal animations without mechanical styling on every line.
 */
export function BlurText({
  text,
  emphasisWords = [],
  className,
  wordClassName,
  as: Tag = 'h2',
}: BlurTextProps) {
  const words = text.split(' ');
  const empSet = new Set(emphasisWords.map((w) => w.toLowerCase().replace(/[.,!?]/g, '')));

  return (
    <Tag className={cn('font-display font-normal tracking-[-0.03em] text-[#F2F0EA]', className)}>
      {words.map((word, idx) => {
        const clean = word.toLowerCase().replace(/[.,!?]/g, '');
        const isEmphasis = empSet.has(clean);
        return (
          <span
            key={`${word}-${idx}`}
            className={cn(
              'blur-word inline-block will-change-[transform,opacity,filter]',
              isEmphasis ? 'text-[#AFC8FA]' : 'text-[#F2F0EA]',
              wordClassName
            )}
          >
            {word}
            {idx < words.length - 1 ? '\u00A0' : ''}
          </span>
        );
      })}
    </Tag>
  );
}
