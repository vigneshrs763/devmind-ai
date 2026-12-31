import React from 'react';
import { useAnimatedCounter } from '../../hooks/useAnimatedCounter';

export function AnimatedCounter({ value, suffix = '', prefix = '', duration = 850 }) {
  const count = useAnimatedCounter(value, duration);
  return (
    <span>
      {prefix}
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}
