/* =============================================================================
   CommerceOS — Enterprise AppShell Layout
   =============================================================================
   Collapsible desktop/mobile sidebar + sticky top bar + breadcrumbs +
   theme switcher + notification center + user profile menu with RBAC navigation gating.
   ============================================================================= */

import { useState } from 'react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Home,
  LayoutDashboard,
  Boxes,
  Users,
  Zap,
  FileText,
  CheckSquare,
  BarChart3,
  ListFilter,
  Shield,
  LogOut,
  Menu,
  X,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import NotificationBell from './NotificationBell';
import Breadcrumbs from './layout/Breadcrumbs';
import ThemeSwitcher from './common/ThemeSwitcher';

interface NavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
  adminOnly?: boolean;
  badge?: string;
}

const navItems: NavItem[] = [
  {
    label: 'Home',
    to: '/home',
    icon: <Home className="w-4 h-4" />,
  },
  {
    label: 'Dashboard',
    to: '/dashboard',
    icon: <LayoutDashboard className="w-4 h-4" />,
  },
  {
    label: 'Inventory',
    to: '/inventory',
    icon: <Boxes className="w-4 h-4" />,
  },
  {
    label: 'Suppliers',
    to: '/suppliers',
    icon: <Users className="w-4 h-4" />,
  },
  {
    label: 'AI Recommendations',
    to: '/recommendations',
    badge: 'AI',
    icon: <Zap className="w-4 h-4" />,
  },
  {
    label: 'Purchase Orders',
    to: '/purchase-orders',
    icon: <FileText className="w-4 h-4" />,
  },
  {
    label: 'Approvals',
    to: '/approvals',
    icon: <CheckSquare className="w-4 h-4" />,
  },
  {
    label: 'Analytics',
    to: '/analytics',
    icon: <BarChart3 className="w-4 h-4" />,
  },
  {
    label: 'Event Log',
    to: '/analytics/events',
    icon: <ListFilter className="w-4 h-4" />,
  },
  {
    label: 'User Management',
    to: '/admin/users',
    adminOnly: true,
    icon: <Shield className="w-4 h-4" />,
  },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  const isAdmin = user?.roles?.some((r) => r.includes('ADMIN')) ?? false;
  const isViewer = user?.roles?.some((r) => r.includes('VIEWER')) ?? false;

  const displayName = isAdmin
    ? (user?.companyName || user?.username || 'Commerce Store')
    : (user?.email || user?.username || 'Viewer');

  const displayRole = isAdmin
    ? 'Administrator'
    : isViewer
    ? 'Viewer'
    : (user?.roles?.[0]?.replace('ROLE_', '').replace('_', ' ') ?? 'User');

  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-surface flex antialiased text-slate-900 dark:text-slate-100 selection:bg-indigo-500 selection:text-white">
      {/* Mobile backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/60 dark:bg-black/70 backdrop-blur-xs z-40 md:hidden animate-fade-in"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed md:sticky top-0 inset-y-0 left-0 z-50 w-64 h-screen
          bg-white dark:bg-slate-900 border-r border-slate-200/80 dark:border-slate-800
          flex flex-col transform transition-transform duration-200 ease-in-out shrink-0
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          md:translate-x-0
        `}
      >
        {/* Brand header */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary-600 dark:bg-primary-500 text-white font-bold text-sm shadow-sm">
              C
            </div>
            <div className="flex flex-col">
              <span className="font-bold text-sm tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                Commerce<span className="text-primary-600 dark:text-primary-400">OS</span>
              </span>
              <span className="text-[10px] text-slate-400 dark:text-slate-500 font-medium">
                Enterprise Platform
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-[10px] font-mono font-medium px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200/60 dark:border-slate-700">
              v1.0
            </span>
            <button
              onClick={() => setSidebarOpen(false)}
              className="md:hidden p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 overflow-y-auto px-3.5 py-4 space-y-1" aria-label="Main Navigation">
          <div className="px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Workspace
          </div>
          {navItems
            .filter((item) => !item.adminOnly || user?.roles?.includes('ADMIN'))
            .map((item) => {
              const isActive =
                location.pathname === item.to ||
                (item.to !== '/home' && item.to !== '/dashboard' && location.pathname.startsWith(item.to));

              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={() => setSidebarOpen(false)}
                  className={`
                    group flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all duration-150
                    ${
                      isActive
                        ? 'bg-primary-50 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300 font-semibold shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white'
                    }
                  `}
                >
                  <div className="flex items-center gap-3">
                    <span className={isActive ? 'text-primary-600 dark:text-primary-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="inline-flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded-full bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 font-semibold border border-purple-200/60 dark:border-purple-800/60">
                      <Sparkles className="w-2.5 h-2.5" />
                      {item.badge}
                    </span>
                  )}
                </NavLink>
              );
            })}
        </nav>

        {/* User profile footer */}
        <div className="p-3.5 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg bg-white dark:bg-slate-800 border border-slate-200/70 dark:border-slate-700/80 shadow-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-7 h-7 rounded-full bg-primary-100 dark:bg-primary-900/60 text-primary-700 dark:text-primary-300 font-semibold text-xs flex items-center justify-center shrink-0">
                {initial}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-900 dark:text-white truncate leading-tight" title={displayName}>{displayName}</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 capitalize truncate">{displayRole}</p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-md transition-colors"
              title="Sign out"
              aria-label="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header Bar */}
        <header className="h-16 sticky top-0 z-30 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800 flex items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            {/* Mobile menu trigger */}
            <button
              onClick={() => setSidebarOpen(true)}
              className="md:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Open sidebar menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:block">
              <Breadcrumbs />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <ThemeSwitcher />
            <NotificationBell />
            <div className="h-4 w-px bg-slate-200 dark:bg-slate-700 hidden sm:block" />
            <span className="hidden sm:inline-flex text-xs font-mono text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md border border-slate-200/60 dark:border-slate-700">
              {new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
        </header>

        {/* Viewport Outlet */}
        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
