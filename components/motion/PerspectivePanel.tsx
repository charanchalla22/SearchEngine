import React from 'react';
import { cn } from '@/lib/utils';

interface PerspectivePanelProps {
  children: React.ReactNode;
  className?: string;
}

export function PerspectivePanel({ children, className }: PerspectivePanelProps) {
  return (
    <div style={{ perspective: '1200px' }} className="w-full">
      <div
        className={cn(
          'transform-gpu will-change-transform rounded-xl border border-white/[0.06] bg-[#0E1117]',
          className
        )}
      >
        {children}
      </div>
    </div>
  );
}
