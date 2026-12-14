'use client';

import { useDashboardStore, useNotificationStore } from '@/lib/stores/dashboard';
import { useAccounts } from '@/lib/hooks/useAccounts';
import { useOrders } from '@/lib/hooks/useOrders';
import { useKillSwitch } from '@/lib/hooks/useKillSwitch';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import { Badge, StatusBadge } from '@/components/ui';
import { EquityChart } from '@/components/charts';
import { VolumeChart } from '@/components/charts';
import { PnLDistributionChart } from '@/components/charts';
import { Button } from '@/components/ui';
import { formatCurrency, formatNumber, formatPercent, classNames } from '@/lib/utils/format';
import {
  Users,
  ShoppingCart,
  TrendingUp,
  AlertTriangle,
  DollarSign,
  Zap,
  Shield,
  Activity,
} from 'lucide-react';
import type { IAccount, IOrder } from '@/lib/types';

export default function DashboardPage() {
  const { data: accountsData, isLoading: accountsLoading } = useAccounts();
  const { data: ordersData, isLoading: ordersLoading } = useOrders({ limit: 10 });
  const { status, isActive } = useKillSwitch();
  const { addNotification } = useNotificationStore();

  // Calculate metrics
  const masterAccounts = accountsData?.data?.filter((a: IAccount) => a.type === 'master') || [];
  const childAccounts = accountsData?.data?.filter((a: IAccount) => a.type === 'child') || [];
  const activeChildren = childAccounts.filter((a: IAccount) => a.status === 'active' && a.mirrorConfig?.isEnabled);

  const totalCapital = masterAccounts.reduce((sum: number, a: IAccount) => sum + a.capital, 0);
  const totalChildCapital = childAccounts.reduce((sum: number, a: IAccount) => sum + a.capital, 0);

  const recentOrders = ordersData?.data || [];
  const pendingOrders = recentOrders.filter((o: IOrder) => o.status === 'pending').length;
  const filledToday = recentOrders.filter((o: IOrder) => o.status === 'filled' && new Date(o.filledAt || o.metadata.createdAt) > new Date(Date.now() - 86400000)).length;
  const rejectedToday = recentOrders.filter((o: IOrder) => ['rejected', 'skipped_margin', 'skipped_slippage'].includes(o.status) && new Date(o.metadata.createdAt) > new Date(Date.now() - 86400000)).length;

  // Mock trade data for charts (in production, fetch from API)
  // Deterministic demo values keep server rendering and browser hydration consistent.
  const demoAnchor = Math.floor(Date.now() / 86_400_000) * 86_400_000;
  const mockTrades = Array.from({ length: 50 }, (_, i) => ({
    _id: `trade-${i}`,
    orderId: `order-${i}`,
    accountId: childAccounts[0]?.accountId || 'CHILD_001',
    accountType: 'child' as const,
    symbol: ['EURUSD', 'GBPUSD', 'XAUUSD', 'BTCUSD'][i % 4],
    side: ['buy', 'sell'][i % 2] as 'buy' | 'sell',
    quantity: 0.1 + (i % 10) / 10,
    price: 1.08 + (i % 5) * 0.004,
    commission: 7,
    swap: 0,
    pnl: ((i % 9) - 4) * 40,
    executedAt: new Date(demoAnchor - i * 3600000),
    metadata: {},
  }));

  const stats = [
    {
      name: 'Master Accounts',
      value: masterAccounts.length,
      icon: Users,
      color: 'blue',
      change: '+2 this month',
      trend: 'up',
    },
    {
      name: 'Child Accounts',
      value: childAccounts.length,
      icon: Users,
      color: 'green',
      change: `${activeChildren.length} active mirroring`,
      trend: 'up',
    },
    {
      name: 'Total Capital',
      value: formatCurrency(totalCapital + totalChildCapital, 'USD', 0),
      icon: DollarSign,
      color: 'purple',
      change: `Master: ${formatCurrency(totalCapital, 'USD', 0)}`,
      trend: 'neutral',
    },
    {
      name: 'Pending Orders',
      value: pendingOrders,
      icon: Activity,
      color: pendingOrders > 0 ? 'orange' : 'gray',
      change: pendingOrders > 0 ? 'Requires attention' : 'All clear',
      trend: pendingOrders > 0 ? 'up' : 'neutral',
    },
  ];

  const recentActivity = [
    ...recentOrders.slice(0, 5).map((order: IOrder) => ({
      id: order._id,
      type: 'order',
      title: `${order.side.toUpperCase()} ${order.symbol} - ${order.status}`,
      description: `${order.childQuantity} lots @ ${order.childPrice || order.masterPrice}`,
      time: order.metadata.createdAt,
      status: order.status,
    })),
    ...(isActive ? [{
      id: 'kill-switch',
      type: 'alert',
      title: 'Kill Switch Activated',
      description: 'All mirroring halted',
      time: status?.lastTriggeredAt || new Date(),
      status: 'error',
    }] : []),
  ].sort((a, b) => new Date(b.time).getTime() - new Date(a.time).getTime()).slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Overview of your trade mirroring operations
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className={classNames(
            'flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium',
            isActive
              ? 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 animate-pulse'
              : 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
          )}>
            <span className={classNames('w-2 h-2 rounded-full', isActive ? 'bg-red-500 animate-pulse' : 'bg-green-500')} />
            {isActive ? 'Kill Switch Active' : 'System Operational'}
          </div>
          <Button variant="outline" size="sm" leftIcon={<Zap className="w-4 h-4" />}>
            New Order
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={stat.name} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400">{stat.name}</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">{stat.value}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{stat.change}</p>
                </div>
                <div className={classNames(
                  'w-12 h-12 rounded-xl flex items-center justify-center',
                  `bg-${stat.color}-100 dark:bg-${stat.color}-900/30`
                )}>
                  <stat.icon className={classNames('w-6 h-6', `text-${stat.color}-600 dark:text-${stat.color}-400`)} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <EquityChart
          trades={mockTrades}
          initialBalance={childAccounts[0]?.capital || 10000}
          height={350}
        />
        <VolumeChart
          trades={mockTrades}
          height={350}
        />
      </div>

      {/* P&L Distribution */}
      <PnLDistributionChart
        trades={mockTrades}
        height={300}
      />

      {/* Bottom Row - Recent Orders & Accounts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Orders */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Orders</CardTitle>
            <Button variant="ghost" size="sm">View All</Button>
          </CardHeader>
          <CardContent className="p-0">
            {ordersLoading ? (
              <div className="p-6 text-center text-gray-500">Loading...</div>
            ) : recentOrders.length === 0 ? (
              <div className="p-6 text-center text-gray-500">No orders yet</div>
            ) : (
              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {recentOrders.slice(0, 10).map((order: IOrder) => (
                  <div key={order._id} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={classNames('w-8 h-8 rounded-lg flex items-center justify-center', order.side === 'buy' ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30')}>
                        <span className={classNames('text-xs font-medium', order.side === 'buy' ? 'text-green-600' : 'text-red-600')}>
                          {order.side === 'buy' ? 'B' : 'S'}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white truncate">{order.symbol}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {order.childAccountId || order.masterAccountId} • {order.mirrorMode}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-right min-w-[200px]">
                      <div className="text-sm">
                        <p className="font-medium text-gray-900 dark:text-white">
                          {order.childQuantity || order.masterQuantity} lots
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          @ {order.childPrice?.toFixed(5) || order.masterPrice.toFixed(5)}
                        </p>
                      </div>
                      <StatusBadge status={order.status} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Account Status */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Account Status</CardTitle>
            <Button variant="ghost" size="sm">Manage</Button>
          </CardHeader>
          <CardContent className="p-0">
            {accountsLoading ? (
              <div className="p-6 text-center text-gray-500">Loading...</div>
            ) : (
              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {[
                  ...masterAccounts.map((a: IAccount) => ({ ...a, isMaster: true })),
                  ...childAccounts.map((a: IAccount) => ({ ...a, isMaster: false })),
                ].map((account: IAccount & { isMaster: boolean }) => (
                  <div key={account.accountId} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={classNames('w-8 h-8 rounded-lg flex items-center justify-center', account.isMaster ? 'bg-purple-100 dark:bg-purple-900/30' : 'bg-blue-100 dark:bg-blue-900/30')}>
                        <span className={classNames('text-xs font-medium', account.isMaster ? 'text-purple-600' : 'text-blue-600')}>
                          {account.isMaster ? 'M' : 'C'}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white truncate">{account.name}</p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          {account.accountId} • {account.broker} • {account.currency} {formatNumber(account.capital)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={account.status} />
                      {account.type === 'child' && account.mirrorConfig?.isEnabled && (
                        <Badge variant="info" size="sm">Mirroring</Badge>
                      )}
                      <div className="text-right text-sm">
                        <p className="font-medium text-gray-900 dark:text-white">
                          {formatCurrency(account.equity, account.currency)}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Margin: {formatNumber(account.availableMargin)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}