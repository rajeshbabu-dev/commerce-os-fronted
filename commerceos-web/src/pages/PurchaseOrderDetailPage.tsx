/* =============================================================================
   CommerceOS — Purchase Order Detail Page
   =============================================================================
   Order inspection with line item breakdown, total amounts, and submission action.
   ============================================================================= */

import { useParams, useNavigate } from 'react-router-dom';
import {
  usePurchaseOrderQuery,
  useSubmitPurchaseOrderMutation,
} from '../hooks/useProcurementQuery';
import PageHeader from '../components/layout/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { ArrowLeft, Send, Building2, FileText, DollarSign } from 'lucide-react';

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

export default function PurchaseOrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const {
    data: order,
    isLoading,
    error,
  } = usePurchaseOrderQuery(id ?? '');

  const submitMutation = useSubmitPurchaseOrderMutation();

  const handleSubmit = () => {
    if (id) submitMutation.mutate({ id });
  };

  if (isLoading) {
    return (
      <div className="page-container">
        <Card className="text-center py-16">
          <div className="inline-flex items-center gap-2 text-slate-500 dark:text-slate-400 text-sm">
            <svg className="animate-spin h-5 w-5 text-primary-600" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
            Loading purchase order...
          </div>
        </Card>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="page-container">
        <Card className="bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 p-6 text-center">
          Failed to load purchase order. Please try again.
        </Card>
      </div>
    );
  }

  const formattedTotal = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(order.totalAmount || 0);

  return (
    <div className="page-container">
      {/* Back button */}
      <div className="mb-2">
        <button
          onClick={() => navigate('/purchase-orders')}
          className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white inline-flex items-center gap-1.5 transition-colors font-medium"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Purchase Orders
        </button>
      </div>

      <PageHeader
        title="Purchase Order"
        subtitle={`PO #${order.id} — Created on ${new Date(order.createdAt || Date.now()).toLocaleDateString()}`}
        badge={
          <span className={getStatusBadgeClass(order.status)}>
            {(order.status || '').replace('_', ' ')}
          </span>
        }
        actions={
          order.status === 'DRAFT' && (
            <Button
              variant="primary"
              size="md"
              leftIcon={<Send className="w-4 h-4" />}
              onClick={handleSubmit}
              isLoading={submitMutation.isPending}
            >
              Submit for Approval
            </Button>
          )
        }
      />

      {/* Meta Info Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <Card className="p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Supplier</p>
            <p className="text-sm font-semibold font-mono text-slate-900 dark:text-white mt-0.5">
              {order.supplierId || 'Unknown Vendor'}
            </p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Total Value</p>
            <p className="text-sm font-semibold font-mono text-slate-900 dark:text-white mt-0.5">
              {formattedTotal}
            </p>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
            <FileText className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">Line Items</p>
            <p className="text-sm font-semibold text-slate-900 dark:text-white mt-0.5">
              {order.items?.length ?? 0} Products
            </p>
          </div>
        </Card>
      </div>

      {/* Line Items Table */}
      <div className="w-full bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-card dark:shadow-card-dark">
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">Order Line Items</h3>
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono">
            {order.items?.length ?? 0} SKUs
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs sm:text-sm">
            <thead>
              <tr className="bg-slate-50/80 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                <th className="py-3 px-4">Item #</th>
                <th className="py-3 px-4">Product ID</th>
                <th className="py-3 px-4 text-right">Quantity</th>
                <th className="py-3 px-4 text-right">Unit Price</th>
                <th className="py-3 px-4 text-right">Subtotal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
              {order.items && order.items.length > 0 ? (
                order.items.map((line, idx) => (
                  <tr key={line.id || idx} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50">
                    <td className="py-3.5 px-4 font-mono text-slate-400 dark:text-slate-500">{idx + 1}</td>
                    <td className="py-3.5 px-4 font-mono text-slate-900 dark:text-white">{line.productId}</td>
                    <td className="py-3.5 px-4 text-right font-mono">{line.quantity}</td>
                    <td className="py-3.5 px-4 text-right font-mono">${line.unitPrice?.toFixed(2)}</td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-900 dark:text-white">
                      ${line.subtotal?.toFixed(2) || ((line.quantity || 0) * (line.unitPrice || 0)).toFixed(2)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-400 dark:text-slate-500 text-sm">
                    No line items attached to this purchase order.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
