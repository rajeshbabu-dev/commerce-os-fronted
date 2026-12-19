/* =============================================================================
   CommerceOS — Recommendation Card Component
   =============================================================================
   Displays a single purchase recommendation with product, supplier, quantity,
   and cost breakdown in INR (₹). Uses a special violet panel for AI reasoning text.
   ============================================================================= */

import type { PurchaseRecommendationResponse } from '../api/recommendation';
import { Sparkles } from 'lucide-react';

interface RecommendationCardProps {
  recommendation: PurchaseRecommendationResponse;
  onDismiss?: (id: string) => void;
  onConvertToPO?: (recommendation: PurchaseRecommendationResponse) => void;
  isDismissing?: boolean;
}

// ---------------------------------------------------------------------------
// Urgency Badge Component
// ---------------------------------------------------------------------------

function UrgencyBadge({ urgency }: { urgency: string }) {
  switch (urgency.toUpperCase()) {
    case 'CRITICAL':
      return <span className="badge-danger">CRITICAL</span>;
    case 'HIGH':
      return <span className="badge-warning">HIGH</span>;
    case 'MEDIUM':
      return <span className="badge-info">MEDIUM</span>;
    case 'LOW':
    default:
      return <span className="badge-neutral">LOW</span>;
  }
}

// Helper to truncate long UUID strings cleanly
function formatMinimalId(id: string): string {
  if (!id) return '';
  if (id.length <= 12) return id;
  return `${id.slice(0, 8)}...`;
}

// ---------------------------------------------------------------------------
// Main Component
// ---------------------------------------------------------------------------

export default function RecommendationCard({
  recommendation,
  onDismiss,
  onConvertToPO,
  isDismissing = false,
}: RecommendationCardProps) {
  const {
    id,
    productId,
    recommendedSupplierId,
    recommendedQuantity,
    unitCost,
    estimatedTotalCost,
    urgencyLevel,
    confidenceScore,
    llmReasoning,
    status,
  } = recommendation;

  // Format currency in Indian Rupees (INR / ₹)
  const formattedUnitCost = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(unitCost);

  const formattedTotalCost = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(estimatedTotalCost);

  const confidencePercentage = Math.round(confidenceScore * 100);

  return (
    <div className="card flex flex-col justify-between space-y-4">
      {/* Header & Urgency */}
      <div>
        <div className="flex items-start justify-between gap-2 mb-2">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white font-mono" title={productId}>
              Product: {formatMinimalId(productId)}
            </h3>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5" title={recommendedSupplierId}>
              Supplier ID: <span className="font-mono text-slate-500 dark:text-slate-400">{formatMinimalId(recommendedSupplierId)}</span>
            </p>
          </div>
          <UrgencyBadge urgency={urgencyLevel} />
        </div>

        {/* Quantities & Pricing Metrics in INR */}
        <div className="grid grid-cols-3 gap-2 bg-slate-50 dark:bg-slate-800/80 p-3 rounded-lg my-3 text-center border border-slate-100 dark:border-slate-700/80">
          <div>
            <span className="block text-[11px] text-slate-500 dark:text-slate-400">Rec Qty</span>
            <span className="font-mono text-sm font-semibold text-slate-900 dark:text-white">
              {recommendedQuantity}
            </span>
          </div>
          <div>
            <span className="block text-[11px] text-slate-500 dark:text-slate-400">Unit Cost</span>
            <span className="font-mono text-xs font-semibold text-slate-900 dark:text-white">
              {formattedUnitCost}
            </span>
          </div>
          <div>
            <span className="block text-[11px] text-slate-500 dark:text-slate-400 font-medium">Est Total</span>
            <span className="font-mono text-xs font-bold text-indigo-600 dark:text-indigo-400">
              {formattedTotalCost}
            </span>
          </div>
        </div>

        {/* AI Insight Section (Reserved Violet Accent) */}
        {llmReasoning ? (
          <div className="bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800/60 text-purple-900 dark:text-purple-200 rounded-lg p-3.5 my-2 text-xs">
            <div className="flex items-center justify-between mb-1.5">
              <span className="inline-flex items-center gap-1.5 font-semibold text-purple-900 dark:text-purple-200 text-xs">
                <Sparkles className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400" />
                AI Insight
              </span>
              <span className="text-[10px] font-mono font-medium text-purple-700 dark:text-purple-300 bg-purple-100 dark:bg-purple-900/60 px-2 py-0.5 rounded-full border border-purple-200/60 dark:border-purple-700/60">
                {confidencePercentage}% confidence
              </span>
            </div>
            <p className="leading-relaxed text-purple-900 dark:text-purple-200">{llmReasoning}</p>
          </div>
        ) : (
          <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 rounded-lg p-3 my-2 text-xs text-center italic">
            AI insight unavailable
          </div>
        )}
      </div>

      {/* Action Footer */}
      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-end gap-2">
        {status !== 'DISMISSED' && onDismiss && (
          <button
            type="button"
            className="btn-secondary text-xs h-8 px-3"
            onClick={() => onDismiss(id)}
            disabled={isDismissing}
          >
            {isDismissing ? 'Dismissing...' : 'Dismiss'}
          </button>
        )}

        {status !== 'PO_CREATED' && onConvertToPO && (
          <button
            type="button"
            className="btn-primary text-xs h-8 px-3"
            onClick={() => onConvertToPO(recommendation)}
          >
            Convert to PO
          </button>
        )}

        {status === 'PO_CREATED' && (
          <span className="badge-success">
            PO Created
          </span>
        )}

        {status === 'DISMISSED' && (
          <span className="badge-neutral">
            Dismissed
          </span>
        )}
      </div>
    </div>
  );
}
