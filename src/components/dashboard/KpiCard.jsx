import React from 'react';
import {
  FolderGit2,
  GitCommitHorizontal,
  Flame,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { Card } from '../common/Card';
import { AnimatedCounter } from '../common/AnimatedCounter';
import { cn } from '../../utils/cn';

const ICONS = {
  FolderGit2,
  GitCommitHorizontal,
  Flame,
  Sparkles,
};

const ACCENT_STYLES = {
  purple: 'bg-violet-500/15 text-violet-300 border-violet-500/25',
  cyan: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/25',
  amber: 'bg-amber-500/15 text-amber-300 border-amber-500/25',
  emerald: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/25',
};

export function KpiCard({ stat }) {
  const Icon = ICONS[stat.icon] || Sparkles;

  return (
    <Card hover className="relative overflow-hidden group">
      <div className="absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[var(--accent-primary)]/10 blur-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium text-slate-400">{stat.label}</p>
        <div
          className={cn(
            'flex h-9 w-9 items-center justify-center rounded-xl border shrink-0',
            ACCENT_STYLES[stat.accent] || ACCENT_STYLES.purple
          )}
        >
          <Icon className="h-4 w-4" />
        </div>
      </div>

      <div className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-white">
        <AnimatedCounter value={stat.value} suffix={stat.suffix} />
      </div>

      <div className="mt-2.5 flex items-center gap-1.5 text-xs text-emerald-400">
        <TrendingUp className="h-3.5 w-3.5 shrink-0" />
        <span className="truncate">{stat.delta}</span>
      </div>
    </Card>
  );
}
