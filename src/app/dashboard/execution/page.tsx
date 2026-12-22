'use client';

import { useState, useEffect } from 'react';
import { useOrders, useOrderUpdates } from '@/lib/hooks';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import { Badge, StatusBadge } from '@/components/ui';
import { Table } from '@/components/ui';
import type { Column } from '@/components/ui';
import { Select } from '@/components/ui';
import { formatCurrency, formatNumber, formatDateTime, classNames } from '@/lib/utils/format';
import { RefreshCw, Filter, Pause, Play, Download, Zap, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui';
import type { IOrder, OrderStatus, RealTimeOrderUpdate } from '@/lib/types';

export default function ExecutionPage() {
  const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>('');
  const [autoScroll, setAutoScroll] = useState(true);
  const [paused, setPaused] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<IOrder | null>(null);

  const { data: ordersData, isLoading, refetch } = useOrders({
    status: statusFilter || undefined,
    limit: 100,
  }, !paused);

  const { updates, isConnected, clearUpdates } = useOrderUpdates();

  const statusColors: Record<OrderStatus, string> = {
    pending: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
    filled: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
    rejected: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    cancelled: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    skipped_margin: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
    skipped_slippage: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
  };

  type ExecutionRow = RealTimeOrderUpdate | IOrder;

  const columns: Column<ExecutionRow>[] = [
    {
      key: 'time',
      header: 'Time',
      render: (row: RealTimeOrderUpdate | IOrder) => {
        const time = 'timestamp' in row ? row.timestamp : (row.executedAt || row.metadata.createdAt);
        return (
          <span className="font-mono text-sm text-gray-600 dark:text-gray-400">
            {formatDateTime(time, { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </span>
        );
      },
    },
    {
      key: 'masterOrderId',
      header: 'Master Order',
      render: (row: RealTimeOrderUpdate | IOrder) => (
        <span className="font-mono text-sm">{row.masterOrderId}</span>
      ),
    },
    {
      key: 'childAccountId',
      header: 'Child Account',
      render: (row: RealTimeOrderUpdate | IOrder) => (
        <span className="text-sm font-medium">{row.childAccountId}</span>
      ),
    },
    {
      key: 'symbol',
      header: 'Symbol',
      render: (row: RealTimeOrderUpdate | IOrder) => (
        <span className="font-medium">{row.symbol}</span>
      ),
    },
    {
      key: 'side',
      header: 'Side',
      render: (row: RealTimeOrderUpdate | IOrder) => (
        <Badge variant={row.side === 'buy' ? 'success' : 'danger'} size="sm">
          {row.side.toUpperCase()}
        </Badge>
      ),
    },
    {
      key: 'quantity',
      header: 'Qty',
      render: (row: RealTimeOrderUpdate | IOrder) => {
        const qty = 'quantity' in row ? row.quantity : (row.childQuantity || row.masterQuantity);
        return <span className="text-right font-mono text-sm">{formatNumber(qty)}</span>;
      },
      align: 'right',
    },
    {
      key: 'price',
      header: 'Price',
      render: (row: RealTimeOrderUpdate | IOrder) => {
        const price = 'price' in row ? row.price : (row.childPrice || row.masterPrice);
        return <span className="font-mono text-sm">{price?.toFixed(5) || '—'}</span>;
      },
    },
    {
      key: 'slippage',
      header: 'Slippage',
      render: (row: RealTimeOrderUpdate | IOrder) => {
        const slippage = 'slippagePips' in row ? row.slippagePips : undefined;
        if (slippage === undefined) return <span className="text-gray-400">—</span>;
        const color = Math.abs(slippage) > 3 ? 'text-red-600' : 'text-green-600';
        return <span className={classNames('text-sm font-medium', color)}>{slippage >= 0 ? '+' : ''}{slippage.toFixed(1)}</span>;
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: RealTimeOrderUpdate | IOrder) => (
        <span className={classNames(
          'px-2 py-1 rounded-full text-xs font-medium',
          statusColors[row.status] || 'bg-gray-100 text-gray-800'
        )}>
          {row.status.replace('_', ' ').toUpperCase()}
        </span>
      ),
    },
    {
      key: 'mode',
      header: 'Mode',
      render: (row: RealTimeOrderUpdate | IOrder) => {
        const mode = 'mirrorMode' in row ? row.mirrorMode : 'simulation';
        return (
          <Badge variant={mode === 'live' ? 'danger' : 'info'} size="sm">
            {mode === 'live' ? <Zap className="w-3 h-3 mr-1" /> : 'Simulation'}
          </Badge>
        );
      },
    },
  ];

  // Refresh authoritative rows so filters and IDs stay consistent after an event.
  useEffect(() => {
    if (!paused && updates.length) void refetch();
  }, [paused, updates, refetch]);

  const displayData: ExecutionRow[] = ordersData?.data || [];
  const togglePause = () => {
    if (paused) void refetch();
    clearUpdates();
    setPaused(!paused);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Execution Feed</h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              Real-time mirrored order execution monitoring
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className={classNames(
              'flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium',
              isConnected
                ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300'
                : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300'
            )}>
              <span className={classNames('w-1.5 h-1.5 rounded-full', isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500')} />
              {isConnected ? 'Live' : 'Disconnected'}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" onClick={togglePause} leftIcon={paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}>
            {paused ? 'Resume' : 'Pause'}
          </Button>
          <Button variant="outline" size="sm" onClick={() => refetch()} leftIcon={<RefreshCw className="w-4 h-4" />}>
            Refresh
          </Button>
          <Button variant="outline" size="sm" leftIcon={<Download className="w-4 h-4" />}>
            Export
          </Button>
        </div>
      </div>

      {/* Filters & Controls */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <Select
            options={[
              { value: '', label: 'All Status' },
              { value: 'pending', label: 'Pending' },
              { value: 'filled', label: 'Filled' },
              { value: 'rejected', label: 'Rejected' },
              { value: 'cancelled', label: 'Cancelled' },
              { value: 'skipped_margin', label: 'Skipped (Margin)' },
              { value: 'skipped_slippage', label: 'Skipped (Slippage)' },
            ]}
            value={statusFilter}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setStatusFilter(e.target.value as OrderStatus)}
            className="w-48"
          />
          <div className="flex items-center gap-4 ml-auto">
            <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <input
                type="checkbox"
                checked={autoScroll}
                onChange={e => setAutoScroll(e.target.checked)}
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              Auto-scroll
            </label>
            <label className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
              <input
                type="checkbox"
                checked={paused}
                onChange={togglePause}
                className="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              Pause feed
            </label>
          </div>
        </div>
      </Card>

      {/* Live Updates Banner */}
      {paused && updates.length > 0 && (
        <div className="p-3 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2 text-yellow-800 dark:text-yellow-200">
            <AlertTriangle className="w-5 h-5" />
            <span className="font-medium">{updates.length} new update{updates.length !== 1 ? 's' : ''} received while paused</span>
          </div>
          <Button size="sm" onClick={togglePause}>Resume Feed</Button>
        </div>
      )}

      {/* Execution Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="flex items-center justify-center gap-2 text-gray-500">
                <svg className="animate-spin h-6 w-6 text-blue-600" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Loading execution feed...
              </div>
            </div>
          ) : displayData.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No executions yet. Orders will appear here in real-time.
            </div>
          ) : (
            <div className="overflow-hidden">
              <Table
                columns={columns}
                data={displayData}
                keyExtractor={row => 'orderId' in row ? row.orderId : (row._id || row.masterOrderId + (row.childAccountId || ''))}
                striped
                hoverable
                compact
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm" onClick={() => setSelectedOrder(null)}>
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
            <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
              <h2 className="text-xl font-semibold">Order Details</h2>
              <button onClick={() => setSelectedOrder(null)} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {[
                  ['Master Order ID', selectedOrder.masterOrderId],
                  ['Child Order ID', selectedOrder.childOrderId || 'N/A'],
                  ['Symbol', selectedOrder.symbol],
                  ['Side', selectedOrder.side.toUpperCase()],
                  ['Type', selectedOrder.type],
                  ['Mode', selectedOrder.mirrorMode],
                  ['Master Quantity', `${formatNumber(selectedOrder.masterQuantity)} lots`],
                  ['Child Quantity', `${formatNumber(selectedOrder.childQuantity)} lots`],
                  ['Master Price', selectedOrder.masterPrice.toFixed(5)],
                  ['Child Price', selectedOrder.childPrice?.toFixed(5) || 'N/A'],
                  ['Slippage', selectedOrder.slippagePips !== undefined ? `${selectedOrder.slippagePips >= 0 ? '+' : ''}{selectedOrder.slippagePips.toFixed(1)} pips` : 'N/A'],
                  ['Status', selectedOrder.status.replace('_', ' ').toUpperCase()],
                  ['Created', formatDateTime(selectedOrder.metadata.createdAt)],
                  ['Filled At', selectedOrder.filledAt ? formatDateTime(selectedOrder.filledAt) : 'N/A'],
                ].map(([label, value], i) => (
                  <div key={i}>
                    <p className="text-sm text-gray-500">{label}</p>
                    <p className="font-medium">{value}</p>
                  </div>
                ))}
              </div>
              {selectedOrder.rejectedReason && (
                <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
                  <p className="text-sm text-gray-500">Rejection Reason</p>
                  <p className="text-red-600 dark:text-red-400">{selectedOrder.rejectedReason}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}