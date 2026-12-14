'use client';

import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui';
import { formatCurrency, formatDateTime } from '@/lib/utils/format';
import type { ITradeLog } from '@/lib/types';

interface EquityChartProps {
  trades: ITradeLog[];
  initialBalance: number;
  currency?: string;
  height?: number;
  className?: string;
}

export function EquityChart({
  trades,
  initialBalance,
  currency = 'USD',
  height = 300,
  className,
}: EquityChartProps) {
  // Process trades to create equity curve
  const sortedTrades = [...trades].sort((a, b) =>
    new Date(a.executedAt).getTime() - new Date(b.executedAt).getTime()
  );

  const equityData = sortedTrades.reduce(
    (acc, trade) => {
      const lastEquity = acc.length > 0 ? acc[acc.length - 1].equity : initialBalance;
      acc.push({
        time: formatDateTime(trade.executedAt, { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' }),
        timestamp: trade.executedAt,
        equity: lastEquity + trade.pnl,
        pnl: trade.pnl,
        tradeId: trade._id,
      });
      return acc;
    },
    [{ time: 'Start', timestamp: new Date(), equity: initialBalance, pnl: 0, tradeId: '' }]
  );

  const minEquity = Math.min(...equityData.map(d => d.equity));
  const maxEquity = Math.max(...equityData.map(d => d.equity));
  const padding = (maxEquity - minEquity) * 0.1 || 1000;

  const currentEquity = equityData[equityData.length - 1]?.equity || initialBalance;
  const totalPnl = currentEquity - initialBalance;
  const pnlPercent = initialBalance > 0 ? (totalPnl / initialBalance) * 100 : 0;

  const CustomTooltip = ({ active, payload }: { active?: boolean; payload?: Array<{ value: number; payload: typeof equityData[0] }> }) => {
    if (!active || !payload || !payload[0]) return null;

    const data = payload[0].payload;
    return (
      <div className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg p-3 shadow-lg">
        <p className="font-medium text-gray-900 dark:text-gray-100">{data.time}</p>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Equity: {formatCurrency(data.equity, currency)}
        </p>
        <p className={`text-sm ${data.pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
          Trade P&L: {data.pnl >= 0 ? '+' : ''}{formatCurrency(data.pnl, currency)}
        </p>
      </div>
    );
  };

  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Equity Curve</CardTitle>
            <CardDescription>Account equity over time</CardDescription>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {formatCurrency(currentEquity, currency)}
            </p>
            <p className={`text-sm font-medium ${totalPnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
              {totalPnl >= 0 ? '+' : ''}{formatCurrency(totalPnl, currency)} ({pnlPercent >= 0 ? '+' : ''}{pnlPercent.toFixed(2)}%)
            </p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div style={{ height }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={equityData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="equityGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="equityGradientLoss" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              <XAxis
                dataKey="time"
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
                domain={[minEquity - padding, maxEquity + padding]}
              />
              <Tooltip content={<CustomTooltip />} />
              <Area
                type="monotone"
                dataKey="equity"
                stroke={totalPnl >= 0 ? '#22c55e' : '#ef4444'}
                strokeWidth={2}
                fillOpacity={1}
                fill={totalPnl >= 0 ? 'url(#equityGradient)' : 'url(#equityGradientLoss)'}
              />
              <Line
                type="monotone"
                dataKey="equity"
                stroke={totalPnl >= 0 ? '#22c55e' : '#ef4444'}
                strokeWidth={2}
                dot={false}
                activeDot={{ r: 6, strokeWidth: 2 }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}