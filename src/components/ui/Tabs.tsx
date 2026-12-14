'use client';

import { createContext, useContext, useState, ReactNode, useRef, useEffect } from 'react';
import { classNames } from '@/lib/utils/format';

interface TabsContextValue {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  variant: 'line' | 'enclosed' | 'soft';
  orientation: 'horizontal' | 'vertical';
}

const TabsContext = createContext<TabsContextValue | null>(null);

function useTabsContext() {
  const context = useContext(TabsContext);
  if (!context) {
    throw new Error('Tabs components must be used within Tabs.Root');
  }
  return context;
}

interface TabsRootProps {
  defaultValue: string;
  value?: string;
  onChange?: (value: string) => void;
  variant?: 'line' | 'enclosed' | 'soft';
  orientation?: 'horizontal' | 'vertical';
  children: ReactNode;
  className?: string;
}

export function TabsRoot({
  defaultValue,
  value,
  onChange,
  variant = 'line',
  orientation = 'horizontal',
  children,
  className,
}: TabsRootProps) {
  const [activeTab, setActiveTab] = useState(value || defaultValue);
  const controlled = value !== undefined;

  const handleSetActiveTab = (tab: string) => {
    if (!controlled) {
      setActiveTab(tab);
    }
    onChange?.(tab);
  };

  return (
    <TabsContext.Provider value={{ activeTab, setActiveTab: handleSetActiveTab, variant, orientation }}>
      <div className={className} data-orientation={orientation}>
        {children}
      </div>
    </TabsContext.Provider>
  );
}

interface TabsListProps {
  children: ReactNode;
  className?: string;
  'aria-label'?: string;
}

export function TabsList({ children, className, 'aria-label': ariaLabel }: TabsListProps) {
  const { orientation, variant } = useTabsContext();

  const baseStyles = 'inline-flex gap-1';
  const variantStyles = {
    line: 'bg-transparent',
    enclosed: 'bg-gray-100 dark:bg-gray-800 p-1 rounded-lg',
    soft: 'bg-transparent',
  };
  const orientationStyles = {
    horizontal: 'flex-row',
    vertical: 'flex-col',
  };

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={classNames(
        baseStyles,
        variantStyles[variant],
        orientationStyles[orientation],
        className
      )}
    >
      {children}
    </div>
  );
}

interface TabsTriggerProps {
  value: string;
  children: ReactNode;
  disabled?: boolean;
  className?: string;
}

export function TabsTrigger({ value, children, disabled = false, className }: TabsTriggerProps) {
  const { activeTab, setActiveTab, variant, orientation } = useTabsContext();
  const isActive = activeTab === value;
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isActive && triggerRef.current) {
      triggerRef.current.focus();
      triggerRef.current.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
    }
  }, [isActive]);

  const baseStyles = `
    flex items-center justify-center gap-1.5 font-medium text-sm transition-all duration-200
    focus:outline-none focus:ring-2 focus:ring-inset
    disabled:opacity-50 disabled:cursor-not-allowed
    ${orientation === 'horizontal' ? 'px-4 py-2' : 'px-3 py-2 text-left w-full'}
  `;

  const variantStyles = {
    line: isActive
      ? 'text-blue-600 dark:text-blue-400 border-b-2 border-blue-600 dark:border-blue-400'
      : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200',
    enclosed: isActive
      ? 'bg-white dark:bg-gray-700 text-blue-600 dark:text-blue-400 shadow-sm rounded-md'
      : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 rounded-md',
    soft: isActive
      ? 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-md'
      : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-md',
  };

  const focusStyles = {
    line: 'focus:ring-blue-500',
    enclosed: 'focus:ring-blue-500',
    soft: 'focus:ring-blue-500',
  };

  return (
    <button
      ref={triggerRef}
      role="tab"
      aria-selected={isActive}
      aria-controls={`panel-${value}`}
      id={`tab-${value}`}
      tabIndex={isActive ? 0 : -1}
      onClick={() => !disabled && setActiveTab(value)}
      disabled={disabled}
      className={classNames(baseStyles, variantStyles[variant], focusStyles[variant], className)}
    >
      {children}
    </button>
  );
}

interface TabsContentProps {
  value: string;
  children: ReactNode;
  className?: string;
  forceMount?: boolean;
}

export function TabsContent({ value, children, className, forceMount = false }: TabsContentProps) {
  const { activeTab } = useTabsContext();
  const isActive = activeTab === value;

  if (!isActive && !forceMount) return null;

  return (
    <div
      role="tabpanel"
      id={`panel-${value}`}
      aria-labelledby={`tab-${value}`}
      hidden={!isActive}
      className={classNames(
        'animate-fade-in',
        className
      )}
      tabIndex={0}
    >
      {children}
    </div>
  );
}

export const Tabs = Object.assign(TabsRoot, {
  List: TabsList,
  Trigger: TabsTrigger,
  Content: TabsContent,
});