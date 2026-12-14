'use client';

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui';
import { formatCurrency, formatPercent, formatNumber } from '@/lib/utils/format';
import type { ITradeLog } from '@/lib/types';

interface PnLDistributionChartProps {
  trades: ITradeLog[];
  currency?: string;
  height?: number;
  className?: string;
  bins?: number;
}

export function PnLDistributionChart({
  trades,
  currency = 'USD',
  height = 250,
  className,
  bins = 20,
}: PnLDistributionChartProps) {
  if (trades.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>P&L Distribution</CardTitle>
          <CardDescription>No trades to display</CardDescription>
        </CardHeader>
        <CardContent>
          <div style={{ height }} className="flex items-center justify-center text-gray-500">
            No trade data available
          </div>
        </CardContent>
      </Card>
    );
  }

  const pnls = trades.map(t => t.pnl).filter(p => p !== 0);
  if (pnls.length === 0) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle>P&L Distribution</CardTitle>
          <CardDescription>No P&L data to display</CardDescription>
        </CardHeader>
        <CardContent>
          <div style={{ height }} className="flex items-center justify-center text-gray-500">
            All trades have zero P&L
          </div>
        </CardContent>
      </Card>
    );
  }

  const minPnl = Math.min(...pnls);
  const maxPnl = Math.max(...pnls);
  const binSize = (maxPnl - minPnl) / bins || 1;

  const histogram = Array.from({ length: bins }, (_, i) => {
    const binStart = minPnl + i * binSize;
    const binEnd = binStart + binSize;
    const count = pnls.filter(p => p >= binStart && (i === bins - 1 ? p <= binEnd : p < binEnd)).length;
    return {
      range: `${formatCurrency(binStart, currency, 0)} - ${formatCurrency(binEnd, currency, 0)}`,
      binStart,
      binEnd,
      count,
      percentage: (count / pnls.length) * 100,
    };
  });

  const winningTrades = trades.filter(t => t.pnl > 0).length;
  const losingTrades = trades.filter(t => t.pnl < 0).length;
  const totalTrades = trades.length;
  const winRate = totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0;

  const avgWin = winningTrades > 0
    ? trades.filter(t => t.pnl > 0).reduce((sum, t) => sum + t.pnl, 0) / winningTrades
    : 0;
  const avgLoss = losingTrades > 0
    ? trades.filter(t => t.pnl < 0).reduce((sum, t) => sum + t.pnl, 0) / losingTrades
    : 0;
  const profitFactor = avgLoss !== 0 ? Math.abs(avgWin * winningTrades / (avgLoss * losingTrades)) : 0;

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ value: number; payload: typeof histogram[0] }> }) => {
    if (!active || !payload || !payload[0]) return null;

    const data = payload[0].payload;
    return (
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 shadow-lg">
        <p className="font-medium text-gray-900 dark:text-gray-100">{data.range}</p>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Trades: {data.count} ({formatPercent(data.percentage, 1)})
        </p>
      </div>
    );
  };

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <CardTitle>P&L Distribution</CardTitle>
            <CardDescription>Histogram of trade P&L outcomes</CardDescription>
          </div>
          <div className="grid grid-cols-3 gap-4 text-right">
            <div>
              <p className="text-xl font-bold text-green-600">{formatPercent(winRate, 1)}</p>
              <p className="text-xs text-gray-500">Win Rate</p>
            </div>
            <div>
              <p className="text-xl font-bold text-blue-600">{profitFactor.toFixed(2)}</p>
              <p className="text-xs text-gray-500">Profit Factor</p>
            </div>
            <div>
              <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{formatNumber(totalTrades)}</p>
              <p className="text-xs text-gray-500">Total Trades</p>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <p className="text-sm text-green-700 dark:text-green-400">Avg Win</p>
            <p className="text-lg font-bold text-green-600 dark:text-green-400">{formatCurrency(avgWin, currency)}</p>
          </div>
          <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
            <p className="text-sm text-red-700 dark:text-red-400">Avg Loss</p>
            <p className="text-lg font-bold text-red-600 dark:text-red-400">{formatCurrency(avgLoss, currency)}</p>
          </div>
        </div>
        <div style={{ height }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={histogram} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis
                dataKey="range"
                tick={{ fontSize: 10, fill: '#9ca3af' }}
                axisLine={{ stroke: '#e5e7eb' }}
                tickLine={false}
                interval={0}
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#9ca3af' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={value => value}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar
                dataKey="count"
                radius={[2, 2, 0, 0]}
              >
                {histogram.map((entry, index) => (
                  <Cell
                    key={`bin-${index}`}
                    fill={
                      entry.binStart >= 0
                        ? '#22c55e'
                        : entry.binEnd <= 0
                        ? '#ef4444'
                        : '#f59e0b'
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}