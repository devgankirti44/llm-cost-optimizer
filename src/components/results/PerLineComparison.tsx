'use client';

import React from 'react';
import { LineOptimizationResult } from '@/lib/cost-engine';

export const PerLineComparison: React.FC<{ lineResults: LineOptimizationResult[] }> = ({
  lineResults,
}) => {
  const getRiskBadge = (band: string) => {
    switch (band) {
      case 'none':
        return <span className="px-2 py-0.5 rounded text-xs bg-slate-800 text-slate-300">Identical</span>;
      case 'low':
        return <span className="px-2 py-0.5 rounded text-xs bg-emerald-950 text-emerald-400 border border-emerald-800">Low Risk (-1 to -2)</span>;
      case 'medium':
        return <span className="px-2 py-0.5 rounded text-xs bg-amber-950 text-amber-400 border border-amber-800">Medium Risk (-3 to -7)</span>;
      default:
        return <span className="px-2 py-0.5 rounded text-xs bg-rose-950 text-rose-400 border border-rose-800">High Risk</span>;
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-sm">
      <div className="p-4 border-b border-slate-800">
        <h3 className="text-sm font-semibold text-white">Line-by-Line Route Breakdown</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-slate-300">
          <thead className="bg-slate-950 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
            <tr>
              <th className="p-3">Workload</th>
              <th className="p-3">Current Model</th>
              <th className="p-3">Recommended Target</th>
              <th className="p-3">Risk Band</th>
              <th className="p-3">Baseline</th>
              <th className="p-3">Optimized</th>
              <th className="p-3">Savings</th>
            </tr>
          </thead>
          <tbody className="divide-y border-slate-800">
            {lineResults.map((line) => (
              <tr key={line.lineId} className="hover:bg-slate-800/40">
                <td className="p-3 font-medium text-white">{line.lineId} ({line.taskType})</td>
                <td className="p-3">{line.currentModel.model}</td>
                <td className="p-3 text-emerald-400 font-medium">{line.recommendedModel.model}</td>
                <td className="p-3">{getRiskBadge(line.riskBand)}</td>
                <td className="p-3">${line.baselineMonthlyCost.toFixed(2)}</td>
                <td className="p-3 text-white">${line.optimizedMonthlyCost.toFixed(2)}</td>
                <td className="p-3 text-emerald-400 font-semibold">
                  -${line.monthlySavings.toFixed(2)} ({line.savingsPct.toFixed(1)}%)
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
