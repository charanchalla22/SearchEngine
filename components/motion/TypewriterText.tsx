import React from 'react';
import { cn } from '@/lib/utils';

interface TypewriterTextProps {
  text: string;
  className?: string;
  showCursor?: boolean;
  cursorColor?: 'blue' | 'amber' | 'white';
}

export function TypewriterText({
  text,
  className,
  showCursor = true,
  cursorColor = 'blue',
}: TypewriterTextProps) {
  const cursorBg =
    cursorColor === 'amber'
      ? 'bg-[#E0AF68]'
      : cursorColor === 'white'
        ? 'bg-[#F2F2F0]'
        : 'bg-[#7AA2F7]';

  return (
    <span className={cn('inline-flex items-center font-mono', className)}>
      <span>{text}</span>
      {showCursor && (
        <span
          aria-hidden="true"
          className={cn('animate-cursor-blink ml-1 inline-block h-[1.05em] w-[2px]', cursorBg)}
        />
      )}
    </span>
  );
}
