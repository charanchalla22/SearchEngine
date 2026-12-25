'use client';

import React from 'react';
import { SEARCH_ENGINE_CONTENT } from '@/data/marketing-content';
import { cn } from '@/lib/utils';

interface AnimatedGraphProps {
  activeId: string;
  onSelect: (id: string) => void;
}

export function AnimatedGraph({ activeId, onSelect }: AnimatedGraphProps) {
  const cx = 290;
  const cy = 200;
  const radius = 138;
  const audiences = SEARCH_ENGINE_CONTENT.audiences;

  return (
    <svg
      viewBox="0 0 580 400"
      className="audience-radial-svg h-full w-full overflow-visible"
      aria-label="SearchEngine audience network"
    >
      <circle
        cx={cx}
        cy={cy}
        r={radius}
        fill="none"
        stroke="rgba(175, 200, 250, 0.14)"
        strokeDasharray="3 6"
      />

      {audiences.map((aud, idx) => {
        const angle = (idx / audiences.length) * Math.PI * 2 - Math.PI / 2;
        const nx = cx + Math.cos(angle) * radius;
        const ny = cy + Math.sin(angle) * radius;
        const isActive = aud.id === activeId;

        return (
          <g
            key={aud.id}
            role="button"
            tabIndex={0}
            aria-label={`${aud.label}: ${aud.description}`}
            onClick={() => onSelect(aud.id)}
            onMouseEnter={() => onSelect(aud.id)}
            onFocus={() => onSelect(aud.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect(aud.id);
              }
            }}
            className="cursor-pointer focus:outline-none"
          >
            <line
              x1={cx}
              y1={cy}
              x2={nx}
              y2={ny}
              stroke={isActive ? '#AFC8FA' : 'rgba(48, 85, 146, 0.45)'}
              strokeWidth={isActive ? 1.75 : 1.1}
              strokeDasharray="160"
              className="audience-branch-line transition-colors duration-200"
            />
            <circle
              cx={nx}
              cy={ny}
              r={isActive ? 6.5 : 4.5}
              fill={isActive ? '#AFC8FA' : '#305592'}
              stroke="#AFC8FA"
              strokeWidth={isActive ? 1.5 : 0.75}
              className="audience-branch-node transition-all duration-200"
            />
            <text
              x={nx + Math.cos(angle) * 18}
              y={ny + Math.sin(angle) * 18}
              textAnchor={
                Math.abs(Math.cos(angle)) < 0.25 ? 'middle' : Math.cos(angle) > 0 ? 'start' : 'end'
              }
              dominantBaseline="middle"
              className={cn(
                'audience-branch-label font-body text-xs font-medium transition-colors',
                isActive ? 'fill-[#F2F0EA]' : 'fill-[#939BAC]'
              )}
            >
              {aud.label}
            </text>
          </g>
        );
      })}

      {/* Central Node */}
      <circle
        cx={cx}
        cy={cy}
        r="40"
        fill="#151C2C"
        stroke="#AFC8FA"
        strokeWidth="1.25"
        className="audience-center-node"
      />
      <text
        x={cx}
        y={cy}
        textAnchor="middle"
        dominantBaseline="middle"
        className="font-body text-[11px] font-medium fill-[#F2F0EA]"
      >
        SearchEngine
      </text>
    </svg>
  );
}
