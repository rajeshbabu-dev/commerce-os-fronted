/* =============================================================================
   CommerceOS — Domain Event Log Explorer
   =============================================================================
   Admin-facing explorer for analytics.domain_event_log with type filter,
   pagination, and CSV bulk export.
   ============================================================================= */

import { useState } from 'react';
import { useDomainEventsQuery } from '../hooks/useAnalyticsQuery';
import { exportDomainEvents } from '../api/analytics';
import PageHeader from '../components/layout/PageHeader';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import { Download, ListFilter, ChevronLeft, ChevronRight } from 'lucide-react';

const EVENT_TYPES = [
  { value: 'ALL', label: 'All Events' },
  { value: 'inventory.low-stock-detected', label: 'Low Stock Detected' },
  { value: 'recommendation.generated', label: 'Recommendation Generated' },
  { value: 'procurement.po-created', label: 'PO Created' },
  { value: 'workflow.approval-decided', label: 'Approval Decided' },
];

function formatTimestamp(iso: string): string {
  return new Date(iso).toLocaleString();
}

export default function EventLogPage() {
  const [eventType, setEventType] = useState('ALL');
  const [page, setPage] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const { data, isLoading, error } = useDomainEventsQuery({
    eventType: eventType === 'ALL' ? undefined : eventType,
    page,
  });

  async function handleExport() {
    setExporting(true);
    setExportError(null);
    try {
      const blob = await exportDomainEvents(eventType === 'ALL' ? undefined : eventType);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `domain-events-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    } catch {
      setExportError('Export failed. Please try again.');
    } finally {
      setExporting(false);
    }
  }

  function changeEventType(value: string) {
    setEventType(value);
    setPage(0);
  }

  const totalPages = data?.totalPages ?? 0;
  const canExport = Boolean(data && data.totalElements > 0);

  return (
    <div className="page-container">
      {/* Page Header */}
      <PageHeader
        title="Domain Event Log"
        subtitle="Every published domain event, captured by the analytics module (30-day retention)"
        badge={<Badge variant="neutral">Audit Stream</Badge>}
        actions={
          <Button
            variant="secondary"
            size="md"
            leftIcon={<Download className="w-4 h-4" />}
            onClick={handleExport}
            disabled={exporting || !canExport}
            isLoading={exporting}
            data-testid="export-csv"
          >
            Export CSV
          </Button>
        }
      />

      {exportError && (
        <div className="p-3 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 text-rose-700 dark:text-rose-300 text-xs rounded-lg mb-4">
          {exportError}
        </div>
      )}

      {/* Filter bar */}
      <Card className="p-4 mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <ListFilter className="w-4 h-4 text-slate-400 dark:text-slate-500" />
          <label htmlFor="event-type-filter" className="text-xs font-semibold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            Filter Event Type:
          </label>
          <select
            id="event-type-filter"
            value={eventType}
            onChange={(e) => changeEventType(e.target.value)}
            className="input-field max-w-xs"
            data-testid="event-type-filter"
          >
            {EVENT_TYPES.map((type) => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        {data && (
          <span className="text-xs text-slate-500 dark:text-slate-400 font-mono" data-testid="total-events">
            {data.totalElements} event(s)
          </span>
        )}
      </Card>

      {/* Events Table */}
      {isLoading ? (
        <Card className="p-8 text-center text-slate-500 dark:text-slate-400 text-sm">
          Loading events...
        </Card>
      ) : error ? (
        <Card className="p-6 bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800/60">
          Failed to load event log.
        </Card>
      ) : (
        <div className="w-full bg-white dark:bg-slate-900 rounded-xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-card dark:shadow-card-dark">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs sm:text-sm">
              <thead>
                <tr className="bg-slate-50/80 dark:bg-slate-800/60 border-b border-slate-200/80 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider text-[11px]">
                  <th className="py-3.5 px-4">Timestamp</th>
                  <th className="py-3.5 px-4">Event Type</th>
                  <th className="py-3.5 px-4">Correlation ID</th>
                  <th className="py-3.5 px-4">Payload Summary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300 font-mono text-xs">
                {data?.content.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-12 text-center text-slate-400 dark:text-slate-500 font-sans text-sm">
                      No events found.
                    </td>
                  </tr>
                ) : (
                  data?.content.map((ev) => (
                    <tr
                      key={ev.id}
                      data-testid="event-row"
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors"
                    >
                      <td className="py-3.5 px-4 whitespace-nowrap text-slate-500 dark:text-slate-400">
                        {formatTimestamp(ev.occurredAt)}
                      </td>
                      <td className="py-3.5 px-4 font-sans">
                        <Badge variant="ai">{ev.eventType}</Badge>
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 dark:text-slate-400">
                        {ev.correlationId ? `${ev.correlationId.slice(0, 8)}...` : '--'}
                      </td>
                      <td className="py-3.5 px-4 max-w-xs truncate text-slate-600 dark:text-slate-300">
                        {JSON.stringify(ev.payload)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination bar */}
          {totalPages > 1 && (
            <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50 flex items-center justify-between">
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Page {page + 1} of {totalPages}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<ChevronLeft className="w-3.5 h-3.5" />}
                  disabled={page <= 0}
                  onClick={() => setPage((p) => p - 1)}
                >
                  Previous
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  rightIcon={<ChevronRight className="w-3.5 h-3.5" />}
                  disabled={page >= totalPages - 1}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
