/* =============================================================================
   CommerceOS — What-If Inventory & Procurement Simulator
   =============================================================================
   Sandboxed parameter simulation to test sensitivity of stockout probability,
   safety stock requirements, and reorder dates against supply chain disruptions.
   ============================================================================= */

import { useState } from 'react';
import Dialog from '../ui/Dialog';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { Sliders, AlertTriangle, TrendingUp, Clock, ShieldCheck, DollarSign } from 'lucide-react';

export interface WhatIfSimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function WhatIfSimulatorModal({ isOpen, onClose }: WhatIfSimulatorModalProps) {
  // Baseline inputs
  const [currentStock, setCurrentStock] = useState(120);
  const [baseDailyDemand, setBaseDailyDemand] = useState(15);
  const [baseLeadTime, setBaseLeadTime] = useState(7);
  const [unitCost, setUnitCost] = useState(45);

  // Simulation adjustments
  const [demandChangePct, setDemandChangePct] = useState(20); // +20% demand
  const [leadTimeDelayDays, setLeadTimeDelayDays] = useState(5); // +5 days lead time
  const [priceChangePct, setPriceChangePct] = useState(10); // +10% price change

  // Simulated calculations
  const simDailyDemand = Math.max(1, Math.round(baseDailyDemand * (1 + demandChangePct / 100)));
  const simLeadTime = Math.max(1, baseLeadTime + leadTimeDelayDays);
  const simUnitCost = Number((unitCost * (1 + priceChangePct / 100)).toFixed(2));

  // Days of inventory left
  const baselineDaysCover = Math.round(currentStock / baseDailyDemand);
  const simDaysCover = Math.round(currentStock / simDailyDemand);

  // Dynamic Safety Stock calculation (Z = 1.65 for 95% service level)
  const baseSafetyStock = Math.round(1.65 * Math.sqrt(baseLeadTime * (baseDailyDemand * 0.2) ** 2));
  const simSafetyStock = Math.round(1.65 * Math.sqrt(simLeadTime * (simDailyDemand * 0.3) ** 2));

  // Reorder quantity calculation
  const simReorderQuantity = Math.max(0, simDailyDemand * simLeadTime + simSafetyStock - currentStock);
  const simProcurementBudget = (simReorderQuantity * simUnitCost).toFixed(2);

  // Risk classification
  const isHighRisk = simDaysCover < simLeadTime;

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      title="What-If Inventory Simulator"
      description="Sandboxed scenario modeling for demand shocks, supplier delays, and inflation"
      maxWidth="xl"
    >
      <div className="space-y-6">
        {/* Scenario Sliders Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-slate-50 dark:bg-slate-800/60 rounded-xl border border-slate-200/80 dark:border-slate-700">
          <div>
            <div className="flex justify-between items-center mb-1 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Demand Shift</span>
              <Badge variant={demandChangePct > 0 ? 'warning' : 'neutral'}>
                {demandChangePct > 0 ? `+${demandChangePct}%` : `${demandChangePct}%`}
              </Badge>
            </div>
            <input
              type="range"
              min="-50"
              max="100"
              step="5"
              value={demandChangePct}
              onChange={(e) => setDemandChangePct(parseInt(e.target.value, 10))}
              className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer"
            />
            <p className="text-[11px] text-slate-400 mt-1">{simDailyDemand} units / day</p>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Supplier Delay</span>
              <Badge variant={leadTimeDelayDays > 0 ? 'danger' : 'success'}>
                +{leadTimeDelayDays} Days
              </Badge>
            </div>
            <input
              type="range"
              min="0"
              max="30"
              step="1"
              value={leadTimeDelayDays}
              onChange={(e) => setLeadTimeDelayDays(parseInt(e.target.value, 10))}
              className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer"
            />
            <p className="text-[11px] text-slate-400 mt-1">{simLeadTime} days total lead</p>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1 text-xs">
              <span className="font-semibold text-slate-700 dark:text-slate-300">Unit Price Impact</span>
              <Badge variant="info">{priceChangePct > 0 ? `+${priceChangePct}%` : `${priceChangePct}%`}</Badge>
            </div>
            <input
              type="range"
              min="-20"
              max="50"
              step="5"
              value={priceChangePct}
              onChange={(e) => setPriceChangePct(parseInt(e.target.value, 10))}
              className="w-full h-1.5 bg-slate-200 dark:bg-slate-700 rounded-lg appearance-none cursor-pointer"
            />
            <p className="text-[11px] text-slate-400 mt-1">${simUnitCost} / unit</p>
          </div>
        </div>

        {/* Risk Warning Alert */}
        {isHighRisk ? (
          <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/60 rounded-xl flex items-start gap-3 text-rose-800 dark:text-rose-300 text-xs animate-fade-in">
            <AlertTriangle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Stockout Risk Imminent in Simulated Scenario</p>
              <p className="text-[11px] mt-0.5 text-rose-700 dark:text-rose-300/90">
                Current inventory will deplete in {simDaysCover} days, but supplier delivery will take {simLeadTime} days. Stockout window: {simLeadTime - simDaysCover} days without buffer.
              </p>
            </div>
          </div>
        ) : (
          <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 rounded-xl flex items-start gap-3 text-emerald-800 dark:text-emerald-300 text-xs animate-fade-in">
            <ShieldCheck className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Supply Chain Parameters Resilient</p>
              <p className="text-[11px] mt-0.5 text-emerald-700 dark:text-emerald-300/90">
                Stock cover of {simDaysCover} days comfortably exceeds the simulated lead time of {simLeadTime} days.
              </p>
            </div>
          </div>
        )}

        {/* Impact Comparison Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
          <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <p className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" /> Stock Runout
            </p>
            <p className="text-lg font-bold font-mono text-slate-900 dark:text-white mt-1">
              {simDaysCover} <span className="text-xs font-normal text-slate-400">days</span>
            </p>
            <p className="text-[10px] text-slate-400">Baseline: {baselineDaysCover} days</p>
          </div>

          <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <p className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Safety Buffer
            </p>
            <p className="text-lg font-bold font-mono text-slate-900 dark:text-white mt-1">
              {simSafetyStock} <span className="text-xs font-normal text-slate-400">units</span>
            </p>
            <p className="text-[10px] text-slate-400">Baseline: {baseSafetyStock} units</p>
          </div>

          <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <p className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <TrendingUp className="w-3.5 h-3.5" /> Suggested Order
            </p>
            <p className="text-lg font-bold font-mono text-slate-900 dark:text-white mt-1">
              {simReorderQuantity} <span className="text-xs font-normal text-slate-400">units</span>
            </p>
            <p className="text-[10px] text-slate-400">Target buffer maintained</p>
          </div>

          <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <p className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
              <DollarSign className="w-3.5 h-3.5" /> Capital Outlay
            </p>
            <p className="text-lg font-bold font-mono text-slate-900 dark:text-white mt-1">
              ${simProcurementBudget}
            </p>
            <p className="text-[10px] text-slate-400">At ${simUnitCost}/unit</p>
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close Simulation
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              setDemandChangePct(0);
              setLeadTimeDelayDays(0);
              setPriceChangePct(0);
            }}
          >
            Reset Parameters
          </Button>
        </div>
      </div>
    </Dialog>
  );
}
