'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui';
import { Input, Select, Textarea } from '@/components/ui';
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from '@/components/ui';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui';
import { Badge } from '@/components/ui';
import { createAccountSchema, updateAccountSchema, type CreateAccountInput, type UpdateAccountInput } from '@/lib/utils/validation';
import type { AccountType, AccountStatus } from '@/lib/types';
import { Loader2 } from 'lucide-react';

interface AccountFormProps {
  initialData?: Partial<CreateAccountInput>;
  onSubmit: (data: CreateAccountInput | UpdateAccountInput) => Promise<void>;
  onCancel: () => void;
  isEditing?: boolean;
  loading?: boolean;
}

export function AccountForm({
  initialData,
  onSubmit,
  onCancel,
  isEditing = false,
  loading = false,
}: AccountFormProps) {
  const isCreate = !isEditing;
  const schema = isCreate ? createAccountSchema : updateAccountSchema;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<CreateAccountInput | UpdateAccountInput>({
    resolver: zodResolver(schema as any),
    mode: 'onChange',
    defaultValues: {
      type: 'child',
      broker: '',
      brokerAccountId: '',
      capital: 10000,
      leverage: 100,
      currency: 'USD',
      apiCredentials: {
        apiKey: '',
        apiSecret: '',
        server: '',
      },
      riskSettings: {
        maxSlippagePips: 3,
        minLotSize: 0.01,
        lotStep: 0.01,
        marginBufferPercent: 10,
      },
      mirrorConfig: {
        isEnabled: true,
        capitalRatio: 100,
        useFixedLot: false,
        maxPositions: 100,
      },
      ...initialData,
    },
  });

  const accountType = watch('type');
  const useFixedLot = watch('mirrorConfig.useFixedLot');
  const mirrorEnabled = watch('mirrorConfig.isEnabled');

  const formErrors = errors as any;

  const handleSubmitForm = async (data: CreateAccountInput | UpdateAccountInput) => {
    await onSubmit(data);
  };

  return (
    <form onSubmit={handleSubmit(handleSubmitForm)} className="space-y-6">
      <Tabs defaultValue="basic" className="w-full">
        <TabsList className="mb-6">
          <TabsTrigger value="basic">Basic Info</TabsTrigger>
          <TabsTrigger value="credentials">API Credentials</TabsTrigger>
          <TabsTrigger value="risk">Risk Settings</TabsTrigger>
          {accountType === 'child' && <TabsTrigger value="mirror">Mirror Config</TabsTrigger>}
        </TabsList>

        <TabsContent value="basic" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Account ID"
              placeholder="e.g., MASTER_001"
              {...register('accountId')}
              error={formErrors.accountId?.message}
              disabled={isEditing}
              helperText="Unique identifier (uppercase, numbers, underscores only)"
            />
            <Input
              label="Name"
              placeholder="e.g., Main Trading Account"
              {...register('name')}
              error={formErrors.name?.message}
            />
            <Select
              label="Account Type"
              options={[
                { value: 'master', label: 'Master Account' },
                { value: 'child', label: 'Child Account' },
              ]}
              {...register('type')}
              error={formErrors.type?.message}
              disabled={isEditing}
            />
            <Select
              label="Status"
              options={[
                { value: 'active', label: 'Active' },
                { value: 'disabled', label: 'Disabled' },
                { value: 'pending', label: 'Pending' },
                { value: 'error', label: 'Error' },
              ]}
              {...register('status')}
              error={formErrors.status?.message}
              disabled={isCreate}
            />
            <Input
              label="Broker"
              placeholder="e.g., IC Markets, Pepperstone"
              {...register('broker')}
              error={formErrors.broker?.message}
            />
            <Input
              label="Broker Account ID"
              placeholder="Broker's account number"
              {...register('brokerAccountId')}
              error={formErrors.brokerAccountId?.message}
            />
            <Input
              label="Capital"
              type="number"
              step="0.01"
              min="0"
              {...register('capital', { valueAsNumber: true })}
              error={formErrors.capital?.message}
              helperText="Total account capital/balance"
            />
            <Input
              label="Leverage"
              type="number"
              step="1"
              min="1"
              max="1000"
              {...register('leverage', { valueAsNumber: true })}
              error={formErrors.leverage?.message}
            />
            <Select
              label="Currency"
              options={[
                { value: 'USD', label: 'USD' },
                { value: 'EUR', label: 'EUR' },
                { value: 'GBP', label: 'GBP' },
                { value: 'JPY', label: 'JPY' },
                { value: 'AUD', label: 'AUD' },
                { value: 'CAD', label: 'CAD' },
                { value: 'CHF', label: 'CHF' },
              ]}
              {...register('currency')}
              error={formErrors.currency?.message}
            />
          </div>
        </TabsContent>

        <TabsContent value="credentials" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="API Key"
              type="password"
              placeholder="Enter API key"
              {...register('apiCredentials.apiKey')}
              error={formErrors.apiCredentials?.apiKey?.message}
              helperText="Your broker API key"
            />
            <Input
              label="API Secret"
              type="password"
              placeholder="Enter API secret"
              {...register('apiCredentials.apiSecret')}
              error={formErrors.apiCredentials?.apiSecret?.message}
              helperText="Your broker API secret"
            />
            <Input
              label="Server (Optional)"
              placeholder="e.g., ICMarkets-Demo"
              {...register('apiCredentials.server')}
              error={formErrors.apiCredentials?.server?.message}
              helperText="Broker server name if required"
            />
          </div>
        </TabsContent>

        <TabsContent value="risk" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Max Slippage (pips)"
              type="number"
              step="0.1"
              min="0"
              max="100"
              {...register('riskSettings.maxSlippagePips', { valueAsNumber: true })}
              error={formErrors.riskSettings?.maxSlippagePips?.message}
              helperText="Maximum allowed slippage in pips"
            />
            <Input
              label="Min Lot Size"
              type="number"
              step="0.01"
              min="0.01"
              max="10"
              {...register('riskSettings.minLotSize', { valueAsNumber: true })}
              error={formErrors.riskSettings?.minLotSize?.message}
            />
            <Input
              label="Lot Step"
              type="number"
              step="0.01"
              min="0.01"
              max="1"
              {...register('riskSettings.lotStep', { valueAsNumber: true })}
              error={formErrors.riskSettings?.lotStep?.message}
            />
            <Input
              label="Margin Buffer (%)"
              type="number"
              step="1"
              min="0"
              max="100"
              {...register('riskSettings.marginBufferPercent', { valueAsNumber: true })}
              error={formErrors.riskSettings?.marginBufferPercent?.message}
              helperText="Extra margin buffer percentage"
            />
            <Input
              label="Max Drawdown (%)"
              type="number"
              step="1"
              min="0"
              max="100"
              {...register('riskSettings.maxDrawdownPercent', { valueAsNumber: true })}
              error={formErrors.riskSettings?.maxDrawdownPercent?.message}
              helperText="Optional: Maximum drawdown before alert"
            />
            <Input
              label="Daily Loss Limit"
              type="number"
              step="0.01"
              min="0"
              {...register('riskSettings.dailyLossLimit', { valueAsNumber: true })}
              error={formErrors.riskSettings?.dailyLossLimit?.message}
              helperText="Optional: Daily loss limit in account currency"
            />
          </div>
        </TabsContent>

        {accountType === 'child' && (
          <TabsContent value="mirror" className="space-y-4">
            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  {...register('mirrorConfig.isEnabled')}
                  className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Enable Mirroring
                </span>
              </label>
              {mirrorEnabled && (
                <Badge variant="success" size="sm">Active</Badge>
              )}
            </div>

            {mirrorEnabled && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    label="Capital Ratio (%)"
                    type="number"
                    step="1"
                    min="0"
                    max="100"
                    {...register('mirrorConfig.capitalRatio', { valueAsNumber: true })}
                    error={formErrors.mirrorConfig?.capitalRatio?.message}
                    helperText="Percentage of master capital to mirror"
                  />
                  <Input
                    label="Max Positions"
                    type="number"
                    step="1"
                    min="1"
                    max="1000"
                    {...register('mirrorConfig.maxPositions', { valueAsNumber: true })}
                    error={formErrors.mirrorConfig?.maxPositions?.message}
                  />
                </div>

                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      {...register('mirrorConfig.useFixedLot')}
                      className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                      Use Fixed Lot Size
                    </span>
                  </label>
                </div>

                {useFixedLot && (
                  <Input
                    label="Fixed Lot Size"
                    type="number"
                    step="0.01"
                    min="0.01"
                    {...register('mirrorConfig.fixedLotSize', { valueAsNumber: true })}
                    error={formErrors.mirrorConfig?.fixedLotSize?.message}
                    helperText="Fixed lot size for all mirrored trades"
                  />
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Textarea
                    label="Allowed Symbols (one per line)"
                    placeholder="EURUSD&#10;GBPUSD&#10;XAUUSD"
                    {...register('mirrorConfig.allowedSymbols', {
                      setValueAs: (value: string) => value.split('\n').map(s => s.trim().toUpperCase()).filter(Boolean),
                    })}
                    error={formErrors.mirrorConfig?.allowedSymbols?.message}
                    helperText="Leave empty to allow all symbols"
                  />
                  <Textarea
                    label="Blocked Symbols (one per line)"
                    placeholder="BTCUSD&#10;ETHUSD"
                    {...register('mirrorConfig.blockedSymbols', {
                      setValueAs: (value: string) => value.split('\n').map(s => s.trim().toUpperCase()).filter(Boolean),
                    })}
                    error={formErrors.mirrorConfig?.blockedSymbols?.message}
                    helperText="Symbols to exclude from mirroring"
                  />
                </div>
              </div>
            )}
          </TabsContent>
        )}
      </Tabs>

      <CardFooter className="border-t border-gray-200 dark:border-gray-700">
        <div className="w-full flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={onCancel} disabled={isSubmitting || loading}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting || loading}>
            {isCreate ? 'Create Account' : 'Update Account'}
          </Button>
        </div>
      </CardFooter>
    </form>
  );
}