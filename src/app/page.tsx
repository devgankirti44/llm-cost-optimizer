'use client';

import React, { useState, Suspense } from 'react';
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

function CostOptimizerApp() {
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
  );
}

export default function Home() {
  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 py-10 px-4 sm:px-6">
      <Suspense fallback={<div className="max-w-5xl mx-auto py-12 text-slate-500 text-sm">Loading Optimizer...</div>}>
        <CostOptimizerApp />
      </Suspense>
    </main>
  );
}