import React, { useState } from 'react';
import { cn } from '../../utils/cn';

const LEVEL_COLORS = [
  'bg-[#1B2336]',
  'bg-violet-900/80',
  'bg-violet-700/85',
  'bg-violet-500',
  'bg-cyan-400',
];

const DAYS = ['Mon', '', 'Wed', '', 'Fri', '', ''];

export function ContributionHeatmap({ matrix, compact = false }) {
  const [hovered, setHovered] = useState(null);

  return (
    <div className="space-y-3">
      <div className="overflow-x-auto scrollbar-thin pb-1">
        <div className="inline-flex gap-1.5 items-start min-w-max">
          {!compact && (
            <div className="flex flex-col gap-1 pr-1.5 text-[10px] text-slate-500 font-mono select-none">
              {DAYS.map((day, idx) => (
                <div key={idx} className="h-3 leading-3 flex items-center">
                  {day}
                </div>
              ))}
            </div>
          )}
          <div className="flex gap-1">
            {matrix.map((weekCol, wIdx) => (
              <div key={wIdx} className="flex flex-col gap-1">
                {weekCol.map((cell) => (
                  <button
                    key={`${wIdx}-${cell.day}`}
                    type="button"
                    onMouseEnter={() => setHovered(cell)}
                    onMouseLeave={() => setHovered(null)}
                    aria-label={`${cell.count} contributions`}
                    className={cn(
                      'rounded-[3px] transition-all duration-150 hover:ring-1 hover:ring-white/60 hover:scale-110',
                      compact ? 'h-2.5 w-2.5' : 'h-3 w-3',
                      LEVEL_COLORS[cell.level] || LEVEL_COLORS[0]
                    )}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-400">
        <div className="min-h-[18px] font-mono">
          {hovered ? (
            <span>
              <span className="text-white font-medium">{hovered.count} event(s)</span>{' '}
              {hovered.date ? `on ${hovered.date}` : `in week ${hovered.week + 1}`}
            </span>
          ) : (
            <span>Hover any cell to inspect activity</span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-slate-500">Less</span>
          {LEVEL_COLORS.map((cls, idx) => (
            <span key={idx} className={cn('h-2.5 w-2.5 rounded-[2px]', cls)} />
          ))}
          <span className="text-slate-500">More</span>
        </div>
      </div>
    </div>
  );
}
