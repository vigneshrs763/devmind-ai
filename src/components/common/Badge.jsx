import React from 'react';
import { cn } from '../../utils/cn';

const TONES = {
  purple: 'bg-violet-500/15 text-violet-300 border-violet-500/25',
  cyan: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/25',
  emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25',
  amber: 'bg-amber-500/15 text-amber-300 border-amber-500/25',
  rose: 'bg-rose-500/15 text-rose-300 border-rose-500/25',
  slate: 'bg-white/[0.06] text-slate-300 border-white/10',
};

export function Badge({ children, tone = 'slate', className }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium tracking-wide whitespace-nowrap',
        TONES[tone] || TONES.slate,
        className
      )}
    >
      {children}
    </span>
  );
}
