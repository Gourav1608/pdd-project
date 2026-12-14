'use client';

import { useState } from 'react';
import { useOrders, useProcessOrder, useSimulateOrder } from '@/lib/hooks/useOrders';
import { OrderForm } from '@/components/forms';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import { Button } from '@/components/ui';
import { Badge, StatusBadge } from '@/components/ui';
import { Table, Pagination } from '@/components/ui';
import type { Column } from '@/components/ui';
import { Modal } from '@/components/ui';
import { Select } from '@/components/ui';
import { formatCurrency, formatNumber, formatDateTime, classNames } from '@/lib/utils/format';
import { Plus, Search, Filter, Eye, Download } from 'lucide-react';
import type { IOrder, OrderStatus, OrderSide } from '@/lib/types';

export default function OrdersPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [statusFilter, setStatusFilter] = useState<OrderStatus | ''>('');
  const [modeFilter, setModeFilter] = useState<'live' | 'simulation' | ''>('');
  const [showForm, setShowForm] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<IOrder | null>(null);

  const { data: ordersData, isLoading, refetch } = useOrders({
    page,
    limit,
    status: statusFilter || undefined,
    mirrorMode: modeFilter || undefined,
  });

  const processMutation = useProcessOrder();
  const simulateMutation = useSimulateOrder();

  const handleSubmitOrder = async (data: any) => {
    if (data.mirrorMode === 'simulation') {
      await simulateMutation.mutateAsync(data);
    } else {
      await processMutation.mutateAsync(data);
    }
    setShowForm(false);
    refetch();
  };

  const columns: Column<IOrder>[] = [
    {
      key: 'masterOrderId',
      header: 'Master Order ID',
      render: (row: IOrder) => (
        <span className="font-mono text-sm">{row.masterOrderId}</span>
      ),
    },
    {
      key: 'symbol',
      header: 'Symbol',
      render: (row: IOrder) => (
        <span className="font-medium">{row.symbol}</span>
      ),
    },
    {
      key: 'side',
      header: 'Side',
      render: (row: IOrder) => (
        <Badge variant={row.side === 'buy' ? 'success' : 'danger'} size="sm">
          {row.side.toUpperCase()}
        </Badge>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (row: IOrder) => (
        <span className="text-sm capitalize">{row.type}</span>
      ),
    },
    {
      key: 'quantity',
      header: 'Quantity',
      render: (row: IOrder) => (
        <div className="text-right text-sm">
          <p className="font-medium">{formatNumber(row.masterQuantity)} (Master)</p>
          {row.childQuantity > 0 && (
            <p className="text-xs text-gray-500">{formatNumber(row.childQuantity)} (Child)</p>
          )}
        </div>
      ),
      align: 'right',
    },
    {
      key: 'price',
      header: 'Price',
      render: (row: IOrder) => (
        <div className="text-right text-sm font-mono">
          <p>{row.masterPrice.toFixed(5)}</p>
          {row.childPrice && <p className="text-xs text-gray-500">{row.childPrice.toFixed(5)}</p>}
        </div>
      ),
      align: 'right',
    },
    {
      key: 'slippage',
      header: 'Slippage',
      render: (row: IOrder) => {
        if (row.slippagePips === undefined) return <span className="text-gray-400">—</span>;
        const color = Math.abs(row.slippagePips) > 3 ? 'text-red-600' : 'text-green-600';
        return <span className={classNames('text-sm font-medium', color)}>{row.slippagePips >= 0 ? '+' : ''}{row.slippagePips.toFixed(1)} pips</span>;
      },
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: IOrder) => <StatusBadge status={row.status} />,
    },
    {
      key: 'mode',
      header: 'Mode',
      render: (row: IOrder) => (
        <Badge variant={row.mirrorMode === 'live' ? 'danger' : 'info'} size="sm">
          {row.mirrorMode === 'live' ? 'Live' : 'Simulation'}
        </Badge>
      ),
    },
    {
      key: 'time',
      header: 'Time',
      render: (row: IOrder) => (
        <span className="text-sm text-gray-600 dark:text-gray-400">
          {formatDateTime(row.metadata.createdAt, { hour: '2-digit', minute: '2-digit', month: 'short', day: 'numeric' })}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: IOrder) => (
        <Button variant="ghost" size="sm" onClick={() => setSelectedOrder(row)}>
          <Eye className="w-4 h-4" />
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Orders</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Monitor and manage mirrored orders
          </p>
        </div>
        <Button onClick={() => setShowForm(true)} leftIcon={<Plus className="w-4 h-4" />}>
          New Order
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex gap-2">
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
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => { setStatusFilter(e.target.value as OrderStatus); setPage(1); }}
              className="w-48"
            />
            <Select
              options={[
                { value: '', label: 'All Modes' },
                { value: 'live', label: 'Live' },
                { value: 'simulation', label: 'Simulation' },
              ]}
              value={modeFilter}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => { setModeFilter(e.target.value as 'live' | 'simulation'); setPage(1); }}
              className="w-40"
            />
          </div>
          <div className="flex-1" />
          <Button variant="outline" leftIcon={<Download className="w-4 h-4" />}>
            Export CSV
          </Button>
        </div>
      </Card>

      {/* Orders Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="flex items-center justify-center gap-2 text-gray-500">
                <svg className="animate-spin h-6 w-6 text-blue-600" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Loading orders...
              </div>
            </div>
          ) : ordersData?.data.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No orders found. Click "New Order" to create one.
            </div>
          ) : (
            <>
              <Table
                columns={columns}
                data={ordersData.data}
                keyExtractor={row => row._id}
                striped
                hoverable
              />
              <Pagination
                currentPage={ordersData.pagination.page}
                totalPages={ordersData.pagination.totalPages}
                totalItems={ordersData.pagination.total}
                itemsPerPage={ordersData.pagination.limit}
                onPageChange={setPage}
                onItemsPerPageChange={setLimit}
              />
            </>
          )}
        </CardContent>
      </Card>

      {/* New Order Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        title="New Mirror Order"
        size="lg"
      >
        <OrderForm
          onSubmit={handleSubmitOrder}
          onCancel={() => setShowForm(false)}
          loading={processMutation.isPending || simulateMutation.isPending}
        />
      </Modal>

      {/* Order Detail Modal */}
      <Modal
        isOpen={!!selectedOrder}
        onClose={() => setSelectedOrder(null)}
        title="Order Details"
        size="lg"
      >
        {selectedOrder && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-gray-500">Master Order ID</p>
                <p className="font-mono text-sm">{selectedOrder.masterOrderId}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Child Order ID</p>
                <p className="font-mono text-sm">{selectedOrder.childOrderId || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Symbol</p>
                <p className="font-medium">{selectedOrder.symbol}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Side</p>
                <p className="font-medium">
                  <Badge variant={selectedOrder.side === 'buy' ? 'success' : 'danger'}>
                    {selectedOrder.side.toUpperCase()}
                  </Badge>
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Type</p>
                <p className="font-medium capitalize">{selectedOrder.type}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Mode</p>
                <p className="font-medium">
                  <Badge variant={selectedOrder.mirrorMode === 'live' ? 'danger' : 'info'}>
                    {selectedOrder.mirrorMode}
                  </Badge>
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Master Quantity</p>
                <p className="font-medium">{formatNumber(selectedOrder.masterQuantity)} lots</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Child Quantity</p>
                <p className="font-medium">{formatNumber(selectedOrder.childQuantity)} lots</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Master Price</p>
                <p className="font-mono font-medium">{selectedOrder.masterPrice.toFixed(5)}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Child Price</p>
                <p className="font-mono font-medium">{selectedOrder.childPrice?.toFixed(5) || 'N/A'}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Slippage</p>
                <p className="font-medium">
                  {selectedOrder.slippagePips !== undefined
                    ? `${selectedOrder.slippagePips >= 0 ? '+' : ''}{selectedOrder.slippagePips.toFixed(1)} pips`
                    : 'N/A'}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Status</p>
                <p className="font-medium"><StatusBadge status={selectedOrder.status} /></p>
              </div>
              <div>
                <p className="text-sm text-gray-500">Created</p>
                <p className="font-medium">{formatDateTime(selectedOrder.metadata.createdAt)}</p>
              </div>
              {selectedOrder.filledAt && (
                <div>
                  <p className="text-sm text-gray-500">Filled At</p>
                  <p className="font-medium">{formatDateTime(selectedOrder.filledAt)}</p>
                </div>
              )}
              {selectedOrder.rejectedReason && (
                <div className="col-span-2">
                  <p className="text-sm text-gray-500">Rejection Reason</p>
                  <p className="text-red-600 dark:text-red-400">{selectedOrder.rejectedReason}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}