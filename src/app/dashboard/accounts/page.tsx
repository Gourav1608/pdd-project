'use client';

import { useState } from 'react';
import { useAccounts, useCreateAccount, useUpdateAccount, useDeleteAccount } from '@/lib/hooks/useAccounts';
import { AccountForm } from '@/components/forms';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui';
import { Button } from '@/components/ui';
import { Badge, StatusBadge } from '@/components/ui';
import { Table, Pagination } from '@/components/ui';
import type { Column } from '@/components/ui';
import { Modal, ConfirmDialog } from '@/components/ui';
import { Select } from '@/components/ui';
import { formatCurrency, formatNumber, classNames } from '@/lib/utils/format';
import { Plus, Edit, Trash2, Search, Filter, MoreHorizontal } from 'lucide-react';
import type { IAccount, AccountType, AccountStatus } from '@/lib/types';

export default function AccountsPage() {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(20);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<AccountType | ''>('');
  const [statusFilter, setStatusFilter] = useState<AccountStatus | ''>('');
  const [showForm, setShowForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState<IAccount | null>(null);
  const [deletingAccount, setDeletingAccount] = useState<IAccount | null>(null);

  const { data: accountsData, isLoading, refetch } = useAccounts({
    page,
    limit,
    search,
    type: typeFilter || undefined,
    status: statusFilter || undefined,
    sortBy: 'createdAt',
    sortOrder: 'desc',
  });

  const createMutation = useCreateAccount();
  const updateMutation = useUpdateAccount();
  const deleteMutation = useDeleteAccount();

  const handleCreate = async (data: any) => {
    await createMutation.mutateAsync(data);
    setShowForm(false);
    refetch();
  };

  const handleUpdate = async (data: any) => {
    if (editingAccount) {
      await updateMutation.mutateAsync({ accountId: editingAccount.accountId, data });
      setEditingAccount(null);
      setShowForm(false);
      refetch();
    }
  };

  const handleDelete = async () => {
    if (deletingAccount) {
      await deleteMutation.mutateAsync(deletingAccount.accountId);
      setDeletingAccount(null);
      refetch();
    }
  };

  const openCreateForm = () => {
    setEditingAccount(null);
    setShowForm(true);
  };

  const openEditForm = (account: IAccount) => {
    setEditingAccount(account);
    setShowForm(true);
  };

  const columns: Column<IAccount>[] = [
    {
      key: 'accountId',
      header: 'Account ID',
      render: (row: IAccount) => (
        <span className="font-mono text-sm font-medium">{row.accountId}</span>
      ),
    },
    {
      key: 'name',
      header: 'Name',
      render: (row: IAccount) => (
        <div>
          <p className="font-medium">{row.name}</p>
          <p className="text-xs text-gray-500">{row.broker} • {row.brokerAccountId}</p>
        </div>
      ),
    },
    {
      key: 'type',
      header: 'Type',
      render: (row: IAccount) => (
        <Badge variant={row.type === 'master' ? 'info' : 'default'}>
          {row.type === 'master' ? 'Master' : 'Child'}
        </Badge>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      render: (row: IAccount) => <StatusBadge status={row.status} />,
    },
    {
      key: 'capital',
      header: 'Capital',
      render: (row: IAccount) => (
        <div className="text-right">
          <p className="font-medium">{formatCurrency(row.capital, row.currency)}</p>
          <p className="text-xs text-gray-500">Equity: {formatCurrency(row.equity, row.currency)}</p>
        </div>
      ),
      align: 'right',
    },
    {
      key: 'margin',
      header: 'Margin',
      render: (row: IAccount) => (
        <div className="text-right text-sm">
          <p className="font-medium">{formatNumber(row.availableMargin)}</p>
          <p className="text-xs text-gray-500">Used: {formatNumber(row.usedMargin)}</p>
        </div>
      ),
      align: 'right',
    },
    {
      key: 'mirroring',
      header: 'Mirroring',
      render: (row: IAccount) => {
        if (row.type === 'master') return <span className="text-gray-400 text-sm">—</span>;
        return row.mirrorConfig?.isEnabled ? (
          <Badge variant="success" size="sm">Enabled ({row.mirrorConfig.capitalRatio}%)</Badge>
        ) : (
          <Badge variant="neutral" size="sm">Disabled</Badge>
        );
      },
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row: IAccount) => (
        <div className="flex items-center gap-2 justify-end">
          <Button variant="ghost" size="sm" onClick={() => openEditForm(row)}>
            <Edit className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => setDeletingAccount(row)} className="text-red-600 hover:text-red-700">
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Accounts</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">
            Manage master and child trading accounts
          </p>
        </div>
        <Button onClick={openCreateForm} leftIcon={<Plus className="w-4 h-4" />}>
          Add Account
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search accounts..."
              value={search}
              onChange={e => { setSearch(e.target.value); setPage(1); }}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="flex gap-2">
            <Select
              options={[
                { value: '', label: 'All Types' },
                { value: 'master', label: 'Master' },
                { value: 'child', label: 'Child' },
              ]}
              value={typeFilter}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => { setTypeFilter(e.target.value as AccountType); setPage(1); }}
              className="w-40"
            />
            <Select
              options={[
                { value: '', label: 'All Status' },
                { value: 'active', label: 'Active' },
                { value: 'disabled', label: 'Disabled' },
                { value: 'pending', label: 'Pending' },
                { value: 'error', label: 'Error' },
              ]}
              value={statusFilter}
              onChange={(e: React.ChangeEvent<HTMLSelectElement>) => { setStatusFilter(e.target.value as AccountStatus); setPage(1); }}
              className="w-40"
            />
          </div>
        </div>
      </Card>

      {/* Accounts Table */}
      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="p-8 text-center">
              <div className="flex items-center justify-center gap-2 text-gray-500">
                <svg className="animate-spin h-6 w-6 text-blue-600" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Loading accounts...
              </div>
            </div>
          ) : accountsData?.data.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              No accounts found. Click "Add Account" to create one.
            </div>
          ) : (
            <>
              <Table
                columns={columns}
                data={accountsData.data}
                keyExtractor={row => row.accountId}
                striped
                hoverable
              />
              <Pagination
                currentPage={accountsData.pagination.page}
                totalPages={accountsData.pagination.totalPages}
                totalItems={accountsData.pagination.total}
                itemsPerPage={accountsData.pagination.limit}
                onPageChange={setPage}
                onItemsPerPageChange={setLimit}
              />
            </>
          )}
        </CardContent>
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditingAccount(null); }}
        title={editingAccount ? `Edit ${editingAccount.name}` : 'Create New Account'}
        size="xl"
      >
        <AccountForm
          initialData={editingAccount || undefined}
          onSubmit={editingAccount ? handleUpdate : handleCreate}
          onCancel={() => { setShowForm(false); setEditingAccount(null); }}
          isEditing={!!editingAccount}
          loading={createMutation.isPending || updateMutation.isPending}
        />
      </Modal>

      {/* Delete Confirm Modal */}
      <ConfirmDialog
        isOpen={!!deletingAccount}
        onClose={() => setDeletingAccount(null)}
        onConfirm={handleDelete}
        title="Delete Account"
        message={`Are you sure you want to delete "${deletingAccount?.name}" (${deletingAccount?.accountId})? This action cannot be undone.`}
        confirmText="Delete"
        variant="danger"
        loading={deleteMutation.isPending}
      />
    </div>
  );
}