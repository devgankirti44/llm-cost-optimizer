'use client';

import React from 'react';
import { WorkloadOptimizationSummary } from '@/lib/cost-engine';
import { HeadlineTrio } from './HeadlineTrio';
import { LeverWaterfall } from './LeverWaterfall';
import { PerLineComparison } from './PerLineComparison';
import { HonestZeroState } from './HonestZeroState';
import { BranchCTAs } from './BranchCTAs';

interface ResultsViewProps {
  result: WorkloadOptimizationSummary;
  onReset: () => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({ result, onReset }) => {
  if (result.noSafeSaving || result.baselineTotalCost < 50) {
    return <HonestZeroState result={result} onReset={onReset} />;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-white">Optimization Blueprint</h2>
          <p className="text-sm text-slate-400">
            Deterministic step-down execution with strict quality retention
          </p>
        </div>
        <button
          onClick={onReset}
          className="text-xs text-slate-400 hover:text-white px-3 py-1.5 border border-slate-700 rounded-lg hover:border-slate-500 transition"
        >
          Edit Workload
        </button>
      </div>

      <HeadlineTrio result={result} />
      <LeverWaterfall result={result} />
      <PerLineComparison lineResults={result.lineResults} />
      <BranchCTAs result={result} />
    </div>
  );
};
