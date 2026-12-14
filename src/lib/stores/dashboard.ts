import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DashboardMetrics, IAccount, MirrorMode } from '@/lib/types';

interface DashboardState {
  // UI State
  sidebarOpen: boolean;
  theme: 'light' | 'dark' | 'system';
  selectedMasterAccount: string | null;
  mirrorMode: MirrorMode;
  autoRefresh: boolean;
  refreshInterval: number;

  // Data State
  metrics: DashboardMetrics | null;
  lastUpdated: Date | null;

  // Actions
  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setSelectedMasterAccount: (accountId: string | null) => void;
  setMirrorMode: (mode: MirrorMode) => void;
  setAutoRefresh: (enabled: boolean) => void;
  setRefreshInterval: (interval: number) => void;
  updateMetrics: (metrics: Partial<DashboardMetrics>) => void;
  setMetrics: (metrics: DashboardMetrics) => void;
}

export const useDashboardStore = create<DashboardState>()(
  persist(
    (set, get) => ({
      // Initial state
      sidebarOpen: true,
      theme: 'system',
      selectedMasterAccount: null,
      mirrorMode: 'simulation',
      autoRefresh: true,
      refreshInterval: 30000,
      metrics: null,
      lastUpdated: null,

      // Actions
      toggleSidebar: () => set(state => ({ sidebarOpen: !state.sidebarOpen })),
      setSidebarOpen: (open: boolean) => set({ sidebarOpen: open }),
      setTheme: (theme: 'light' | 'dark' | 'system') => set({ theme }),
      setSelectedMasterAccount: (accountId: string | null) => set({ selectedMasterAccount: accountId }),
      setMirrorMode: (mode: MirrorMode) => set({ mirrorMode: mode }),
      setAutoRefresh: (enabled: boolean) => set({ autoRefresh: enabled }),
      setRefreshInterval: (interval: number) => set({ refreshInterval: interval }),
      updateMetrics: (metrics: Partial<DashboardMetrics>) =>
        set(state => ({
          metrics: state.metrics ? { ...state.metrics, ...metrics } : metrics as DashboardMetrics,
          lastUpdated: new Date(),
        })),
      setMetrics: (metrics: DashboardMetrics) =>
        set({ metrics, lastUpdated: new Date() }),
    }),
    {
      name: 'omni-sync-dashboard',
      partialize: (state) => ({
        theme: state.theme,
        mirrorMode: state.mirrorMode,
        autoRefresh: state.autoRefresh,
        refreshInterval: state.refreshInterval,
        selectedMasterAccount: state.selectedMasterAccount,
      }),
    }
  )
);

interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message?: string;
  duration?: number;
}

interface NotificationState {
  notifications: Notification[];
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  removeNotification: (id: string) => void;
  clearNotifications: () => void;
}

export const useNotificationStore = create<NotificationState>()(
  (set) => ({
    notifications: [],
    addNotification: (notification) =>
      set(state => ({
        notifications: [
          ...state.notifications,
          { ...notification, id: Math.random().toString(36).substr(2, 9) },
        ],
      })),
    removeNotification: (id) =>
      set(state => ({
        notifications: state.notifications.filter(n => n.id !== id),
      })),
    clearNotifications: () => set({ notifications: [] }),
  })
);

interface SimulationState {
  isRunning: boolean;
  lastResult: unknown;
  runSimulation: (params: unknown) => Promise<void>;
  clearResult: () => void;
}

export const useSimulationStore = create<SimulationState>()(
  (set) => ({
    isRunning: false,
    lastResult: null,
    runSimulation: async (params) => {
      set({ isRunning: true });
      try {
        // Simulation logic will be called via API
        const response = await fetch('/api/orders/simulate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(params),
        });
        const result = await response.json();
        set({ lastResult: result, isRunning: false });
      } catch (error) {
        set({ isRunning: false });
        throw error;
      }
    },
    clearResult: () => set({ lastResult: null }),
  })
);