import React from 'react';
import { cn } from '../../utils/cn';

export function BrandLogo({ className, showWordmark = true, size = 'md' }) {
  const sizes = {
    sm: 'h-7 w-7 rounded-lg',
    md: 'h-8 w-8 rounded-xl',
    lg: 'h-10 w-10 rounded-xl',
  };

  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <div
        className={cn(
          'relative flex items-center justify-center accent-gradient-bg shadow-glow ring-1 ring-white/20 shrink-0',
          sizes[size] || sizes.md
        )}
      >
        <svg viewBox="0 0 24 24" className="h-[58%] w-[58%] text-white" fill="none">
          <path
            d="M8 7L3.5 12L8 17"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M16 7L20.5 12L16 17"
            stroke="currentColor"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M13.5 4.5L10.5 19.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      {showWordmark && (
        <span className="font-semibold tracking-tight text-white text-[17px] leading-none">
          DevMind <span className="text-[var(--accent-secondary)] font-bold">AI</span>
        </span>
      )}
    </div>
  );
}
