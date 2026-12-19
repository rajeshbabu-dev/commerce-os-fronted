/* =============================================================================
   CommerceOS — Public Enterprise Landing Page
   =============================================================================
   Calm, high-trust, data-focused public marketing & showcase page with dark mode.
   ============================================================================= */

import { useNavigate } from 'react-router-dom';
import {
  Boxes,
  Users,
  Zap,
  FileText,
  CheckSquare,
  BarChart3,
  ShieldCheck,
  ArrowRight,
  Database,
  RefreshCw,
  Cpu,
} from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import ThemeSwitcher from '../components/common/ThemeSwitcher';

export default function LandingPage() {
  const navigate = useNavigate();

  const capabilities = [
    {
      title: 'Autonomous Stock Intelligence',
      description: 'Dynamic reorder point computation using historical lead times, buffer margins, and safety stock thresholds.',
      icon: <Boxes className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />,
    },
    {
      title: 'Vendor Network & Mapping',
      description: 'Centralized catalog mapping with SKU-level vendor costs, dynamic lead times, and fulfillment performance scores.',
      icon: <Users className="w-5 h-5 text-amber-600 dark:text-amber-400" />,
    },
    {
      title: 'AI Purchase Recommendations',
      description: 'LLM reasoning engine (Claude) analyzes stock deficits and synthesizes explainable purchase recommendations.',
      icon: <Zap className="w-5 h-5 text-purple-600 dark:text-purple-400" />,
    },
    {
      title: 'End-to-End Procurement Orders',
      description: 'One-click conversion of recommendations into structured purchase orders with vendor price validation.',
      icon: <FileText className="w-5 h-5 text-cyan-600 dark:text-cyan-400" />,
    },
    {
      title: 'Multi-Tier Policy Approval Queue',
      description: 'Role-based authorization tiers with strict self-approval guardrails and separation of duties compliance.',
      icon: <CheckSquare className="w-5 h-5 text-rose-600 dark:text-rose-400" />,
    },
    {
      title: 'Domain Event Stream & Analytics',
      description: 'Immutable 30-day domain audit log with real-time KPI aggregations, conversion funnels, and CSV data export.',
      icon: <BarChart3 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
    },
  ];

  const workflowStages = [
    { stage: '1. Detect', desc: 'Low stock event triggered on inventory deficit' },
    { stage: '2. Analyze', desc: 'AI calculates optimal vendor, quantity, and cost' },
    { stage: '3. Draft PO', desc: 'Auto-generates multi-line procurement order' },
    { stage: '4. Authorize', desc: 'Policy-enforced approvals via multi-tier queue' },
    { stage: '5. Dispatch', desc: 'PO submitted to supplier with tracked lead-time' },
    { stage: '6. Reconcile', desc: 'Stock replenished and KPIs updated in real-time' },
  ];

  return (
    <div className="min-h-screen bg-surface flex flex-col antialiased text-slate-900 dark:text-slate-100 selection:bg-indigo-500 selection:text-white">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary-600 dark:bg-primary-500 text-white flex items-center justify-center font-bold text-sm shadow-sm">
              C
            </div>
            <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-white">
              Commerce<span className="text-primary-600 dark:text-primary-400">OS</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <ThemeSwitcher />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/login')}
              className="text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            >
              Sign In
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => navigate('/signup')}
              className="shadow-xs"
            >
              Get Started
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-24 overflow-hidden border-b border-slate-200/80 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-medium bg-primary-50 dark:bg-primary-950/60 text-primary-700 dark:text-primary-300 border border-primary-200/60 dark:border-primary-800/60 shadow-xs">
              <Cpu className="w-3.5 h-3.5 text-primary-600 dark:text-primary-400" />
              <span>Next-Gen Enterprise Procurement & Supply Chain OS</span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.15]">
              Intelligent supply chains, <br className="hidden sm:inline" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 via-indigo-600 to-primary-800 dark:from-primary-400 dark:via-indigo-300 dark:to-primary-200">
                governed and automated.
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 leading-relaxed max-w-2xl mx-auto">
              CommerceOS unifies real-time inventory buffers, AI-driven purchase recommendations, supplier catalogs, and multi-tier approval workflows into one calm, audited command center.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Button
                variant="primary"
                size="lg"
                rightIcon={<ArrowRight className="w-4 h-4" />}
                onClick={() => navigate('/signup')}
                className="w-full sm:w-auto shadow-md"
              >
                Start Free Workspace
              </Button>
              <Button
                variant="secondary"
                size="lg"
                onClick={() => navigate('/login')}
                className="w-full sm:w-auto"
              >
                Sign In to Portal
              </Button>
            </div>

            {/* Micro proof points */}
            <div className="pt-8 flex flex-wrap items-center justify-center gap-8 text-xs text-slate-500 dark:text-slate-400 font-medium">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                <span>RBAC & SOC2-Ready IAM</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Database className="w-4 h-4 text-primary-600 dark:text-primary-400" />
                <span>Synchronous Event Stream</span>
              </div>
              <div className="flex items-center gap-1.5">
                <RefreshCw className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                <span>Claude AI Risk Reasoning</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Operational Lifecycle Flowchart */}
      <section className="py-20 bg-slate-50/50 dark:bg-slate-900/50 border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Closed-Loop Operational Lifecycle
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Autonomous end-to-end event choreography from stockout alert to supplier dispatch.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
            {workflowStages.map((step, idx) => (
              <Card key={idx} className="p-4 relative bg-white dark:bg-slate-800/80 flex flex-col justify-between">
                <span className="text-xs font-bold text-primary-600 dark:text-primary-400 block mb-1">{step.stage}</span>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{step.desc}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Core Capabilities Grid */}
      <section className="py-20 bg-white dark:bg-slate-900 border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Engineered for Enterprise Reliability
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Built on modular microservices with strict separation of concerns, idempotency, and audit trails.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {capabilities.map((cap, idx) => (
              <Card key={idx} className="p-6 hover:shadow-card hover:border-slate-300 dark:hover:border-slate-700 transition-all">
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 inline-block mb-4">
                  {cap.icon}
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white mb-2">
                  {cap.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  {cap.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Footer Section */}
      <section className="py-16 bg-slate-900 dark:bg-slate-950 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Ready to streamline your procurement operations?
          </h2>
          <p className="text-slate-400 text-xs sm:text-sm max-w-xl mx-auto">
            Experience real-time stock control, automated recommendations, and multi-tier approval governance today.
          </p>
          <div className="pt-2">
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate('/signup')}
              className="bg-primary-600 hover:bg-primary-500 shadow-md text-white"
            >
              Create Account
            </Button>
          </div>
        </div>
      </section>

      {/* Copyright Footer */}
      <footer className="py-8 bg-slate-950 text-slate-500 dark:text-slate-600 text-xs text-center border-t border-slate-800 dark:border-slate-900">
        <p>&copy; {new Date().getFullYear()} CommerceOS Inc. All rights reserved. Enterprise Supply Chain Platform.</p>
      </footer>
    </div>
  );
}
