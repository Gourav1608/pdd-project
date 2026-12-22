'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { IOrder, OrderStatus, MasterOrderInput, ChildOrderResult, SimulationResult } from '@/lib/types';
import { mirroringService } from '@/lib/services/mirroring';

const ORDERS_QUERY_KEY = 'orders';
const ORDER_QUERY_KEY = 'order';

async function fetchOrders(params: {
  masterAccountId?: string;
  childAccountId?: string;
  status?: OrderStatus;
  mirrorMode?: 'live' | 'simulation';
  page?: number;
  limit?: number;
} = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      searchParams.append(key, String(value));
    }
  });
  const response = await fetch(`/api/orders?${searchParams.toString()}`);
  if (!response.ok) throw new Error('Failed to fetch orders');
  return response.json();
}

async function fetchOrder(orderId: string) {
  const response = await fetch(`/api/orders/${orderId}`);
  if (!response.ok) throw new Error('Failed to fetch order');
  return response.json();
}

async function processMasterOrder(input: MasterOrderInput) {
  const response = await fetch('/api/orders/mirror', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!response.ok) throw new Error('Failed to process order');
  return response.json();
}

async function simulateOrder(input: MasterOrderInput): Promise<SimulationResult> {
  const response = await fetch('/api/orders/simulate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  });
  if (!response.ok) throw new Error('Failed to simulate order');
  return response.json();
}

export function useOrders(params: {
  masterAccountId?: string;
  childAccountId?: string;
  status?: OrderStatus;
  mirrorMode?: 'live' | 'simulation';
  page?: number;
  limit?: number;
} = {}, enabled = true) {
  return useQuery({
    enabled,
    queryKey: [ORDERS_QUERY_KEY, params],
    queryFn: () => fetchOrders(params),
    staleTime: 10000,
    refetchInterval: 15000,
  });
}

export function useOrder(orderId: string) {
  return useQuery({
    queryKey: [ORDER_QUERY_KEY, orderId],
    queryFn: () => fetchOrder(orderId),
    enabled: !!orderId,
    staleTime: 10000,
  });
}

export function useProcessOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: processMasterOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ORDERS_QUERY_KEY] });
    },
  });
}

export function useSimulateOrder() {
  return useMutation({
    mutationFn: simulateOrder,
  });
}

export function usePendingOrders() {
  return useQuery({
    queryKey: ['pendingOrders'],
    queryFn: async () => {
      const response = await fetch('/api/orders?status=pending');
      if (!response.ok) throw new Error('Failed to fetch pending orders');
      return response.json();
    },
    refetchInterval: 5000,
  });
}

export function useAccountOrders(accountId: string, limit = 50) {
  return useQuery({
    queryKey: ['accountOrders', accountId, limit],
    queryFn: async () => {
      const response = await fetch(`/api/orders?masterAccountId=${accountId}&limit=${limit}`);
      if (!response.ok) throw new Error('Failed to fetch account orders');
      return response.json();
    },
    enabled: !!accountId,
    staleTime: 15000,
    refetchInterval: 30000,
  });
}