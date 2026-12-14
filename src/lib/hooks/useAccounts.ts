'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { IAccount, CreateAccountInput, UpdateAccountInput, AccountFilters } from '@/lib/types';
import { accountService } from '@/lib/services/accounts';

const ACCOUNTS_QUERY_KEY = 'accounts';
const ACCOUNT_QUERY_KEY = 'account';

async function fetchAccounts(filters: AccountFilters = {}) {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      params.append(key, String(value));
    }
  });
  const response = await fetch(`/api/accounts?${params.toString()}`);
  if (!response.ok) throw new Error('Failed to fetch accounts');
  return response.json();
}

async function fetchAccount(accountId: string) {
  const response = await fetch(`/api/accounts/${accountId}`);
  if (!response.ok) throw new Error('Failed to fetch account');
  return response.json();
}

async function createAccount(data: CreateAccountInput) {
  const response = await fetch('/api/accounts', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to create account');
  return response.json();
}

async function updateAccount(accountId: string, data: UpdateAccountInput) {
  const response = await fetch(`/api/accounts/${accountId}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to update account');
  return response.json();
}

async function deleteAccount(accountId: string) {
  const response = await fetch(`/api/accounts/${accountId}`, {
    method: 'DELETE',
  });
  if (!response.ok) throw new Error('Failed to delete account');
  return response.json();
}

async function updateAccountBalance(accountId: string, data: {
  balance: number;
  equity: number;
  availableMargin: number;
  usedMargin: number;
}) {
  const response = await fetch(`/api/accounts/${accountId}/balance`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  if (!response.ok) throw new Error('Failed to update balance');
  return response.json();
}

export function useAccounts(filters: AccountFilters = {}) {
  return useQuery({
    queryKey: [ACCOUNTS_QUERY_KEY, filters],
    queryFn: () => fetchAccounts(filters),
    staleTime: 30000,
    refetchInterval: 60000,
  });
}

export function useAccount(accountId: string) {
  return useQuery({
    queryKey: [ACCOUNT_QUERY_KEY, accountId],
    queryFn: () => fetchAccount(accountId),
    enabled: !!accountId,
    staleTime: 30000,
    refetchInterval: 30000,
  });
}

export function useCreateAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createAccount,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ACCOUNTS_QUERY_KEY] });
    },
  });
}

export function useUpdateAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ accountId, data }: { accountId: string; data: UpdateAccountInput }) =>
      updateAccount(accountId, data),
    onSuccess: (_, { accountId }) => {
      queryClient.invalidateQueries({ queryKey: [ACCOUNTS_QUERY_KEY] });
      queryClient.invalidateQueries({ queryKey: [ACCOUNT_QUERY_KEY, accountId] });
    },
  });
}

export function useDeleteAccount() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteAccount,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [ACCOUNTS_QUERY_KEY] });
    },
  });
}

export function useUpdateAccountBalance() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ accountId, data }: { accountId: string; data: {
      balance: number;
      equity: number;
      availableMargin: number;
      usedMargin: number;
    } }) => updateAccountBalance(accountId, data),
    onSuccess: (_, { accountId }) => {
      queryClient.invalidateQueries({ queryKey: [ACCOUNT_QUERY_KEY, accountId] });
      queryClient.invalidateQueries({ queryKey: [ACCOUNTS_QUERY_KEY] });
    },
  });
}

export function useMasterAccounts() {
  return useQuery({
    queryKey: ['masterAccounts'],
    queryFn: async () => {
      const response = await fetch('/api/accounts?type=master&status=active');
      if (!response.ok) throw new Error('Failed to fetch master accounts');
      return response.json();
    },
    staleTime: 60000,
  });
}

export function useChildAccounts() {
  return useQuery({
    queryKey: ['childAccounts'],
    queryFn: async () => {
      const response = await fetch('/api/accounts?type=child&status=active');
      if (!response.ok) throw new Error('Failed to fetch child accounts');
      return response.json();
    },
    staleTime: 60000,
  });
}