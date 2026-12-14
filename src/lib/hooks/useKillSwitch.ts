'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { KillSwitchReason, KillSwitchStatus, IKillSwitchEvent, ApiResponse } from '@/lib/types';
import { killSwitchService } from '@/lib/services/killSwitch';

const KILL_SWITCH_QUERY_KEY = 'killSwitch';

async function fetchKillSwitchStatus(): Promise<KillSwitchStatus> {
  const response = await fetch('/api/kill-switch/status');
  if (!response.ok) throw new Error('Failed to fetch kill switch status');
  const result = await response.json() as ApiResponse<KillSwitchStatus>;
  if (!result.success || !result.data) throw new Error(result.error?.message || 'Invalid kill switch status response');
  return result.data;
}

async function fetchKillSwitchHistory(limit = 50): Promise<IKillSwitchEvent[]> {
  const response = await fetch(`/api/kill-switch/history?limit=${limit}`);
  if (!response.ok) throw new Error('Failed to fetch kill switch history');
  const result = await response.json() as ApiResponse<IKillSwitchEvent[]>;
  if (!result.success) throw new Error(result.error?.message || 'Invalid kill switch history response');
  return result.data || [];
}

async function fetchKillSwitchStats() {
  const response = await fetch('/api/kill-switch/stats');
  if (!response.ok) throw new Error('Failed to fetch kill switch stats');
  return response.json();
}

async function triggerKillSwitch(data: {
  triggeredBy: string;
  reason: KillSwitchReason;
  description: string;
  masterAccountId: string;
}) {
  const response = await fetch('/api/kill-switch/trigger', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to trigger kill switch');
  return response.json();
}

async function resetKillSwitch(resetBy: string) {
  const response = await fetch('/api/kill-switch/reset', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ resetBy }),
  });
  if (!response.ok) throw new Error('Failed to reset kill switch');
  return response.json();
}

export function useKillSwitchStatus() {
  return useQuery({
    queryKey: [KILL_SWITCH_QUERY_KEY, 'status'],
    queryFn: fetchKillSwitchStatus,
    refetchInterval: 5000,
    staleTime: 3000,
  });
}

export function useKillSwitchHistory(limit = 50) {
  return useQuery({
    queryKey: [KILL_SWITCH_QUERY_KEY, 'history', limit],
    queryFn: () => fetchKillSwitchHistory(limit),
    staleTime: 30000,
  });
}

export function useKillSwitchStats() {
  return useQuery({
    queryKey: [KILL_SWITCH_QUERY_KEY, 'stats'],
    queryFn: fetchKillSwitchStats,
    staleTime: 60000,
  });
}

export function useTriggerKillSwitch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: triggerKillSwitch,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [KILL_SWITCH_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
    },
  });
}

export function useResetKillSwitch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: resetKillSwitch,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [KILL_SWITCH_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['accounts'] });
    },
  });
}

export function useKillSwitch() {
  const status = useKillSwitchStatus();
  const trigger = useTriggerKillSwitch();
  const reset = useResetKillSwitch();

  return {
    status: status.data,
    isLoading: status.isLoading,
    isActive: status.data?.active ?? false,
    trigger: trigger.mutateAsync,
    reset: reset.mutateAsync,
    isTriggering: trigger.isPending,
    isResetting: reset.isPending,
  };
}