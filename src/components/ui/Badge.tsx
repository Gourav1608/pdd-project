'use client';

import { forwardRef, HTMLAttributes } from 'react';
import { classNames } from '@/lib/utils/format';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  size?: 'sm' | 'md' | 'lg';
  dot?: boolean;
  dotColor?: string;
}

export const Badge = forwardRef<HTMLSpanElement, BadgeProps>(
  ({ children, variant = 'default', size = 'md', dot = false, dotColor, className, ...props }, ref) => {
    const variantStyles = {
      default: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
      success: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
      warning: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
      danger: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
      info: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      neutral: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-300',
    };

    const sizeStyles = {
      sm: 'px-2 py-0.5 text-xs',
      md: 'px-2.5 py-1 text-sm',
      lg: 'px-3 py-1.5 text-base',
    };

    return (
      <span
        ref={ref}
        className={classNames(
          'inline-flex items-center gap-1.5 font-medium rounded-full',
          variantStyles[variant],
          sizeStyles[size],
          className
        )}
        {...props}
      >
        {dot && (
          <span
            className={classNames('w-1.5 h-1.5 rounded-full', size === 'sm' && 'w-1 h-1', size === 'lg' && 'w-2 h-2')}
            style={{ backgroundColor: dotColor || 'currentColor' }}
          />
        )}
        {children}
      </span>
    );
  }
);

Badge.displayName = 'Badge';

export const StatusBadge = ({ status }: { status: string }) => {
  const statusConfig: Record<string, { variant: BadgeProps['variant']; label: string; dot: boolean }> = {
    active: { variant: 'success', label: 'Active', dot: true },
    disabled: { variant: 'neutral', label: 'Disabled', dot: false },
    pending: { variant: 'warning', label: 'Pending', dot: true },
    error: { variant: 'danger', label: 'Error', dot: false },
    filled: { variant: 'success', label: 'Filled', dot: false },
    rejected: { variant: 'danger', label: 'Rejected', dot: false },
    cancelled: { variant: 'neutral', label: 'Cancelled', dot: false },
    skipped_margin: { variant: 'warning', label: 'Skipped (Margin)', dot: false },
    skipped_slippage: { variant: 'warning', label: 'Skipped (Slippage)', dot: false },
    live: { variant: 'danger', label: 'Live', dot: true },
    simulation: { variant: 'info', label: 'Simulation', dot: true },
  };

  const config = statusConfig[status] || { variant: 'default', label: status, dot: false };

  return <Badge variant={config.variant} dot={config.dot}>{config.label}</Badge>;
};