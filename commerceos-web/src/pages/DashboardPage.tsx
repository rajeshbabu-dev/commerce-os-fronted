/* =============================================================================
   CommerceOS — Dashboard Page
   =============================================================================
   Operational analytics and KPI workspace inspired by Reference 1 (Dribbble 27195047),
   with live health checks, KPI metrics, Quick Actions, and Account Info per FRONTEND-SPEC.md.
   ============================================================================= */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Boxes,
  Users,
  FileText,
  AlertTriangle,
  Zap,
  CheckSquare,
  ArrowRight,
  ShieldCheck,
  Server,
  Activity,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { checkHealth, type HealthResponse } from '../api/health';
import PageHeader from '../components/layout/PageHeader';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import StatCard from '../components/common/StatCard';

const quickActions = [
  {
    title: 'View Inventory',
    description: 'Check stock levels, SKU movements & reorder triggers',
    to: '/inventory',
    icon: <Boxes className="w-4 h-4 text-primary-600 dark:text-primary-400" />,
    badgeColor: 'border-l-primary-600 dark:border-l-primary-400',
  },
  {
    title: 'Browse Recommendations',
    description: 'Review Claude LLM autonomous replenishment insights',
    to: '/recommendations',
    icon: <Zap className="w-4 h-4 text-purple-600 dark:text-purple-400" />,
    badgeColor: 'border-l-purple-600 dark:border-l-purple-400',
  },
  {
    title: 'Pending Approvals',
    description: 'Review multi-tier purchase authorization queue',
    to: '/approvals',
    icon: <CheckSquare className="w-4 h-4 text-amber-600 dark:text-amber-400" />,
    badgeColor: 'border-l-amber-600 dark:border-l-amber-400',
  },
  {
    title: 'Purchase Orders',
    description: 'Create multi-line procurement orders and track status',
    to: '/purchase-orders',
    icon: <FileText className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />,
    badgeColor: 'border-l-cyan-600 dark:border-l-cyan-400',
  },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthError, setHealthError] = useState<string | null>(null);

  useEffect(() => {
    checkHealth()
      .then(setHealth)
      .catch(() => setHealthError('Backend unreachable'));
  }, []);

  const isAdmin = user?.roles?.some((r) => r.includes('ADMIN')) ?? false;
  const isViewer = user?.roles?.some((r) => r.includes('VIEWER')) ?? false;

  const primaryIdentity = isAdmin
    ? (user?.companyName || user?.username || 'Commerce Store')
    : (user?.email || user?.username || 'Viewer');

  const roleLabel = isAdmin ? 'Administrator' : isViewer ? 'Viewer' : (user?.roles?.[0] ?? 'Operator');

  return (
    <div className="page-container">
      {/* Page Header */}
      <PageHeader
        title={`Welcome back, ${primaryIdentity}`}
        subtitle={`${roleLabel} Workspace — Real-time operational metrics and procurement intelligence`}
        badge={<Badge variant="info">{roleLabel}</Badge>}
      />

      {/* System Health Heartbeat Banner */}
      <Card className="p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-3 h-3 rounded-full shrink-0 ${
                health
                  ? 'bg-emerald-500 animate-pulse'
                  : healthError
                  ? 'bg-rose-500'
                  : 'bg-amber-400 animate-pulse'
              }`}
            />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Server className="w-4 h-4 text-slate-400 dark:text-slate-500" /> System Engine Status
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                {health
                  ? `${health.service} is ${health.status} — synchronized at ${new Date(
                      health.timestamp,
                    ).toLocaleTimeString()}`
                  : healthError
                  ? 'Unable to reach backend service'
                  : 'Checking backend status...'}
              </p>
            </div>
          </div>
          <span
            className={`inline-flex items-center self-start sm:self-auto px-2.5 py-1 rounded-full text-xs font-semibold ${
              health
                ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800'
                : healthError
                ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-800 dark:text-rose-300 border border-rose-200 dark:border-rose-800'
                : 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
            }`}
          >
            {health ? 'Healthy & Online' : healthError ? 'Offline' : 'Checking...'}
          </span>
        </div>
      </Card>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Inventory Health"
          value="--"
          subtitle="% of SKUs in safety band"
          delta={{ value: '+2.4%', isPositive: true }}
          icon={<Boxes className="w-5 h-5 text-primary-600 dark:text-primary-400" />}
        />
        <StatCard
          title="Supplier Score"
          value="--"
          subtitle="Fulfillment rating"
          delta={{ value: '+1.1%', isPositive: true }}
          icon={<Users className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />}
        />
        <StatCard
          title="Open POs"
          value="--"
          subtitle="Orders in pipeline"
          icon={<FileText className="w-5 h-5 text-amber-600 dark:text-amber-400" />}
        />
        <StatCard
          title="Stockout Risk"
          value="--"
          subtitle="SKUs below threshold"
          icon={<AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400" />}
        />
      </div>

      {/* Quick Actions Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary-600 dark:text-primary-400" /> Quick Actions
          </h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {quickActions.map((action) => (
            <Link
              key={action.to}
              to={action.to}
              className={`block card border-l-4 ${action.badgeColor} hover:shadow-md hover:border-slate-300 dark:hover:border-slate-600 transition-all group p-5`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-800/80 border border-slate-100 dark:border-slate-700/80">
                    {action.icon}
                  </div>
                  <h3 className="font-semibold text-sm text-slate-900 dark:text-white group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">
                    {action.title}
                  </h3>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-primary-600 dark:group-hover:text-primary-400 group-hover:translate-x-0.5 transition-all" />
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 pl-10">
                {action.description}
              </p>
            </Link>
          ))}
        </div>
      </div>

      {/* Account Info Card */}
      <Card className="p-5">
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3 mb-4">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-primary-600 dark:text-primary-400" /> Account Info
          </h2>
          <Badge variant="neutral">Verified</Badge>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          <div>
            <span className="text-slate-400 dark:text-slate-500 block font-medium">Username</span>
            <span className="text-slate-900 dark:text-white font-semibold mt-0.5 block">
              {user?.username ?? '--'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 dark:text-slate-500 block font-medium">Email</span>
            <span className="text-slate-900 dark:text-white font-semibold mt-0.5 block">
              {user?.email ?? '--'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 dark:text-slate-500 block font-medium">Roles</span>
            <span className="text-slate-900 dark:text-white font-semibold mt-0.5 block font-mono">
              {user?.roles?.join(', ') ?? '--'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 dark:text-slate-500 block font-medium">Permissions</span>
            <span className="text-slate-900 dark:text-white font-semibold mt-0.5 block">
              {user?.permissions?.length ?? 0} permissions
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
}
