/* =============================================================================
   CommerceOS — Recommendation List Page
   =============================================================================
   Displays AI purchase recommendations, summary statistics,
   status filters (All, Open, Dismissed), and recommendation cards with AI insights.
   ============================================================================= */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import RecommendationCard from '../components/RecommendationCard';
import {
  useDismissRecommendationMutation,
  useRecommendationQuery,
} from '../hooks/useRecommendationQuery';
import type { PurchaseRecommendationResponse } from '../api/recommendation';
import PageHeader from '../components/layout/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import StatCard from '../components/common/StatCard';
import WhatIfSimulatorModal from '../components/common/WhatIfSimulatorModal';
import { Zap, AlertTriangle, DollarSign, Sliders } from 'lucide-react';

function SummaryCards({
  recommendations,
}: {
  recommendations: PurchaseRecommendationResponse[];
}) {
  const totalOpen = recommendations.filter((r) => r.status === 'OPEN').length;
  const criticalCount = recommendations.filter(
    (r) => r.urgencyLevel === 'CRITICAL' && r.status === 'OPEN',
  ).length;
  const estTotalSpend = recommendations
    .filter((r) => r.status === 'OPEN')
    .reduce((sum, r) => sum + (r.estimatedTotalCost || 0), 0);

  const formattedSpend = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 2,
  }).format(estTotalSpend);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
      <StatCard
        title="Total Open"
        value={totalOpen}
        subtitle="Actionable replenishment cues"
        icon={<Zap className="w-5 h-5 text-purple-600 dark:text-purple-400" />}
      />
      <StatCard
        title="Critical Urgency"
        value={criticalCount}
        subtitle="Immediate stockout risk"
        icon={<AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400" />}
      />
      <StatCard
        title="Est Total Spend"
        value={formattedSpend}
        subtitle="Total open purchase value"
        icon={<DollarSign className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />}
      />
    </div>
  );
}

export default function RecommendationListPage() {
  const navigate = useNavigate();
  const [selectedStatus, setSelectedStatus] = useState<string>('ALL');
  const [showSimulator, setShowSimulator] = useState(false);

  const {
    data: pagedData,
    isLoading,
    error,
  } = useRecommendationQuery(selectedStatus === 'ALL' ? undefined : selectedStatus);
  const recommendations = pagedData?.content ?? [];

  const dismissMutation = useDismissRecommendationMutation();

  const handleDismiss = (id: string) => {
    dismissMutation.mutate(id);
  };

  const handleConvertToPO = (recommendation: PurchaseRecommendationResponse) => {
    navigate('/purchase-orders', { state: { recommendation } });
  };

  const filteredRecommendations = (recommendations ?? []).filter((rec) => {
    if (selectedStatus === 'ALL') return true;
    return rec.status === selectedStatus;
  });

  const tabs = [
    { key: 'ALL', label: 'All Recommendations' },
    { key: 'OPEN', label: 'Open' },
    { key: 'DISMISSED', label: 'Dismissed' },
  ];

  return (
    <div className="page-container">
      {/* Page Header */}
      <PageHeader
        title="Purchase Recommendations"
        subtitle="Autonomous replenishment cues synthesized by Claude AI engine based on buffer margins and lead times"
        badge={<Badge variant="ai">Claude Intelligence</Badge>}
        actions={
          <Button
            variant="secondary"
            size="md"
            leftIcon={<Sliders className="w-4 h-4" />}
            onClick={() => setShowSimulator(true)}
          >
            What-If Simulator
          </Button>
        }
      />

      {/* Loading State */}
      {isLoading && (
        <Card className="text-center py-16">
          <div className="inline-flex items-center gap-2 text-slate-500 dark:text-slate-400 text-sm">
            <svg
              className="animate-spin h-5 w-5 text-primary-600"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Loading recommendations...
          </div>
        </Card>
      )}

      {/* Error State */}
      {error && (
        <Card>
          <div className="rounded-md bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 p-4 text-sm text-rose-700 dark:text-rose-300">
            Failed to load recommendations. Please try again.
          </div>
        </Card>
      )}

      {/* Content Loaded */}
      {!isLoading && !error && recommendations && (
        <>
          {/* Summary Cards */}
          <SummaryCards recommendations={recommendations} />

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

          {/* Recommendation Cards Grid */}
          {filteredRecommendations.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredRecommendations.map((rec) => (
                <RecommendationCard
                  key={rec.id}
                  recommendation={rec}
                  onDismiss={handleDismiss}
                  onConvertToPO={handleConvertToPO}
                  isDismissing={
                    dismissMutation.isPending && dismissMutation.variables === rec.id
                  }
                />
              ))}
            </div>
          ) : recommendations.length === 0 ? (
            <Card className="text-center py-16 px-6 max-w-lg mx-auto border-dashed border-2 border-slate-200 dark:border-slate-800 space-y-4">
              <div className="w-12 h-12 rounded-xl bg-purple-100 dark:bg-purple-950/60 text-purple-600 dark:text-purple-400 flex items-center justify-center mx-auto">
                <Zap className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Not Enough Data Yet</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                  Add inventory and vendor supply data to start generating autonomous AI replenishment recommendations.
                </p>
              </div>
              <div className="pt-2">
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate('/inventory')}
                >
                  Manage Inventory
                </Button>
              </div>
            </Card>
          ) : (
            <Card className="text-center py-12 text-slate-400 dark:text-slate-500 text-sm">
              No recommendations found for status &quot;{selectedStatus}&quot;.
            </Card>
          )}
        </>
      )}

      {/* What-If Simulator Modal */}
      {showSimulator && (
        <WhatIfSimulatorModal
          isOpen={showSimulator}
          onClose={() => setShowSimulator(false)}
        />
      )}
    </div>
  );
}
