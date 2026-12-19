/* =============================================================================
   CommerceOS — Purchase Order List Page
   =============================================================================
   Inspired by Reference 2 (Dribbble 22278875).
   PO list with status tabs, StatCards, StatusBadge, and dark mode support.
   ============================================================================= */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  usePurchaseOrderListQuery,
  useSubmitPurchaseOrderMutation,
} from '../hooks/useProcurementQuery';
import type { PurchaseOrderResponse } from '../api/procurement';
import PageHeader from '../components/layout/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import StatCard from '../components/common/StatCard';
import { FileText, Clock, CheckCircle2, ArrowRight, Send } from 'lucide-react';

function getStatusBadgeClass(status: string): string {
  const normalized = (status || '').toUpperCase();
  switch (normalized) {
    case 'APPROVED':
    case 'SENT':
    case 'FULFILLED':
      return 'badge-success';
    case 'PENDING_APPROVAL':
    case 'PENDING':
      return 'badge-warning';
    case 'REJECTED':
    case 'CANCELLED':
      return 'badge-danger';
    case 'DRAFT':
    default:
      return 'badge-neutral';
  }
}

function SummaryCards({ orders }: { orders: PurchaseOrderResponse[] }) {
  const totalPOs = orders.length;
  const pendingValue = orders
    .filter((o) => o.status === 'PENDING_APPROVAL')
    .reduce((sum, o) => sum + (o.totalAmount || 0), 0);
  const activeDrafts = orders.filter((o) => o.status === 'DRAFT').length;

  const formatted = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(pendingValue);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
      <StatCard
        title="Total POs"
        value={totalPOs}
        subtitle="Across all lifecycle states"
        icon={<FileText className="w-5 h-5 text-primary-600 dark:text-primary-400" />}
      />
      <StatCard
        title="Pending Value"
        value={formatted}
        subtitle="Awaiting authorization"
        icon={<Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />}
      />
      <StatCard
        title="Active Drafts"
        value={activeDrafts}
        subtitle="Unsubmitted orders"
        icon={<CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />}
      />
    </div>
  );
}

export default function PurchaseOrderListPage() {
  const navigate = useNavigate();
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');

  const {
    data: pagedData,
    isLoading,
    error,
  } = usePurchaseOrderListQuery(
    selectedStatus === 'ALL' ? undefined : selectedStatus,
  );
  const orders = pagedData?.content ?? [];

  const submitMutation = useSubmitPurchaseOrderMutation();

  const handleSubmit = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    submitMutation.mutate({ id });
  };

  const handleRowClick = (id: string) => {
    navigate(`/purchase-orders/${id}`);
  };

  const filteredOrders = (orders ?? []).filter((o) => {
    if (selectedStatus === 'ALL') return true;
    return o.status === selectedStatus;
  });

  const tabs = [
    { key: 'ALL', label: 'All Orders' },
    { key: 'DRAFT', label: 'Draft' },
    { key: 'PENDING_APPROVAL', label: 'Pending' },
    { key: 'APPROVED', label: 'Approved' },
    { key: 'REJECTED', label: 'Rejected' },
    { key: 'SENT', label: 'Sent' },
  ];

  return (
    <div className="page-container">
      {/* Page Header */}
      <PageHeader
        title="Purchase Orders"
        subtitle="Procurement workflow, vendor orders, and multi-tier approval tracking"
        badge={<Badge variant="neutral">{orders.length} Orders</Badge>}
      />

      {/* Summary Cards */}
      <SummaryCards orders={orders} />

      {/* Status Filter Tabs */}
      <Card className="p-2 mb-6">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          {tabs.map((tab) => {
            const isActive = selectedStatus === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setSelectedStatus(tab.key)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors ${
                  isActive
                    ? 'bg-primary-50 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300 border border-primary-200/80 dark:border-primary-800 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </Card>

      {/* PO Data Table */}
      {isLoading ? (
        <Card className="p-8 text-center text-slate-500 dark:text-slate-400 text-sm">
          Loading purchase orders...
        </Card>
      ) : error ? (
        <Card className="p-6 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60">
          Failed to load purchase orders. Please try again.
        </Card>
      ) : (
        <div className="w-full bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-card dark:shadow-card-dark">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50/80 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">PO ID</th>
                  <th className="py-3.5 px-4">Supplier</th>
                  <th className="py-3.5 px-4 text-right">Items</th>
                  <th className="py-3.5 px-4 text-right">Total</th>
                  <th className="py-3.5 px-4 text-center">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-slate-400 dark:text-slate-500 text-sm">
                      No purchase orders found for status &quot;{selectedStatus}&quot;.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => {
                    const formattedTotal = new Intl.NumberFormat('en-IN', {
                      style: 'currency',
                      currency: 'INR',
                      maximumFractionDigits: 2,
                    }).format(order.totalAmount || 0);

                    return (
                      <tr
                        key={order.id}
                        onClick={() => handleRowClick(order.id)}
                        className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors cursor-pointer group"
                      >
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <FileText className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors" />
                            <span className="font-mono font-semibold text-slate-900 dark:text-white">
                              {order.id.slice(0, 8)}...
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono text-xs text-slate-600 dark:text-slate-300">
                          {order.supplierId || 'Unknown Vendor'}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono text-slate-500 dark:text-slate-400">
                          {order.items?.length ?? 0}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-900 dark:text-white">
                          {formattedTotal}
                        </td>
                        <td className="py-3.5 px-4 text-center">
                          <span className={getStatusBadgeClass(order.status)}>
                            {(order.status || '').replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
                            {order.status === 'DRAFT' && (
                              <Button
                                variant="primary"
                                size="sm"
                                leftIcon={<Send className="w-3 h-3" />}
                                onClick={(e) => handleSubmit(order.id, e)}
                                isLoading={submitMutation.isPending && submitMutation.variables?.id === order.id}
                              >
                                Submit
                              </Button>
                            )}
                            <Button
                              variant="ghost"
                              size="sm"
                              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                              onClick={() => handleRowClick(order.id)}
                            >
                              Details
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
