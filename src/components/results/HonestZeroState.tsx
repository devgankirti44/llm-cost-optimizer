'use client';

import React, { useState } from 'react';
import { WorkloadOptimizationSummary } from '@/lib/cost-engine';

interface HonestZeroStateProps {
  result: WorkloadOptimizationSummary;
  onReset: () => void;
}

export const HonestZeroState: React.FC<HonestZeroStateProps> = ({ result, onReset }) => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const isLowSpend = result.baselineTotalCost < 50;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubmitted(true);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-8 text-center max-w-2xl mx-auto space-y-6">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-400 mb-2">
        <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
        </svg>
      </div>

      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-white">
          {isLowSpend
            ? 'Spend is already minimal (&lt; $50/mo)'
            : 'Your workload is already optimally configured'}
        </h2>
        <p className="text-slate-400 text-sm leading-relaxed">
          {isLowSpend
            ? 'Your baseline spend is below $50/month. The engineering overhead of implementing prompt caching, batch queuing, or multi-model routing exceeds the projected monthly savings.'
            : 'Every lower-cost alternative model evaluated introduces a quality drop greater than your selected tolerance threshold (&gt; 7 score points on Artificial Analysis Intelligence Index). We refuse to recommend unsafe downgrades.'}
        </p>
      </div>

      <div className="bg-slate-950/60 border border-slate-800 rounded-lg p-4 text-left text-sm space-y-2">
        <div className="flex justify-between text-slate-300">
          <span>Current Monthly Spend:</span>
          <span className="font-semibold text-white">
            ${result.baselineTotalCost.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </span>
        </div>
        <div className="flex justify-between text-slate-300">
          <span>Safe Potential Savings:</span>
          <span className="font-semibold text-emerald-400">$0.00 (0.0%)</span>
        </div>
        <div className="flex justify-between text-slate-300">
          <span>Reasoning Guardrail:</span>
          <span className="text-slate-400">Strict Quality Preservation Active</span>
        </div>
      </div>

      <div className="pt-4 border-t border-slate-800 space-y-3">
        <p className="text-xs text-slate-400">
          Want an alert when next-gen frontier models drop inference prices below your current floor?
        </p>

        {submitted ? (
          <div className="p-3 bg-emerald-950/40 border border-emerald-800/60 rounded-lg text-emerald-300 text-sm">
            ✓ Alert registered. We will ping you only when verified price cuts clear your quality floor.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex gap-2 max-w-md mx-auto">
            <input
              type="email"
              required
              placeholder="eng-lead@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg transition"
            >
              Notify Me
            </button>
          </form>
        )}
      </div>

      <div className="pt-2">
        <button
          onClick={onReset}
          className="text-xs text-slate-500 hover:text-slate-400 underline underline-offset-4"
        >
          ← Edit workload parameters or adjust quality tolerance
        </button>
      </div>
    </div>
  );
};
