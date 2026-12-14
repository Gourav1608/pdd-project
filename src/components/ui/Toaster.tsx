'use client';

import { useNotificationStore } from '@/lib/stores/dashboard';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { classNames } from '@/lib/utils/format';

export function Toaster() {
  const { notifications, removeNotification } = useNotificationStore();

  if (notifications.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 w-80 max-w-[calc(100vw-2rem)]">
      {notifications.map(notification => (
        <Toast
          key={notification.id}
          notification={notification}
          onClose={() => removeNotification(notification.id)}
        />
      ))}
    </div>
  );
}

interface ToastProps {
  notification: {
    id: string;
    type: 'success' | 'error' | 'warning' | 'info';
    title: string;
    message?: string;
    duration?: number;
  };
  onClose: () => void;
}

function Toast({ notification, onClose }: ToastProps) {
  const icons = {
    success: CheckCircle,
    error: AlertCircle,
    warning: AlertTriangle,
    info: Info,
  };

  const Icon = icons[notification.type];

  const typeStyles = {
    success: 'bg-green-50 dark:bg-green-900/30 border-green-200 dark:border-green-800',
    error: 'bg-red-50 dark:bg-red-900/30 border-red-200 dark:border-red-800',
    warning: 'bg-yellow-50 dark:bg-yellow-900/30 border-yellow-200 dark:border-yellow-800',
    info: 'bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-800',
  };

  const textStyles = {
    success: 'text-green-800 dark:text-green-200',
    error: 'text-red-800 dark:text-red-200',
    warning: 'text-yellow-800 dark:text-yellow-200',
    info: 'text-blue-800 dark:text-blue-200',
  };

  return (
    <div
      className={classNames(
        'flex items-start gap-3 p-4 rounded-xl border shadow-lg animate-slide-in',
        typeStyles[notification.type]
      )}
      role="alert"
      aria-live="polite"
    >
      <Icon className={classNames('w-5 h-5 flex-shrink-0 mt-0.5', textStyles[notification.type])} />
      <div className="flex-1 min-w-0">
        <p className={classNames('font-medium text-sm', textStyles[notification.type])}>
          {notification.title}
        </p>
        {notification.message && (
          <p className={classNames('text-sm mt-0.5', textStyles[notification.type]) + '/80'}>
            {notification.message}
          </p>
        )}
      </div>
      <button
        onClick={onClose}
        className={classNames('p-1 rounded-lg transition-colors flex-shrink-0', textStyles[notification.type] + '/60 hover:' + textStyles[notification.type])}
        aria-label="Dismiss"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}