'use client';

import React from 'react';
import { WorkloadOptimizationSummary } from '@/lib/cost-engine';

export const LeverWaterfall: React.FC<{ result: WorkloadOptimizationSummary }> = ({ result }) => {
  const { waterfall, baselineTotalCost, optimizedTotalCost } = result;

  const steps = [
    { label: 'Baseline', amount: baselineTotalCost, type: 'total' },
    { label: '1. Right-Sizing', amount: -waterfall.rightSizingSavings, type: 'reduction' },
    { label: '2. Fast-Tier Route', amount: -waterfall.fastTierRoutingSavings, type: 'reduction' },
    { label: '3. 24hr Batch API', amount: -waterfall.batchSavings, type: 'reduction' },
    { label: '4. Prompt Caching', amount: -waterfall.cachingSavings, type: 'reduction' },
    { label: '5. Volume Commits', amount: -waterfall.committedVolumeSavings, type: 'reduction' },
    { label: 'Optimized', amount: optimizedTotalCost, type: 'total' },
  ];

  const maxVal = Math.max(baselineTotalCost, 1);
  const chartHeight = 180;
  const barWidth = 36;
  const gap = 38;

  let runningTotal = baselineTotalCost;

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 space-y-4">
      <h3 className="text-sm font-semibold text-slate-200">
        Waterfall Step-Down (Sequential Ordered Levers)
      </h3>

      <div className="overflow-x-auto">
        <svg
          viewBox="0 0 540 220"
          className="w-full h-56 text-xs"
          style={{ minWidth: '480px' }}
        >
          {steps.map((step, idx) => {
            const x = idx * (barWidth + gap) + 20;

            let barY = 0;
            let barH = 0;
            let fill = '#10b981';

            if (step.type === 'total') {
              barH = (step.amount / maxVal) * chartHeight;
              barY = chartHeight - barH + 10;
              fill = idx === 0 ? '#64748b' : '#10b981';
            } else {
              const delta = Math.abs(step.amount);
              barH = (delta / maxVal) * chartHeight;
              runningTotal -= delta;
              barY = chartHeight - ((runningTotal + delta) / maxVal) * chartHeight + 10;
              fill = '#38bdf8';
            }

            return (
              <g key={idx}>
                <rect
                  x={x}
                  y={barY}
                  width={barWidth}
                  height={Math.max(barH, 2)}
                  rx={3}
                  fill={fill}
                  opacity={0.85}
                />
                <text
                  x={x + barWidth / 2}
                  y={barY - 6}
                  textAnchor="middle"
                  fill="#94a3b8"
                  fontSize="10"
                >
                  ${Math.abs(step.amount).toFixed(0)}
                </text>
                <text
                  x={x + barWidth / 2}
                  y={chartHeight + 26}
                  textAnchor="middle"
                  fill="#cbd5e1"
                  fontSize="9.5"
                >
                  {step.label.split(' ')[0]}
                </text>
                <text
                  x={x + barWidth / 2}
                  y={chartHeight + 38}
                  textAnchor="middle"
                  fill="#64748b"
                  fontSize="8.5"
                >
                  {step.label.split(' ').slice(1).join(' ')}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
