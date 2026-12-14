'use client';

import { useState, useRef, useEffect } from 'react';
import { classNames } from '@/lib/utils/format';
import { useDashboardStore, useNotificationStore } from '@/lib/stores/dashboard';
import { useKillSwitch } from '@/lib/hooks/useKillSwitch';
import { Bell, Sun, Moon, Monitor, User, LogOut, AlertTriangle, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui';
import { Badge } from '@/components/ui';
import { Modal } from '@/components/ui';

export function Header() {
  const { theme, setTheme, sidebarOpen, toggleSidebar } = useDashboardStore();
  const { notifications, removeNotification } = useNotificationStore();
  const { status, isActive, trigger, reset, isTriggering, isResetting } = useKillSwitch();
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [showKillSwitchConfirm, setShowKillSwitchConfirm] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const notificationsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleTheme = () => {
    const themes: Array<'light' | 'dark' | 'system'> = ['light', 'dark', 'system'];
    const currentIndex = themes.indexOf(theme);
    setTheme(themes[(currentIndex + 1) % themes.length]);
  };

  const handleKillSwitch = async () => {
    try {
      await trigger({
        triggeredBy: 'user',
        reason: 'manual',
        description: 'Manual kill switch activation from dashboard',
        masterAccountId: 'system',
      });
      setShowKillSwitchConfirm(false);
    } catch (error) {
      console.error('Kill switch failed:', error);
    }
  };

  const handleReset = async () => {
    try {
      await reset('user');
      setShowResetConfirm(false);
    } catch (error) {
      console.error('Reset failed:', error);
    }
  };

  return (
    <header className={classNames(
      'fixed top-0 right-0 h-16 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700 z-30',
      'flex items-center justify-between px-4 md:px-6',
      sidebarOpen ? 'md:ml-64' : 'ml-0'
    )}>
      <div className="flex items-center gap-4">
        <button
          onClick={toggleSidebar}
          className="md:hidden p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
          aria-label="Toggle sidebar"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>

        <div className="hidden md:flex items-center gap-2 bg-gray-100 dark:bg-gray-800 rounded-lg p-1">
          <button
            onClick={toggleTheme}
            className="p-2 rounded-md hover:bg-white dark:hover:bg-gray-700 transition-colors"
            aria-label={`Current theme: ${theme}. Click to change.`}
          >
            {theme === 'light' && <Sun className="w-5 h-5 text-yellow-500" />}
            {theme === 'dark' && <Moon className="w-5 h-5 text-blue-400" />}
            {theme === 'system' && <Monitor className="w-5 h-5 text-gray-500" />}
          </button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Kill Switch */}
        <div className="relative">
          <Button
            variant={isActive ? 'destructive' : 'ghost'}
            size="sm"
            onClick={() => setShowKillSwitchConfirm(true)}
            loading={isTriggering}
            leftIcon={<AlertTriangle className="w-4 h-4" />}
            className="gap-2"
          >
            <span className="hidden sm:inline">Kill Switch</span>
            {isActive && <span className="animate-pulse">ACTIVE</span>}
          </Button>

          {isActive && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowResetConfirm(true)}
              loading={isResetting}
              leftIcon={<RotateCcw className="w-4 h-4" />}
              className="ml-2 text-green-600 hover:text-green-700 hover:bg-green-50"
            >
              Reset
            </Button>
          )}
        </div>

        {/* Notifications */}
        <div className="relative" ref={notificationsRef}>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setNotificationsOpen(!notificationsOpen)}
            className="relative"
          >
            <Bell className="w-5 h-5" />
            {notifications.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center">
                {notifications.length > 9 ? '9+' : notifications.length}
              </span>
            )}
          </Button>

          {notificationsOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-50 animate-slide-in">
              <div className="p-3 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <h3 className="font-medium text-gray-900 dark:text-white">Notifications</h3>
                {notifications.length > 0 && (
                  <button
                    onClick={() => useNotificationStore.getState().clearNotifications()}
                    className="text-xs text-blue-600 hover:text-blue-700"
                  >
                    Clear all
                  </button>
                )}
              </div>
              <div className="max-h-96 overflow-y-auto">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-gray-500 dark:text-gray-400">
                    No notifications
                  </div>
                ) : (
                  notifications.map(notification => (
                    <div
                      key={notification.id}
                      className="p-3 border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 flex items-start gap-3"
                    >
                      <div className={classNames(
                        'w-2 h-2 rounded-full mt-2 flex-shrink-0',
                        notification.type === 'success' && 'bg-green-500',
                        notification.type === 'error' && 'bg-red-500',
                        notification.type === 'warning' && 'bg-yellow-500',
                        notification.type === 'info' && 'bg-blue-500'
                      )} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-900 dark:text-white">{notification.title}</p>
                        {notification.message && (
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{notification.message}</p>
                        )}
                      </div>
                      <button
                        onClick={() => removeNotification(notification.id)}
                        className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Menu */}
        <div className="relative">
          <Button variant="ghost" size="sm" className="gap-2">
            <User className="w-5 h-5" />
            <span className="hidden sm:inline">Admin</span>
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </Button>
        </div>
      </div>

      {/* Kill Switch Confirm Modal */}
      <Modal
        isOpen={showKillSwitchConfirm}
        onClose={() => setShowKillSwitchConfirm(false)}
        title="Activate Kill Switch"
        description="This will immediately halt all mirroring activity"
      >
        <div className="space-y-4">
          <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-red-500 flex-shrink-0" />
              <div>
                <p className="font-medium text-red-900 dark:text-red-100">Kill Switch Activation</p>
                <p className="text-sm text-red-700 dark:text-red-300">
                  This will immediately cancel all pending orders and disable mirroring on all child accounts.
                </p>
              </div>
            </div>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Reason: Manual activation from dashboard
          </p>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setShowKillSwitchConfirm(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleKillSwitch} loading={isTriggering}>
              Activate Kill Switch
            </Button>
          </div>
        </div>
      </Modal>

      {/* Reset Confirm Modal */}
      <Modal
        isOpen={showResetConfirm}
        onClose={() => setShowResetConfirm(false)}
        title="Reset Kill Switch"
        description="This will re-enable mirroring on child accounts"
      >
        <div className="space-y-4">
          <div className="p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
            <div className="flex items-center gap-3">
              <RotateCcw className="w-6 h-6 text-green-500 flex-shrink-0" />
              <div>
                <p className="font-medium text-green-900 dark:text-green-100">Kill Switch Reset</p>
                <p className="text-sm text-green-700 dark:text-green-300">
                  This will re-enable mirroring on all child accounts. Pending orders will remain cancelled.
                </p>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setShowResetConfirm(false)}>
              Cancel
            </Button>
            <Button variant="success" onClick={handleReset} loading={isResetting}>
              Reset Kill Switch
            </Button>
          </div>
        </div>
      </Modal>
    </header>
  );
}