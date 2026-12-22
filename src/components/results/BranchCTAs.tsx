'use client';

import React from 'react';
import { WorkloadOptimizationSummary } from '@/lib/cost-engine';

export const BranchCTAs: React.FC<{ result: WorkloadOptimizationSummary }> = ({ result }) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between space-y-3">
        <div>
          <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wide">
            1-Line Integration
          </span>
          <h4 className="text-base font-bold text-white mt-1">Meterline Smart Proxy</h4>
          <p className="text-xs text-slate-400 mt-1">
            Swap your base URL to apply caching headers and fallback routing automatically.
          </p>
        </div>
        <button
          onClick={() => alert('Meterline Gateway endpoint copied to clipboard.')}
          className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-medium rounded-lg transition"
        >
          Copy Proxy Endpoint
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between space-y-3">
        <div>
          <span className="text-xs font-semibold text-sky-400 uppercase tracking-wide">
            Executive Artifact
          </span>
          <h4 className="text-base font-bold text-white mt-1">Audit Receipt PDF</h4>
          <p className="text-xs text-slate-400 mt-1">
            Download a verified, dated PDF report with full mathematical breakdown for finance.
          </p>
        </div>
        <button
          onClick={() => window.print()}
          className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-slate-100 text-xs font-medium rounded-lg transition"
        >
          Export Report (PDF: -${result.totalSavingsMonthly.toFixed(0)}/mo)
        </button>
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between space-y-3">
        <div>
          <span className="text-xs font-semibold text-indigo-400 uppercase tracking-wide">
            Automated Governance
          </span>
          <h4 className="text-base font-bold text-white mt-1">GitHub Action Cost Guard</h4>
          <p className="text-xs text-slate-400 mt-1">
            Block pull requests that introduce regressive token volume or break pricing ceilings.
          </p>
        </div>
        <a
          href="https://github.com/devgankirti44/llm-cost-optimizer"
          target="_blank"
          rel="noreferrer"
          className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-center text-slate-100 text-xs font-medium rounded-lg transition"
        >
          View Action Spec
        </a>
      </div>
    </div>
  );
};
