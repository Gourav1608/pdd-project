'use client';

import { useState } from 'react';
import { useAccounts, useOrders } from '@/lib/hooks';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import { Badge } from '@/components/ui';
import { EquityChart } from '@/components/charts';
import { VolumeChart } from '@/components/charts';
import { PnLDistributionChart } from '@/components/charts';
import { formatCurrency, formatNumber, formatPercent, formatDateTime, classNames } from '@/lib/utils/format';
import { Calendar, Download, TrendingUp, TrendingDown, Target, PieChart } from 'lucide-react';
import { Button } from '@/components/ui';
import { Select } from '@/components/ui';
import type { IAccount, ITradeLog } from '@/lib/types';

export default function AnalyticsPage() {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | 'all'>('30d');
  const [selectedAccount, setSelectedAccount] = useState<string>('all');

  const { data: accountsData } = useAccounts({ type: 'child', status: 'active' });
  const { data: ordersData } = useOrders({ limit: 500 });

  const childAccounts: { accountId: string; name: string; capital: number }[] = accountsData?.data || [];
  const allTrades: ITradeLog[] = [];

  // Deterministic demo values keep server rendering and browser hydration consistent.
  const demoAnchor = Math.floor(Date.now() / 86_400_000) * 86_400_000;
  const mockTrades = Array.from({ length: 200 }, (_, i) => ({
    _id: `trade-${i}`,
    orderId: `order-${i}`,
    accountId: childAccounts[0]?.accountId || 'CHILD_001',
    accountType: 'child' as const,
    symbol: ['EURUSD', 'GBPUSD', 'XAUUSD', 'BTCUSD', 'USDJPY'][i % 5],
    side: ['buy', 'sell'][i % 2] as 'buy' | 'sell',
    quantity: 0.1 + (i % 20) / 10,
    price: 1.08 + (i % 10) * 0.005,
    commission: 7,
    swap: ((i % 5) - 2) * 2,
    pnl: ((i % 17) - 8) * 25,
    executedAt: new Date(demoAnchor - (i % 30) * 86400000 - (i % 24) * 3600000),
    metadata: {},
  }));

  const filteredTrades = mockTrades.filter(t => {
    if (selectedAccount !== 'all' && t.accountId !== selectedAccount) return false;
    const cutoff = timeRange === '7d' ? 7 * 86400000 : timeRange === '30d' ? 30 * 86400000 : timeRange === '90d' ? 90 * 86400000 : Infinity;
    return Date.now() - t.executedAt.getTime() <= cutoff;
  });

  const totalPnl = filteredTrades.reduce((sum, t) => sum + t.pnl, 0);
  const totalVolume = filteredTrades.reduce((sum, t) => sum + t.quantity * t.price, 0);
  const totalCommission = filteredTrades.reduce((sum, t) => sum + t.commission, 0);
  const winningTrades = filteredTrades.filter(t => t.pnl > 0);
  const losingTrades = filteredTrades.filter(t => t.pnl < 0);
  const winRate = filteredTrades.length > 0 ? (winningTrades.length / filteredTrades.length) * 100 : 0;
  const avgWin = winningTrades.length > 0 ? winningTrades.reduce((sum, t) => sum + t.pnl, 0) / winningTrades.length : 0;
  const avgLoss = losingTrades.length > 0 ? losingTrades.reduce((sum, t) => sum + t.pnl, 0) / losingTrades.length : 0;
  const profitFactor = avgLoss !== 0 ? Math.abs(avgWin * winningTrades.length / (avgLoss * losingTrades.length)) : 0;
  const maxDrawdown = calculateMaxDrawdown(filteredTrades);

  const stats = [
    {
      name: 'Net P&L',
      value: formatCurrency(totalPnl),
      icon: TrendingUp,
      color: totalPnl >= 0 ? 'green' : 'red',
      change: `${totalPnl >= 0 ? '+' : ''}{formatPercent((totalPnl / (filteredTrades.reduce((s, t) => s + t.quantity * t.price, 1) || 1)) * 100, 2)}`,
    },
    {
      name: 'Total Volume',
      value: formatCurrency(totalVolume, 'USD', 0),
      icon: Target,
      color: 'blue',
      change: `${filteredTrades.length} trades`,
    },
    {
      name: 'Win Rate',
      value: formatPercent(winRate, 1),
      icon: PieChart,
      color: winRate >= 50 ? 'green' : 'orange',
      change: `${winningTrades.length}W / ${losingTrades.length}L`,
    },
    {
      name: 'Profit Factor',
      value: profitFactor.toFixed(2),
      icon: TrendingUp,
      color: profitFactor >= 1.5 ? 'green' : profitFactor >= 1 ? 'yellow' : 'red',
      change: `Avg Win: ${formatCurrency(avgWin)} | Avg Loss: ${formatCurrency(avgLoss)}`,
    },
    {
      name: 'Max Drawdown',
      value: formatPercent(maxDrawdown, 1),
      icon: TrendingDown,
      color: maxDrawdown <= 10 ? 'green' : maxDrawdown <= 20 ? 'orange' : 'red',
      change: 'Peak to trough',
    },
    {
      name: 'Commission',
      value: formatCurrency(totalCommission),
      icon: DollarSign,
      color: 'gray',
      change: `Avg: ${formatCurrency(filteredTrades.length > 0 ? totalCommission / filteredTrades.length : 0)} per trade`,
    },
  ];

  function calculateMaxDrawdown(trades: ITradeLog[]) {
    if (trades.length === 0) return 0;
    const sorted = [...trades].sort((a, b) => a.executedAt.getTime() - b.executedAt.getTime());
    let peak = 0;
    let maxDD = 0;
    let running = 0;
    for (const trade of sorted) {
      running += trade.pnl;
      peak = Math.max(peak, running);
      const dd = peak > 0 ? ((peak - running) / peak) * 100 : 0;
      maxDD = Math.max(maxDD, dd);
    }
    return maxDD;
  }

  // Symbol breakdown
  const symbolStats = filteredTrades.reduce((acc, trade) => {
    if (!acc[trade.symbol]) {
      acc[trade.symbol] = { trades: 0, volume: 0, pnl: 0, wins: 0, losses: 0 };
    }
    acc[trade.symbol].trades++;
    acc[trade.symbol].volume += trade.quantity * trade.price;
    acc[trade.symbol].pnl += trade.pnl;
    if (trade.pnl > 0) acc[trade.symbol].wins++;
    else acc[trade.symbol].losses++;
    return acc;
  }, {} as Record<string, { trades: number; volume: number; pnl: number; wins: number; losses: number }>);

  const symbolRows = Object.entries(symbolStats)
    .sort((a, b) => b[1].pnl - a[1].pnl)
    .map(([symbol, stats]) => ({
      symbol,
      trades: stats.trades,
      volume: stats.volume,
      pnl: stats.pnl,
      winRate: stats.trades > 0 ? (stats.wins / stats.trades) * 100 : 0,
    }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Analytics</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Performance analysis and trading insights
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Select
            value={timeRange}
            onChange={e => setTimeRange(e.target.value as any)}
            options={[
              { value: '7d', label: 'Last 7 Days' },
              { value: '30d', label: 'Last 30 Days' },
              { value: '90d', label: 'Last 90 Days' },
              { value: 'all', label: 'All Time' },
            ]}
            className="w-44"
          />
          <Select
            value={selectedAccount}
            onChange={e => setSelectedAccount(e.target.value)}
            options={[
              { value: 'all', label: 'All Accounts' },
              ...childAccounts.map(a => ({ value: a.accountId, label: a.name })),
            ]}
            className="w-48"
          />
          <Button variant="outline" leftIcon={<Download className="w-4 h-4" />}>
            Export Report
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {stats.map((stat, index) => (
          <Card key={stat.name} className="hover:shadow-md transition-shadow">
            <CardContent className="p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-500">{stat.name}</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">{stat.value}</p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{stat.change}</p>
                </div>
                <div className={classNames('w-12 h-12 rounded-xl flex items-center justify-center', `bg-${stat.color}-100 dark:bg-${stat.color}-900/30`)}>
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
          trades={filteredTrades}
          initialBalance={childAccounts[0]?.capital || 10000}
          height={400}
        />
        <VolumeChart
          trades={filteredTrades}
          height={400}
        />
      </div>

      <PnLDistributionChart
        trades={filteredTrades}
        height={350}
      />

      {/* Symbol Performance Table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Symbol Performance</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          {symbolRows.length === 0 ? (
            <div className="p-8 text-center text-gray-500">No trading data for selected period</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200 dark:border-gray-700">
                    <th className="px-6 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Symbol</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Trades</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Volume</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Net P&L</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Win Rate</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">Avg P&L/Trade</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {symbolRows.map(row => (
                    <tr key={row.symbol} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{row.symbol}</td>
                      <td className="px-6 py-4 text-right text-gray-600 dark:text-gray-400">{row.trades}</td>
                      <td className="px-6 py-4 text-right text-gray-600 dark:text-gray-400">{formatCurrency(row.volume, 'USD', 0)}</td>
                      <td className={classNames('px-6 py-4 text-right font-medium', row.pnl >= 0 ? 'text-green-600' : 'text-red-600')}>
                        {row.pnl >= 0 ? '+' : ''}{formatCurrency(row.pnl)}
                      </td>
                      <td className="px-6 py-4 text-right text-gray-600 dark:text-gray-400">{formatPercent(row.winRate, 1)}</td>
                      <td className={classNames('px-6 py-4 text-right font-medium', row.pnl >= 0 ? 'text-green-600' : 'text-red-600')}>
                        {row.trades > 0 ? (row.pnl >= 0 ? '+' : '') + formatCurrency(row.pnl / row.trades) : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Monthly Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Monthly Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].slice(-6).map((month, i) => {
              const monthTrades = filteredTrades.filter(t => t.executedAt.getMonth() === new Date().getMonth() - 5 + i);
              const monthPnl = monthTrades.reduce((s, t) => s + t.pnl, 0);
              const monthVolume = monthTrades.reduce((s, t) => s + t.quantity * t.price, 0);
              return (
                <div key={month} className="p-4 bg-gray-50 dark:bg-gray-800/50 rounded-lg">
                  <p className="font-medium text-gray-900 dark:text-white">{month}</p>
                  <p className="text-2xl font-bold mt-1" style={{ color: monthPnl >= 0 ? '#22c55e' : '#ef4444' }}>
                    {monthPnl >= 0 ? '+' : ''}{formatCurrency(monthPnl)}
                  </p>
                  <p className="text-sm text-gray-500 mt-1">
                    {monthTrades.length} trades • {formatCurrency(monthVolume, 'USD', 0)} vol
                  </p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// Need to import DollarSign
import { DollarSign } from 'lucide-react';