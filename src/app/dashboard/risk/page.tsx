'use client';

import { useState } from 'react';
import { useKillSwitch, useAccounts } from '@/lib/hooks';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui';
import { Button } from '@/components/ui';
import { Badge, StatusBadge } from '@/components/ui';
import { Modal, ConfirmDialog } from '@/components/ui';
import { Input, Textarea } from '@/components/ui';
import { formatCurrency, formatNumber, formatPercent, formatDateTime, classNames } from '@/lib/utils/format';
import {
  Shield,
  AlertTriangle,
  RotateCcw,
  Activity,
  TrendingUp,
  TrendingDown,
  Settings,
  Bell,
  CheckCircle,
  DollarSign,
  XCircle,
  HelpCircle,
} from 'lucide-react';
import type { KillSwitchReason, IAccount } from '@/lib/types';

export default function RiskPage() {
  const { status, isActive, trigger, reset, isTriggering, isResetting } = useKillSwitch();
  const { data: accountsData } = useAccounts();
  const [showTriggerModal, setShowTriggerModal] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [selectedReason, setSelectedReason] = useState<KillSwitchReason>('manual');
  const [customDescription, setCustomDescription] = useState('');

  const reasons: { value: KillSwitchReason; label: string; description: string; icon: React.ReactNode; color: string }[] = [
    {
      value: 'manual',
      label: 'Manual Activation',
      description: 'Manually triggered by operator',
      icon: <Activity className="w-5 h-5" />,
      color: 'blue',
    },
    {
      value: 'slippage_breach',
      label: 'Slippage Breach',
      description: 'Slippage exceeded threshold on one or more accounts',
      icon: <TrendingDown className="w-5 h-5" />,
      color: 'orange',
    },
    {
      value: 'margin_breach',
      label: 'Margin Breach',
      description: 'Account margin fell below safety buffer',
      icon: <AlertTriangle className="w-5 h-5" />,
      color: 'red',
    },
    {
      value: 'max_drawdown',
      label: 'Max Drawdown',
      description: 'Account drawdown exceeded maximum allowed',
      icon: <TrendingDown className="w-5 h-5" />,
      color: 'red',
    },
    {
      value: 'system_error',
      label: 'System Error',
      description: 'Critical system error detected',
      icon: <XCircle className="w-5 h-5" />,
      color: 'purple',
    },
  ];

  const childAccounts = accountsData?.data?.filter((a: IAccount) => a.type === 'child') || [];
  const activeMirroring = childAccounts.filter((a: IAccount) => a.mirrorConfig?.isEnabled && a.status === 'active');
  const totalCapital = childAccounts.reduce((sum: number, a: IAccount) => sum + a.capital, 0);
  const totalMargin = childAccounts.reduce((sum: number, a: IAccount) => sum + a.usedMargin, 0);
  const avgMarginUsage = childAccounts.length > 0
    ? childAccounts.reduce((sum: number, a: IAccount) => sum + (a.usedMargin / (a.availableMargin + a.usedMargin || 1)) * 100, 0) / childAccounts.length
    : 0;

  const handleTrigger = async () => {
    const reason = reasons.find(r => r.value === selectedReason)!;
    await trigger({
      triggeredBy: 'operator',
      reason: selectedReason,
      description: customDescription || reason.description,
      masterAccountId: 'system',
    });
    setShowTriggerModal(false);
    setCustomDescription('');
  };

  const handleReset = async () => {
    await reset('operator');
    setShowResetModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Risk & Kill Switch</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Monitor risk metrics and emergency controls
          </p>
        </div>
      </div>

      {/* Kill Switch Status Card */}
      <Card className={classNames(
        'border-2 transition-all duration-300',
        isActive ? 'border-red-500 bg-red-50 dark:bg-red-900/20' : 'border-green-500 bg-green-50 dark:bg-green-900/20'
      )}>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className={classNames(
                'w-16 h-16 rounded-xl flex items-center justify-center',
                isActive ? 'bg-red-100 dark:bg-red-900/30' : 'bg-green-100 dark:bg-green-900/30'
              )}>
                <Shield className={classNames('w-8 h-8', isActive ? 'text-red-600' : 'text-green-600')} />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                  {isActive ? 'KILL SWITCH ACTIVE' : 'SYSTEM OPERATIONAL'}
                </h2>
                <p className="text-gray-500 dark:text-gray-400 mt-1">
                  {isActive
                    ? `Activated by ${status?.lastTriggeredBy || 'unknown'} at ${formatDateTime(status?.lastTriggeredAt || new Date())}`
                    : 'All mirroring systems are running normally'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              {isActive ? (
                <>
                  <Button
                    variant="outline"
                    onClick={() => setShowResetModal(true)}
                    loading={isResetting}
                    leftIcon={<RotateCcw className="w-4 h-4" />}
                    className="text-green-600 hover:text-green-700 border-green-300 hover:bg-green-50"
                  >
                    Reset Kill Switch
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="destructive"
                    onClick={() => setShowTriggerModal(true)}
                    loading={isTriggering}
                    leftIcon={<AlertTriangle className="w-4 h-4" />}
                    className="text-lg px-6 py-3"
                  >
                    Activate Kill Switch
                  </Button>
                </>
              )}
            </div>
          </div>

          {isActive && status && (
            <div className="mt-6 p-4 bg-red-100 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-red-700 dark:text-red-300">Reason</p>
                  <p className="font-medium capitalize">{status.lastReason?.replace('_', ' ')}</p>
                </div>
                <div>
                  <p className="text-red-700 dark:text:red-300">Triggered By</p>
                  <p className="font-medium">{status.lastTriggeredBy}</p>
                </div>
                <div>
                  <p className="text-red-700 dark:text-red-300">Time</p>
                  <p className="font-medium">{formatDateTime(status.lastTriggeredAt!)}</p>
                </div>
                <div>
                  <p className="text-red-700 dark:text-red-300">Orders Cancelled</p>
                  <p className="font-medium">{status.totalActivations}</p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Risk Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Child Capital</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatCurrency(totalCapital)}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Active Mirroring</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{activeMirroring.length} / {childAccounts.length}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Total Used Margin</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatCurrency(totalMargin)}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-yellow-600" />
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">Avg Margin Usage</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatPercent(avgMarginUsage, 1)}</p>
              </div>
              <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-900/30 flex items-center justify-center">
                <Activity className="w-6 h-6 text-purple-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Risk Configuration */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Kill Switch Trigger */}
        <Card>
          <CardHeader>
            <CardTitle>Kill Switch Triggers</CardTitle>
            <CardDescription>Configure automatic kill switch activation rules</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {reasons.map(reason => (
                <label key={reason.value} className={classNames(
                  'p-4 rounded-lg border-2 cursor-pointer transition-all',
                  selectedReason === reason.value
                    ? `border-${reason.color}-500 bg-${reason.color}-50 dark:bg-${reason.color}-900/20`
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                )}>
                  <input
                    type="radio"
                    name="kill-switch-reason"
                    value={reason.value}
                    checked={selectedReason === reason.value}
                    onChange={e => setSelectedReason(e.target.value as KillSwitchReason)}
                    className="sr-only"
                  />
                  <div className="flex items-center gap-3">
                    <div className={classNames('w-10 h-10 rounded-lg flex items-center justify-center', `bg-${reason.color}-100 dark:bg-${reason.color}-900/30`)}>
                      {reason.icon}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 dark:text-white">{reason.label}</p>
                      <p className="text-sm text-gray-500">{reason.description}</p>
                    </div>
                  </div>
                </label>
              ))}
            </div>
            <Textarea
              label="Custom Description (Optional)"
              placeholder="Additional details for the kill switch log..."
              value={customDescription}
              onChange={e => setCustomDescription(e.target.value)}
              rows={3}
            />
          </CardContent>
        </Card>

        {/* Account Risk Settings */}
        <Card>
          <CardHeader>
            <CardTitle>Account Risk Overview</CardTitle>
            <CardDescription>Current risk settings for all child accounts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-96 overflow-y-auto">
              {childAccounts.length === 0 ? (
                <div className="text-center py-8 text-gray-500">No child accounts configured</div>
              ) : (
                childAccounts.map((account: IAccount) => (
                  <div key={account.accountId} className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                          <span className="text-xs font-medium text-blue-600">C</span>
                        </div>
                        <div>
                          <p className="font-medium">{account.name}</p>
                          <p className="text-xs text-gray-500">{account.accountId} • {account.currency} {formatNumber(account.capital)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <StatusBadge status={account.status} />
                        {account.mirrorConfig?.isEnabled && (
                          <Badge variant="success" size="sm">Mirroring</Badge>
                        )}
                        <div className="text-right text-sm">
                          <p className="font-medium">Max Slippage: {account.riskSettings.maxSlippagePips} pips</p>
                          <p className="text-xs text-gray-500">Margin Buffer: {account.riskSettings.marginBufferPercent}%</p>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Kill Switch History */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Kill Switch History</CardTitle>
          <Button variant="ghost" size="sm" leftIcon={<Activity className="w-4 h-4" />}>
            View All
          </Button>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {status && [
              {
                id: '1',
                triggeredAt: status.lastTriggeredAt!,
                triggeredBy: status.lastTriggeredBy,
                reason: status.lastReason!,
                description: 'Manual kill switch activation from dashboard',
                affectedAccounts: ['CHILD_001', 'CHILD_002'],
                activeOrdersCancelled: 3,
              },
              {
                id: '2',
                triggeredAt: new Date(Date.now() - 86400000 * 2),
                triggeredBy: 'system',
                reason: 'slippage_breach' as KillSwitchReason,
                description: 'Slippage breach on CHILD_001: 5.2 pips > 3 pips max',
                affectedAccounts: ['CHILD_001'],
                activeOrdersCancelled: 1,
              },
            ].map((event, index) => (
              <div key={event.id} className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800/50">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className={classNames(
                      'w-10 h-10 rounded-lg flex items-center justify-center',
                      event.reason === 'manual' ? 'bg-blue-100 dark:bg-blue-900/30' :
                      event.reason.includes('breach') ? 'bg-red-100 dark:bg-red-900/30' :
                      'bg-purple-100 dark:bg-purple-900/30'
                    )}>
                      <Shield className={classNames('w-5 h-5', event.reason === 'manual' ? 'text-blue-600' : 'text-red-600')} />
                    </div>
                    <div>
                      <p className="font-medium capitalize">{event.reason.replace('_', ' ')}</p>
                      <p className="text-sm text-gray-500">{event.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span>By: {event.triggeredBy}</span>
                    <span>{event.affectedAccounts.length} accounts</span>
                    <span>{event.activeOrdersCancelled} orders cancelled</span>
                    <span>{formatDateTime(event.triggeredAt)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Trigger Modal */}
      <Modal
        isOpen={showTriggerModal}
        onClose={() => setShowTriggerModal(false)}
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
          <div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">Reason: {reasons.find(r => r.value === selectedReason)?.label}</p>
            <Input
              label="Description"
              placeholder="Additional details..."
              value={customDescription}
              onChange={e => setCustomDescription(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" onClick={() => setShowTriggerModal(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleTrigger} loading={isTriggering}>
              Activate Kill Switch
            </Button>
          </div>
        </div>
      </Modal>

      {/* Reset Modal */}
      <ConfirmDialog
        isOpen={showResetModal}
        onClose={() => setShowResetModal(false)}
        onConfirm={handleReset}
        title="Reset Kill Switch"
        message="This will re-enable mirroring on all child accounts. Pending orders will remain cancelled. Are you sure?"
        confirmText="Reset Kill Switch"
        variant="primary"
        loading={isResetting}
      />
    </div>
  );
}