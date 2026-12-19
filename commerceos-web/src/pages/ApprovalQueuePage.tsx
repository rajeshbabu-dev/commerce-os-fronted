/* =============================================================================
   CommerceOS — Approval Queue Page
   =============================================================================
   Multi-tier authorization queue with self-approval policy guardrails and comments.
   ============================================================================= */

import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  usePendingApprovalsQuery,
  useDecideApprovalMutation,
} from '../hooks/useApprovalQuery';
import type { ApprovalRequestResponse } from '../api/workflow';
import PageHeader from '../components/layout/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Dialog from '../components/ui/Dialog';
import StatCard from '../components/common/StatCard';
import StatusBadge from '../components/common/StatusBadge';
import { AlertCircle, CheckSquare, Clock, ShieldCheck, ArrowRight } from 'lucide-react';

function DecisionModal({
  approval,
  currentUserId,
  onClose,
  onDecide,
  isPending,
}: {
  approval: ApprovalRequestResponse;
  currentUserId: string | undefined;
  onClose: () => void;
  onDecide: (action: 'APPROVE' | 'REJECT' | 'REQUEST_CHANGES', comment: string) => void;
  isPending: boolean;
}) {
  const [comment, setComment] = useState('');
  const isSelfApproval = currentUserId === approval.submittedBy;

  return (
    <Dialog
      isOpen={true}
      onClose={onClose}
      title="Review Approval"
      description={`PO Entity: ${approval.entityId.slice(0, 8)}... — Role: ${approval.assignedRole || 'Approver'}`}
    >
      <div className="space-y-4">
        {isSelfApproval && (
          <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 text-amber-800 dark:text-amber-300 text-xs rounded-lg flex items-start gap-2 animate-fade-in">
            <AlertCircle className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <span>
              ⚠ Self-approval forbidden. Another manager must review this PO.
            </span>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Review Comment (Optional)
          </label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            rows={3}
            className="input-field h-auto py-2"
            placeholder="Add operational feedback or rationale..."
          />
        </div>

        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <button
            onClick={() => onDecide('REQUEST_CHANGES', comment)}
            disabled={isPending}
            className="px-3 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/50 hover:bg-amber-100 dark:hover:bg-amber-900/50 rounded-md transition-colors disabled:opacity-50"
          >
            Request Changes
          </button>
          <button
            onClick={() => onDecide('REJECT', comment)}
            disabled={isPending}
            className="px-3 py-1.5 text-xs font-semibold text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/50 rounded-md transition-colors disabled:opacity-50"
          >
            Reject
          </button>
          <button
            onClick={() => onDecide('APPROVE', comment)}
            disabled={isPending || isSelfApproval}
            className="btn-primary text-xs font-semibold h-8 px-3 rounded-md disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Approve
          </button>
        </div>
      </div>
    </Dialog>
  );
}

export default function ApprovalQueuePage() {
  const { user } = useAuth();
  const [selectedApproval, setSelectedApproval] = useState<ApprovalRequestResponse | null>(null);

  const { data: pagedData, isLoading, error } = usePendingApprovalsQuery();
  const approvals = pagedData?.content ?? [];

  const decideMutation = useDecideApprovalMutation();

  const handleDecide = (
    action: 'APPROVE' | 'REJECT' | 'REQUEST_CHANGES',
    comment: string,
  ) => {
    if (!selectedApproval) return;
    decideMutation.mutate(
      {
        id: selectedApproval.id,
        decision: { action, comment: comment.trim() || undefined },
      },
      {
        onSuccess: () => setSelectedApproval(null),
      },
    );
  };

  const selfApprovalCount = approvals.filter((a) => a.submittedBy === user?.id).length;
  const readyCount = approvals.length - selfApprovalCount;

  return (
    <div className="page-container">
      {/* Page Header */}
      <PageHeader
        title="Approval Queue"
        subtitle="Multi-tier purchase order authorization workflows with automated compliance checks"
        badge={<Badge variant="warning">{approvals.length} Pending</Badge>}
      />

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        <StatCard
          title="Pending Approvals"
          value={approvals.length}
          subtitle="Orders requiring action"
          icon={<Clock className="w-5 h-5 text-amber-600 dark:text-amber-400" />}
        />
        <StatCard
          title="Cannot Self-Approve"
          value={selfApprovalCount}
          subtitle="Own submissions"
          icon={<ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />}
        />
        <StatCard
          title="Ready for Review"
          value={readyCount}
          subtitle="Eligible for action"
          icon={<CheckSquare className="w-5 h-5 text-primary-600 dark:text-primary-400" />}
        />
      </div>

      {/* Pending Table */}
      {isLoading ? (
        <Card className="p-8 text-center text-slate-500 dark:text-slate-400 text-sm">
          Loading pending approvals...
        </Card>
      ) : error ? (
        <Card className="p-6 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60">
          Failed to load approvals. Please try again.
        </Card>
      ) : approvals.length === 0 ? (
        <Card className="p-12 text-center text-slate-400 dark:text-slate-500 text-sm">
          <CheckSquare className="w-8 h-8 mx-auto mb-2 text-emerald-500" />
          No pending approvals. All caught up! 🎉
        </Card>
      ) : (
        <div className="space-y-4">
          {/* Card list for approvals */}
          <div className="grid grid-cols-1 gap-4">
            {approvals.map((item) => {
              const isOwnSubmission = user?.id === item.submittedBy;
              return (
                <Card key={item.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-slate-900 dark:text-white">
                        {(item.entityType || 'PURCHASE_ORDER').replace('_', ' ')}
                      </span>
                      <Badge variant="neutral">Entity: {item.entityId}</Badge>
                      <StatusBadge status={item.status || 'PENDING'} />
                    </div>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Submitted by <span className="font-semibold text-slate-700 dark:text-slate-300">{item.submitterName || item.submittedBy || 'System'}</span> &middot; Assigned to <span className="font-mono text-slate-600 dark:text-slate-400">{item.assignedRole}</span>
                    </p>
                    {isOwnSubmission && (
                      <p className="text-xs text-amber-600 dark:text-amber-400 font-medium">
                        ⚠ Self-approval forbidden. Another manager must review this PO.
                      </p>
                    )}
                  </div>
                  <div className="flex items-center justify-end">
                    <Button
                      variant="primary"
                      size="sm"
                      rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
                      onClick={() => setSelectedApproval(item)}
                    >
                      Review
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Decision Modal */}
      {selectedApproval && (
        <DecisionModal
          approval={selectedApproval}
          currentUserId={user?.id}
          onClose={() => setSelectedApproval(null)}
          onDecide={handleDecide}
          isPending={decideMutation.isPending}
        />
      )}
    </div>
  );
}
