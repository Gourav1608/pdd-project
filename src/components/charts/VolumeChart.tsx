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
import { formatCurrency, formatNumber } from '@/lib/utils/format';
import type { ITradeLog } from '@/lib/types';

interface VolumeChartProps {
  trades: ITradeLog[];
  currency?: string;
  height?: number;
  className?: string;
  groupBy?: 'day' | 'week' | 'month' | 'symbol';
}

export function VolumeChart({
  trades,
  currency = 'USD',
  height = 250,
  className,
  groupBy = 'day',
}: VolumeChartProps) {
  // Group trades by selected period
  const groupedData = trades.reduce((acc, trade) => {
    const date = new Date(trade.executedAt);
    let key: string;

    switch (groupBy) {
      case 'day':
        key = date.toISOString().split('T')[0];
        break;
      case 'week': {
        const weekStart = new Date(date);
        weekStart.setDate(date.getDate() - date.getDay());
        key = weekStart.toISOString().split('T')[0];
        break;
      }
      case 'month':
        key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
        break;
      case 'symbol':
        key = trade.symbol;
        break;
      default:
        key = date.toISOString().split('T')[0];
    }

    if (!acc[key]) {
      acc[key] = { period: key, volume: 0, trades: 0, buyVolume: 0, sellVolume: 0 };
    }
    acc[key].volume += trade.quantity * trade.price;
    acc[key].trades += 1;
    if (trade.side === 'buy') {
      acc[key].buyVolume += trade.quantity * trade.price;
    } else {
      acc[key].sellVolume += trade.quantity * trade.price;
    }
    return acc;
  }, {} as Record<string, { period: string; volume: number; trades: number; buyVolume: number; sellVolume: number }>);

  const chartData = Object.values(groupedData)
    .sort((a, b) => a.period.localeCompare(b.period))
    .slice(-30); // Last 30 periods

  const totalVolume = chartData.reduce((sum, d) => sum + d.volume, 0);
  const totalTrades = chartData.reduce((sum, d) => sum + d.trades, 0);
  const avgVolume = totalTrades > 0 ? totalVolume / totalTrades : 0;

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ value: number; payload: typeof chartData[0] }> }) => {
    if (!active || !payload || !payload[0]) return null;

    const data = payload[0].payload;
    return (
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 shadow-lg">
        <p className="font-medium text-gray-900 dark:text-gray-100">{data.period}</p>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Volume: {formatCurrency(data.volume, currency)}
        </p>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Trades: {data.trades}
        </p>
        <p className="text-sm text-green-600">Buy: {formatCurrency(data.buyVolume, currency)}</p>
        <p className="text-sm text-red-600">Sell: {formatCurrency(data.sellVolume, currency)}</p>
      </div>
    );
  };

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Trading Volume</CardTitle>
            <CardDescription>Volume by {groupBy}</CardDescription>
          </div>
          <div className="text-right">
            <p className="text-xl font-bold text-gray-900 dark:text-gray-100">
              {formatCurrency(totalVolume, currency, 0)}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {formatNumber(totalTrades)} trades • Avg: {formatCurrency(avgVolume, currency, 0)}
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div style={{ height }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis
                dataKey="period"
                tick={{ fontSize: 11, fill: '#9ca3af' }}
                axisLine={{ stroke: '#e5e7eb' }}
                tickLine={false}
                interval="preserveStartEnd"
              />
              <YAxis
                tick={{ fontSize: 11, fill: '#9ca3af' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={value => formatCurrency(value, currency, 0)}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar
                dataKey="buyVolume"
                name="Buy Volume"
                fill="#22c55e"
                radius={[4, 4, 0, 0]}
              >
                {chartData.map((_, index) => (
                  <Cell key={`buy-${index}`} fill="#22c55e" />
                ))}
              </Bar>
              <Bar
                dataKey="sellVolume"
                name="Sell Volume"
                fill="#ef4444"
                radius={[4, 4, 0, 0]}
              >
                {chartData.map((_, index) => (
                  <Cell key={`sell-${index}`} fill="#ef4444" />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}