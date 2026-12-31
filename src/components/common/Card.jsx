import React from 'react';
import { cn } from '../../utils/cn';

export function Card({ children, className, hover = false, ...rest }) {
  return (
    <div
      className={cn(
        'glass-card rounded-2xl p-5 transition-all duration-300',
        hover &&
          'hover:border-[var(--accent-primary)]/40 hover:bg-[#192236]/90 hover:shadow-glow hover:-translate-y-0.5',
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
