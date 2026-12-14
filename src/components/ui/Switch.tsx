'use client';

import { forwardRef, InputHTMLAttributes } from 'react';
import { classNames } from '@/lib/utils/format';

interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange'> {
  label?: string;
  description?: string;
  disabled?: boolean;
  onChange?: (checked: boolean) => void;
}

export const Switch = forwardRef<HTMLInputElement, SwitchProps>(
  ({ label, description, disabled = false, className, id, onChange, ...props }, ref) => {
    const switchId = id || label?.toLowerCase().replace(/\s+/g, '-');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (onChange) {
        onChange(e.target.checked);
      }
    };

    return (
      <label className={classNames('flex items-start gap-3 cursor-pointer', disabled && 'opacity-50 cursor-not-allowed', className)}>
        <div className="relative">
          <input
            ref={ref}
            type="checkbox"
            id={switchId}
            disabled={disabled}
            onChange={handleChange}
            className={classNames(
              'peer h-6 w-6 appearance-none rounded-full border-2 transition-colors duration-200',
              'bg-gray-200 border-gray-300 dark:bg-gray-700 dark:border-gray-600',
              'checked:bg-blue-600 checked:border-blue-600',
              'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2',
              'disabled:opacity-50 disabled:cursor-not-allowed'
            )}
            {...props}
          />
          <span className={classNames(
            'absolute inset-0 flex items-center justify-center pointer-events-none',
            'before:content-[""] before:absolute before:h-4 before:w-4 before:rounded-full before:bg-white',
            'before:shadow-lg before:transition-transform before:duration-200',
            'peer-checked:before:translate-x-full'
          )} />
        </div>
        {(label || description) && (
          <div className="mt-1">
            {label && (
              <span className="text-sm font-medium text-gray-900 dark:text-white">
                {label}
              </span>
            )}
            {description && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                {description}
              </p>
            )}
          </div>
        )}
      </label>
    );
  }
);

Switch.displayName = 'Switch';