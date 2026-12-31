import React from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';

export function ProductivityBarChart({ data, height = 220 }) {
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }} barGap={6}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.08)" vertical={false} />
          <XAxis
            dataKey="day"
            stroke="#64748B"
            tick={{ fill: '#94A3B8', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            stroke="#64748B"
            tick={{ fill: '#64748B', fontSize: 11 }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            cursor={{ fill: 'rgba(148,163,184,0.05)' }}
            contentStyle={{
              backgroundColor: '#101522',
              borderColor: 'rgba(148,163,184,0.18)',
              borderRadius: '12px',
              fontSize: '12px',
              color: '#F8FAFC',
            }}
          />
          <Bar dataKey="hours" name="Focus hrs" fill="#8B5CF6" radius={[6, 6, 0, 0]} maxBarSize={22} />
          <Bar dataKey="tasks" name="Tasks done" fill="#06B6D4" radius={[6, 6, 0, 0]} maxBarSize={22} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
