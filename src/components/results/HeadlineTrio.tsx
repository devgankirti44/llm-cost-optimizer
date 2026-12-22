'use client';

import React from 'react';
import { WorkloadOptimizationSummary } from '@/lib/cost-engine';

export const HeadlineTrio: React.FC<{ result: WorkloadOptimizationSummary }> = ({ result }) => {
  const currency = (val: number) =>
    `$${val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
          Baseline Monthly Spend
        </span>
        <div className="text-2xl font-bold text-white mt-1">
          {currency(result.baselineTotalCost)}
        </div>
        <span className="text-xs text-slate-500">Unoptimized current tier</span>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
          Optimized Monthly Spend
        </span>
        <div className="text-2xl font-bold text-emerald-400 mt-1">
          {currency(result.optimizedTotalCost)}
        </div>
        <span className="text-xs text-slate-500">Post 5-lever step-down</span>
      </div>

      <div className="bg-emerald-950/30 border border-emerald-800/50 rounded-xl p-5">
        <span className="text-xs font-medium text-emerald-400 uppercase tracking-wider">
          Deterministic Net Savings
        </span>
        <div className="text-2xl font-bold text-emerald-300 mt-1">
          {currency(result.totalSavingsMonthly)}{' '}
          <span className="text-sm font-normal text-emerald-400">
            (-{result.totalSavingsPct.toFixed(1)}%)
          </span>
        </div>
        <span className="text-xs text-emerald-500">
          ${(result.totalSavingsMonthly * 12).toLocaleString('en-US', { maximumFractionDigits: 0 })}/year reduction
        </span>
      </div>
    </div>
  );
};
