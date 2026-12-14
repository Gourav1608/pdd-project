'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui';
import { Input, Select } from '@/components/ui';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui';
import { orderSchema, type OrderInput } from '@/lib/utils/validation';
import { useMasterAccounts, useChildAccounts } from '@/lib/hooks/useAccounts';
import { mirroringService } from '@/lib/services/mirroring';
import { simulateMirroring } from '@/lib/utils/sizing';
import { useSimulationStore } from '@/lib/stores/dashboard';
import { Loader2, Play, Zap } from 'lucide-react';

interface OrderFormProps {
  onSubmit: (data: OrderInput) => Promise<void>;
  onCancel: () => void;
  loading?: boolean;
  defaultMode?: 'live' | 'simulation';
}

export function OrderForm({
  onSubmit,
  onCancel,
  loading = false,
  defaultMode = 'simulation',
}: OrderFormProps) {
  const { data: masterAccounts } = useMasterAccounts();
  const { data: childAccounts } = useChildAccounts();
  const { runSimulation, isRunning, lastResult } = useSimulationStore();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<OrderInput>({
    resolver: zodResolver(orderSchema as any),
    defaultValues: {
      masterAccountId: '',
      symbol: '',
      side: 'buy',
      type: 'market',
      quantity: 1,
      price: 0,
      mirrorMode: defaultMode,
    },
  });

  const mirrorMode = watch('mirrorMode');
  const selectedMasterAccount = watch('masterAccountId');
  const masterAccount = masterAccounts?.data?.find((a: { accountId: string }) => a.accountId === selectedMasterAccount);

  const handleSimulate = async () => {
    const formData = watch();
    if (!formData.masterAccountId || !formData.symbol || !formData.quantity || !formData.price) {
      alert('Please fill in all required fields first');
      return;
    }

    try {
      await runSimulation(formData);
    } catch (error) {
      console.error('Simulation failed:', error);
    }
  };

  const handleSubmitForm = async (data: OrderInput) => {
    if (mirrorMode === 'live') {
      const confirm = window.confirm(
        '⚠️ You are about to place a LIVE order that will be mirrored to child accounts. This will execute real trades. Continue?'
      );
      if (!confirm) return;
    }
    await onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit(handleSubmitForm)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>New Mirror Order</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select
              label="Master Account"
              options={masterAccounts?.data?.map((a: { accountId: string; name: string; currency: string; capital: number }) => ({
                value: a.accountId,
                label: `${a.name} (${a.accountId}) - ${a.currency} ${a.capital.toLocaleString()}`,
              })) || []}
              placeholder="Select master account"
              {...register('masterAccountId')}
              error={errors.masterAccountId?.message}
            />
            <Select
              label="Symbol"
              options={[
                { value: 'EURUSD', label: 'EURUSD' },
                { value: 'GBPUSD', label: 'GBPUSD' },
                { value: 'USDJPY', label: 'USDJPY' },
                { value: 'XAUUSD', label: 'XAUUSD (Gold)' },
                { value: 'BTCUSD', label: 'BTCUSD' },
                { value: 'ETHUSD', label: 'ETHUSD' },
              ]}
              placeholder="Select symbol"
              {...register('symbol')}
              error={errors.symbol?.message}
            />
            <Select
              label="Side"
              options={[
                { value: 'buy', label: 'Buy' },
                { value: 'sell', label: 'Sell' },
              ]}
              {...register('side')}
              error={errors.side?.message}
            />
            <Select
              label="Order Type"
              options={[
                { value: 'market', label: 'Market' },
                { value: 'limit', label: 'Limit' },
                { value: 'stop', label: 'Stop' },
              ]}
              {...register('type')}
              error={errors.type?.message}
            />
            <Input
              label="Quantity (Lots)"
              type="number"
              step="0.01"
              min="0.01"
              {...register('quantity', { valueAsNumber: true })}
              error={errors.quantity?.message}
            />
            <Input
              label="Price"
              type="number"
              step="0.00001"
              min="0"
              {...register('price', { valueAsNumber: true })}
              error={errors.price?.message}
              helperText={watch('type') === 'market' ? 'Current market price (for simulation)' : 'Limit/Stop price'}
            />
          </div>

          <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value="simulation"
                {...register('mirrorMode')}
                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
              />
              <span className="flex items-center gap-2">
                <Play className="w-4 h-4 text-green-600" />
                <span className="font-medium">Simulation</span>
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="radio"
                value="live"
                {...register('mirrorMode')}
                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-blue-500"
              />
              <span className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-red-600" />
                <span className="font-medium text-red-600">Live</span>
              </span>
            </label>
          </div>

          {masterAccount && mirrorMode === 'simulation' && (
            <Button
              type="button"
              variant="outline"
              onClick={handleSimulate}
              loading={isRunning}
              leftIcon={<Loader2 className="w-4 h-4" />}
            >
              Run Simulation
            </Button>
          )}

          {lastResult && (
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-3">Simulation Results</h4>
              <pre className="text-sm text-blue-800 dark:text-blue-200 overflow-auto max-h-64">
                {JSON.stringify(lastResult, null, 2)}
              </pre>
            </div>
          )}
        </CardContent>
        <CardFooter className="border-t border-gray-200 dark:border-gray-700">
          <div className="w-full flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting || loading}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting || loading}>
              {mirrorMode === 'live' ? 'Execute Live Order' : 'Submit Simulation'}
            </Button>
          </div>
        </CardFooter>
      </Card>
    </form>
  );
}