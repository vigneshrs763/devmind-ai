import React from 'react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';

export function LanguageDonutChart({ data }) {
  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative h-48 w-48 shrink-0">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={58}
              outerRadius={80}
              paddingAngle={3}
              dataKey="value"
              stroke="rgba(8,11,20,0.9)"
              strokeWidth={2}
            >
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value) => [`${value}%`, 'Share']}
              contentStyle={{
                backgroundColor: '#101522',
                borderColor: 'rgba(148,163,184,0.18)',
                borderRadius: '12px',
                fontSize: '12px',
                color: '#F8FAFC',
              }}
              itemStyle={{ color: '#E2E8F0' }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-xl font-bold text-white">{data[0]?.value}%</span>
          <span className="text-[11px] text-slate-400">{data[0]?.name}</span>
        </div>
      </div>

      <div className="flex-1 w-full space-y-3">
        {data.map((lang) => (
          <div key={lang.name} className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-2 text-slate-200 font-medium">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: lang.color }}
                />
                {lang.name}
              </span>
              <span className="font-mono text-slate-400">{lang.value}%</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-700"
                style={{ width: `${lang.value}%`, backgroundColor: lang.color }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
