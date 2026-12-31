import React from 'react';
import { motion } from 'framer-motion';
import { cn } from '../../utils/cn';

const VARIANTS = {
  primary:
    'accent-gradient-bg text-white shadow-glow hover:brightness-110 ring-1 ring-white/20',
  secondary:
    'bg-[#151C2C] text-slate-100 hover:bg-[#1B2438] border border-white/10 hover:border-white/20',
  ghost:
    'bg-transparent text-slate-300 hover:text-white hover:bg-white/[0.06]',
  danger:
    'bg-rose-500/15 text-rose-300 border border-rose-500/30 hover:bg-rose-500/25',
  outline:
    'bg-transparent text-slate-200 border border-[var(--accent-primary)]/40 hover:border-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/10',
};

const SIZES = {
  sm: 'h-8 px-3 text-xs rounded-lg gap-1.5',
  md: 'h-10 px-4 text-sm rounded-xl gap-2',
  lg: 'h-11 px-6 text-sm rounded-xl gap-2',
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className,
  disabled,
  loading = false,
  type = 'button',
  onClick,
  ...rest
}) {
  return (
    <motion.button
      type={type}
      whileTap={{ scale: disabled || loading ? 1 : 0.98 }}
      disabled={disabled || loading}
      onClick={onClick}
      className={cn(
        'inline-flex items-center justify-center font-medium transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/50',
        VARIANTS[variant] || VARIANTS.primary,
        SIZES[size] || SIZES.md,
        className
      )}
      {...rest}
    >
      {loading && (
        <span className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
      )}
      {children}
    </motion.button>
  );
}
