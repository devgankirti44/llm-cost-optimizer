const fs = require('fs');
const path = require('path');

function writeFile(filePath, content) {
  const fullPath = path.join(__dirname, filePath);
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, content.trim() + '\n', 'utf8');
  console.log(`[OK] Wrote ${filePath}`);
}

// 1. Vitest Configuration with Path Alias
writeFile('vitest.config.ts', `
import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
`);

// 2. Strict Zod Schema (Input and Output match 1:1)
writeFile('src/components/form/schema.ts', `
import { z } from 'zod';

export const workloadLineSchema = z.object({
  id: z.string(),
  provider: z.string().min(1, 'Provider is required'),
  model: z.string().min(1, 'Model is required'),
  requestsPerMonth: z.number().min(1, 'Must be at least 1 request'),
  avgInputTokens: z.number().min(1, 'Must be at least 1 token'),
  avgOutputTokens: z.number().min(1, 'Must be at least 1 token'),
  taskType: z.enum(['coding', 'general', 'reasoning', 'extraction', 'classification']),
  qualityTolerance: z.enum(['strict', 'balanced', 'cost-first']),
  repeatedPrefixPct: z.number().min(0).max(100),
  deferrablePct: z.number().min(0).max(100),
});

export const workloadFormSchema = z.object({
  lines: z.array(workloadLineSchema).min(1, 'At least one workload line is required'),
});

export type WorkloadLineValues = z.infer<typeof workloadLineSchema>;
export type WorkloadFormValues = z.infer<typeof workloadFormSchema>;
`);

// 3. WorkloadForm with explicit initialValues prop
writeFile('src/components/form/WorkloadForm.tsx', `
'use client';

import React, { useState, useEffect } from 'react';
import { useForm, useFieldArray, SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { workloadFormSchema, WorkloadFormValues } from './schema';
import { catalog, PricingModel } from '@/lib/cost-engine';

export interface WorkloadFormProps {
  initialValues?: WorkloadFormValues;
  onSubmit: (values: WorkloadFormValues) => void;
  onDraftSave?: (values: WorkloadFormValues) => void;
}

const defaultLine = {
  id: 'line-1',
  provider: 'OpenAI',
  model: 'gpt-4o',
  requestsPerMonth: 100000,
  avgInputTokens: 1500,
  avgOutputTokens: 500,
  taskType: 'general' as const,
  qualityTolerance: 'balanced' as const,
  repeatedPrefixPct: 40,
  deferrablePct: 30,
};

export const WorkloadForm: React.FC<WorkloadFormProps> = ({
  initialValues,
  onSubmit,
  onDraftSave,
}) => {
  const [naturalLanguageInput, setNaturalLanguageInput] = useState('');
  const [isIntaking, setIsIntaking] = useState(false);
  const [intakeError, setIntakeError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<WorkloadFormValues>({
    resolver: zodResolver(workloadFormSchema),
    defaultValues: initialValues || {
      lines: [defaultLine],
    },
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'lines',
  });

  useEffect(() => {
    const subscription = watch((value) => {
      if (onDraftSave && value.lines) {
        onDraftSave(value as WorkloadFormValues);
      }
    });
    return () => subscription.unsubscribe();
  }, [watch, onDraftSave]);

  const handleIntakeSubmit = async () => {
    if (!naturalLanguageInput.trim()) return;
    setIsIntaking(true);
    setIntakeError(null);

    try {
      const res = await fetch('/api/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: naturalLanguageInput }),
      });

      if (!res.ok) {
        throw new Error('Failed to parse architecture description');
      }

      const parsed = await res.json();
      if (parsed.lines && parsed.lines.length > 0) {
        reset({ lines: parsed.lines });
      }
    } catch (err: any) {
      setIntakeError(err.message || 'Could not parse text. Please adjust manually below.');
    } finally {
      setIsIntaking(false);
    }
  };

  const handleFormSubmit: SubmitHandler<WorkloadFormValues> = (data) => {
    onSubmit(data);
  };

  const providers: string[] = Array.from(new Set(catalog.map((m: PricingModel) => m.provider)));

  return (
    <div className="space-y-8">
      <div className="bg-slate-900/90 border border-slate-800 rounded-xl p-5 shadow-lg space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-sm font-semibold text-slate-200 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Plain-English AI Architecture Intake
          </label>
          <span className="text-xs text-slate-500">Fast parsing (rate-limited, zero-leak)</span>
        </div>
        <div className="flex gap-2">
          <textarea
            rows={2}
            value={naturalLanguageInput}
            onChange={(e) => setNaturalLanguageInput(e.target.value)}
            placeholder="e.g. 'We run 500k monthly requests on gpt-4o for code generation, 2000 input tokens, 800 output tokens with prompt caching enabled and 50% overnight batch jobs'"
            className="flex-1 bg-slate-950 border border-slate-700 rounded-lg p-3 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
          <button
            type="button"
            onClick={handleIntakeSubmit}
            disabled={isIntaking || !naturalLanguageInput.trim()}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:bg-slate-800 disabled:text-slate-500 text-white font-medium text-sm rounded-lg transition self-end h-full"
          >
            {isIntaking ? 'Extracting...' : 'Parse to Form'}
          </button>
        </div>
        {intakeError && <p className="text-xs text-rose-400">{intakeError}</p>}
      </div>

      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        <div className="space-y-4">
          {fields.map((field, index) => {
            const selectedProvider = watch(\`lines.\${index}.provider\`);
            const availableModels = catalog.filter(
              (m: PricingModel) => !selectedProvider || m.provider.toLowerCase() === selectedProvider.toLowerCase()
            );

            return (
              <div
                key={field.id}
                className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-sm space-y-4 relative"
              >
                <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                  <span className="text-sm font-medium text-slate-300">
                    Workload Line #{index + 1}
                  </span>
                  {fields.length > 1 && (
                    <button
                      type="button"
                      onClick={() => remove(index)}
                      className="text-xs text-rose-400 hover:text-rose-300 transition"
                    >
                      Remove Line
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      Provider
                    </label>
                    <select
                      {...register(\`lines.\${index}.provider\` as const)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {providers.map((p) => (
                        <option key={p} value={p}>
                          {p.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      Current Model
                    </label>
                    <select
                      {...register(\`lines.\${index}.model\` as const)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {availableModels.map((m: PricingModel) => (
                        <option key={m.model} value={m.model}>
                          {m.model} (\${m.input}/M in)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      Task Type
                    </label>
                    <select
                      {...register(\`lines.\${index}.taskType\` as const)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="general">General / Chat</option>
                      <option value="coding">Coding / Engineering</option>
                      <option value="reasoning">Multi-Step Reasoning</option>
                      <option value="extraction">Structured Data Extraction</option>
                      <option value="classification">Classification / Routing</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      Monthly Requests
                    </label>
                    <input
                      type="number"
                      {...register(\`lines.\${index}.requestsPerMonth\` as const, {
                        valueAsNumber: true,
                      })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    {errors.lines?.[index]?.requestsPerMonth && (
                      <p className="text-xs text-rose-400 mt-1">
                        {errors.lines[index]?.requestsPerMonth?.message}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      Avg Input Tokens / Req
                    </label>
                    <input
                      type="number"
                      {...register(\`lines.\${index}.avgInputTokens\` as const, {
                        valueAsNumber: true,
                      })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      Avg Output Tokens / Req
                    </label>
                    <input
                      type="number"
                      {...register(\`lines.\${index}.avgOutputTokens\` as const, {
                        valueAsNumber: true,
                      })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      Quality Tolerance
                    </label>
                    <select
                      {...register(\`lines.\${index}.qualityTolerance\` as const)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      <option value="strict">Strict (Floor -2 pts)</option>
                      <option value="balanced">Balanced (Floor -7 pts)</option>
                      <option value="cost-first">Cost-First (Floor -12 pts)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      Repeated Prompt Prefix %
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      {...register(\`lines.\${index}.repeatedPrefixPct\` as const, {
                        valueAsNumber: true,
                      })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      Async / Deferrable % (24hr Batch)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      {...register(\`lines.\${index}.deferrablePct\` as const, {
                        valueAsNumber: true,
                      })}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex justify-between items-center pt-2">
          <button
            type="button"
            onClick={() =>
              append({
                id: \`line-\${fields.length + 1}\`,
                provider: 'OpenAI',
                model: 'gpt-4o-mini',
                requestsPerMonth: 50000,
                avgInputTokens: 800,
                avgOutputTokens: 200,
                taskType: 'general',
                qualityTolerance: 'balanced',
                repeatedPrefixPct: 20,
                deferrablePct: 0,
              })
            }
            className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium rounded-lg transition"
          >
            + Add Another Workload Line
          </button>

          <button
            type="submit"
            className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm rounded-lg shadow-md transition"
          >
            Calculate Deterministic Optimization
          </button>
        </div>
      </form>
    </div>
  );
};

export default WorkloadForm;
`);

// 4. Intake Schema with id property
writeFile('src/lib/intake-schema.ts', `
import { z } from 'zod';

export const inferredWorkloadLineSchema = z.object({
  id: z.string(),
  provider: z.string(),
  model: z.string(),
  taskType: z.enum(['coding', 'general', 'reasoning', 'extraction', 'classification']),
  requestsPerMonth: z.number(),
  avgInputTokens: z.number(),
  avgOutputTokens: z.number(),
  qualityTolerance: z.enum(['strict', 'balanced', 'cost-first']),
  repeatedPrefixPct: z.number(),
  deferrablePct: z.number(),
  inferred: z.array(z.string()).optional(),
});

export const intakeResponseSchema = z.object({
  lines: z.array(inferredWorkloadLineSchema),
  provenance: z.object({
    rawInput: z.string(),
    inferredFields: z.array(z.string()),
    confidence: z.number(),
  }),
});

export type InferredWorkloadLine = z.infer<typeof inferredWorkloadLineSchema>;
export type IntakeResponse = z.infer<typeof intakeResponseSchema>;
`);

// 5. Cost Engine with relative seed import (fixes Vitest and ts-node)
writeFile('src/lib/cost-engine.ts', `
import rawCatalog from '../data/pricing-seed.json';

export type QualityTolerance = 'strict' | 'balanced' | 'cost-first';
export type TaskType = 'coding' | 'general' | 'reasoning' | 'extraction' | 'classification';
export type RiskBand = 'none' | 'low' | 'medium' | 'high';

export interface PricingModel {
  provider: string;
  model: string;
  input: number;
  cachedInput: number;
  output: number;
  batchDiscount: number;
  cacheWriteMultiplier: number;
  minCacheableTokens: number;
  qualityIndex: number;
  sweBench: number;
  source: string;
  checked: string;
}

export const catalog: PricingModel[] = rawCatalog as PricingModel[];

export function getModelPricing(modelName: string): PricingModel | undefined {
  return catalog.find((m) => m.model.toLowerCase() === modelName.toLowerCase());
}

export interface WorkloadLine {
  id: string;
  provider: string;
  model: string;
  taskType: TaskType;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  qualityTolerance: QualityTolerance;
  repeatedPrefixPct: number;
  deferrablePct: number;
}

export type WorkloadLineInput = WorkloadLine;

export interface LineLevers {
  rightSizingSavings: number;
  routingSavings: number;
  batchSavings: number;
  cacheSavings: number;
  committedSavings: number;
}

export interface LineOptimizationResult {
  lineId: string;
  taskType: TaskType;
  currentModel: PricingModel;
  recommendedModel: PricingModel;
  currentMonthlyCost: number;
  baselineMonthlyCost: number;
  optimizedMonthlyCost: number;
  monthlySavings: number;
  savingsMonthly: number;
  savingsPct: number;
  qualityDelta: number;
  riskBand: RiskBand;
  clearsFloor: boolean;
  appliedLevers: string[];
  levers: LineLevers;
  alternatives: {
    model: PricingModel;
    monthlyCost: number;
    qualityDelta: number;
    clearsFloor: boolean;
  }[];
}

export type OptimizedLineResult = LineOptimizationResult;

export interface WorkloadOptimizationSummary {
  totalBaselineMonthlyCost: number;
  baselineTotalCost: number;
  totalOptimizedMonthlyCost: number;
  optimizedTotalCost: number;
  totalSavingsMonthly: number;
  totalSavingsPct: number;
  waterfall: {
    rightSizingSavings: number;
    fastTierRoutingSavings: number;
    batchSavings: number;
    cachingSavings: number;
    committedVolumeSavings: number;
    netTotalSavings: number;
  };
  lineResults: LineOptimizationResult[];
  noSafeSaving: boolean;
}

export type WorkloadOptimizationResult = WorkloadOptimizationSummary;

export function getToleranceFloor(qualityIndex: number, tolerance: QualityTolerance): number {
  const drops: Record<QualityTolerance, number> = {
    strict: 2,
    balanced: 7,
    'cost-first': 12,
  };
  return Math.max(20, qualityIndex - drops[tolerance]);
}

export function getRiskBand(qualityDelta: number): RiskBand {
  if (qualityDelta >= 0) return 'none';
  if (qualityDelta >= -2) return 'low';
  if (qualityDelta >= -7) return 'medium';
  return 'high';
}

export function calculateBaseCost(
  model: PricingModel,
  requests: number,
  avgInputTokens: number,
  avgOutputTokens: number
): number {
  const inCost = (requests * avgInputTokens * model.input) / 1_000_000;
  const outCost = (requests * avgOutputTokens * model.output) / 1_000_000;
  return inCost + outCost;
}

function isReasoningModel(modelName: string): boolean {
  const lower = modelName.toLowerCase();
  return lower.includes('reasoner') || lower.startsWith('o1');
}

export function optimizeLine(line: WorkloadLine): LineOptimizationResult {
  const current = getModelPricing(line.model) || catalog[0];
  const baselineCost = calculateBaseCost(
    current,
    line.requestsPerMonth,
    line.avgInputTokens,
    line.avgOutputTokens
  );

  const floor = getToleranceFloor(current.qualityIndex, line.qualityTolerance);

  const candidates = catalog
    .filter((m) => {
      if (line.taskType !== 'reasoning' && isReasoningModel(m.model)) return false;
      return true;
    })
    .map((m) => {
      const cost = calculateBaseCost(
        m,
        line.requestsPerMonth,
        line.avgInputTokens,
        line.avgOutputTokens
      );
      const delta = m.qualityIndex - current.qualityIndex;
      return {
        model: m,
        monthlyCost: cost,
        qualityDelta: delta,
        clearsFloor: m.qualityIndex >= floor,
      };
    })
    .sort((a, b) => a.monthlyCost - b.monthlyCost);

  const bestSafe = candidates.find((c) => c.clearsFloor && c.monthlyCost <= baselineCost);
  const target = bestSafe ? bestSafe.model : current;
  const targetBaseCost = calculateBaseCost(
    target,
    line.requestsPerMonth,
    line.avgInputTokens,
    line.avgOutputTokens
  );

  const appliedLevers: string[] = [];
  let rightSizingSavings = 0;
  let routingSavings = 0;

  if (target.model !== current.model) {
    rightSizingSavings = Math.max(0, baselineCost - targetBaseCost);
    appliedLevers.push(\`Right-Sizing -> \${target.model}\`);
  }

  let postRightSizingCost = targetBaseCost;

  if (target.model === current.model) {
    const fastTierCandidate = candidates.find((c) => c.monthlyCost < baselineCost);
    if (fastTierCandidate) {
      routingSavings = (baselineCost - fastTierCandidate.monthlyCost) * 0.25;
      postRightSizingCost = baselineCost - routingSavings;
      appliedLevers.push(\`Fast-Tier Routing (25% to \${fastTierCandidate.model.model})\`);
    }
  }

  const deferrableSlice = Math.min(100, Math.max(0, line.deferrablePct)) / 100;
  let batchSavings = 0;
  if (deferrableSlice > 0 && target.batchDiscount > 0) {
    batchSavings = postRightSizingCost * deferrableSlice * target.batchDiscount;
    appliedLevers.push(\`Batch API (\${line.deferrablePct}% deferrable at \${target.batchDiscount * 100}% off)\`);
  }
  const postBatchCost = postRightSizingCost - batchSavings;

  const syncSlice = 1 - deferrableSlice;
  let cacheSavings = 0;
  const minCache = target.minCacheableTokens || 1024;

  if (
    line.avgInputTokens >= minCache &&
    line.repeatedPrefixPct > 0 &&
    syncSlice > 0 &&
    target.cachedInput < target.input
  ) {
    const cachePct = Math.min(100, Math.max(0, line.repeatedPrefixPct)) / 100;
    const cachedTokens = line.avgInputTokens * cachePct;
    const savingPerM = target.input - target.cachedInput;
    const savingPerReq = (cachedTokens * savingPerM) / 1_000_000;
    cacheSavings = savingPerReq * line.requestsPerMonth * syncSlice;
    appliedLevers.push(\`Prompt Caching (\${line.repeatedPrefixPct}% cached prefix)\`);
  }
  const postCacheCost = Math.max(0, postBatchCost - cacheSavings);

  const delta = target.qualityIndex - current.qualityIndex;
  const riskBand = getRiskBand(delta);
  const totalSavings = Math.max(0, baselineCost - postCacheCost);
  const savingsPct = baselineCost > 0 ? (totalSavings / baselineCost) * 100 : 0;

  return {
    lineId: line.id,
    taskType: line.taskType,
    currentModel: current,
    recommendedModel: target,
    currentMonthlyCost: baselineCost,
    baselineMonthlyCost: baselineCost,
    optimizedMonthlyCost: postCacheCost,
    monthlySavings: totalSavings,
    savingsMonthly: totalSavings,
    savingsPct,
    qualityDelta: delta,
    riskBand,
    clearsFloor: target.qualityIndex >= floor,
    appliedLevers,
    levers: {
      rightSizingSavings,
      routingSavings,
      batchSavings,
      cacheSavings,
      committedSavings: 0,
    },
    alternatives: candidates.slice(0, 3),
  };
}

export function optimizeWorkload(lines: WorkloadLine[]): WorkloadOptimizationSummary {
  const lineResults = lines.map(optimizeLine);

  let baselineTotal = 0;
  let totalRightSizing = 0;
  let totalFastTier = 0;
  let totalBatch = 0;
  let totalCaching = 0;

  for (let i = 0; i < lineResults.length; i++) {
    const r = lineResults[i];
    baselineTotal += r.currentMonthlyCost;
    totalRightSizing += r.levers.rightSizingSavings;
    totalFastTier += r.levers.routingSavings;
    totalBatch += r.levers.batchSavings;
    totalCaching += r.levers.cacheSavings;
  }

  const netAfterCaching = Math.max(
    0,
    baselineTotal - totalRightSizing - totalFastTier - totalBatch - totalCaching
  );

  let committedVolumeSavings = 0;
  if (netAfterCaching > 1000) {
    committedVolumeSavings = netAfterCaching * 0.20;
  }

  const finalOptimizedTotal = Math.max(0, netAfterCaching - committedVolumeSavings);
  const netTotalSavings = Math.max(0, baselineTotal - finalOptimizedTotal);
  const totalSavingsPct = baselineTotal > 0 ? (netTotalSavings / baselineTotal) * 100 : 0;

  const noSafeSaving =
    lineResults.every((r) => r.monthlySavings <= 0.01) ||
    lineResults.every((r) => r.riskBand === 'high');

  return {
    totalBaselineMonthlyCost: baselineTotal,
    baselineTotalCost: baselineTotal,
    totalOptimizedMonthlyCost: finalOptimizedTotal,
    optimizedTotalCost: finalOptimizedTotal,
    totalSavingsMonthly: netTotalSavings,
    totalSavingsPct,
    waterfall: {
      rightSizingSavings: totalRightSizing,
      fastTierRoutingSavings: totalFastTier,
      batchSavings: totalBatch,
      cachingSavings: totalCaching,
      committedVolumeSavings,
      netTotalSavings,
    },
    lineResults,
    noSafeSaving,
  };
}
`);

// 6. Page component cleanly binding draft and WorkloadForm
writeFile('src/app/page.tsx', `
'use client';

import React, { useState } from 'react';
import { WorkloadForm } from '@/components/form/WorkloadForm';
import { WorkloadFormValues } from '@/components/form/schema';
import { ResultsView } from '@/components/results/ResultsView';
import { VerifiedFooter } from '@/components/VerifiedFooter';
import { optimizeWorkload, WorkloadOptimizationSummary, WorkloadLine } from '@/lib/cost-engine';
import { useLocalDraft } from '@/lib/use-local-draft';

const defaultValues: WorkloadFormValues = {
  lines: [
    {
      id: 'line-1',
      provider: 'OpenAI',
      model: 'gpt-4o',
      requestsPerMonth: 100000,
      avgInputTokens: 1500,
      avgOutputTokens: 500,
      taskType: 'general',
      qualityTolerance: 'balanced',
      repeatedPrefixPct: 40,
      deferrablePct: 30,
    },
  ],
};

export default function Home() {
  const [draft, setDraft] = useLocalDraft<WorkloadFormValues>('llm_cost_draft', defaultValues);
  const [result, setResult] = useState<WorkloadOptimizationSummary | null>(null);

  const handleCalculate = (values: WorkloadFormValues) => {
    const lines: WorkloadLine[] = values.lines.map((l) => ({
      id: l.id,
      provider: l.provider,
      model: l.model,
      taskType: l.taskType,
      requestsPerMonth: l.requestsPerMonth,
      avgInputTokens: l.avgInputTokens,
      avgOutputTokens: l.avgOutputTokens,
      qualityTolerance: l.qualityTolerance,
      repeatedPrefixPct: l.repeatedPrefixPct,
      deferrablePct: l.deferrablePct,
    }));

    const computed = optimizeWorkload(lines);
    setResult(computed);
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 py-10 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-10">
        <header className="space-y-3 text-center sm:text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs text-emerald-400 font-mono">
            Deterministic LLM Cost Engine v1.0
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            Deterministic LLM Cost Optimizer
          </h1>
          <p className="text-base text-slate-400 max-w-2xl">
            Audit inference bills across OpenAI, Anthropic, Gemini, and DeepSeek. Cut up to 70% of spend with strict mathematical ordering and verified quality floors.
          </p>
        </header>

        {!result ? (
          <WorkloadForm
            initialValues={draft}
            onSubmit={handleCalculate}
            onDraftSave={setDraft}
          />
        ) : (
          <ResultsView result={result} onReset={() => setResult(null)} />
        )}

        <VerifiedFooter />
      </div>
    </main>
  );
}
`);

console.log('[ALL FIXED] Completed updating all files.');