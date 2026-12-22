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
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : 'Could not parse text. Please adjust manually below.';
      setIntakeError(message);
    } finally {
      setIsIntaking(false);
    }
  };

  const handleFormSubmit: SubmitHandler<WorkloadFormValues> = (data) => {
    onSubmit(data);
  };

  const providers: string[] = Array.from(
    new Set(catalog.map((m: PricingModel) => m.provider))
  );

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
            const selectedProvider = watch(`lines.${index}.provider`);
            const availableModels = catalog.filter(
              (m: PricingModel) =>
                !selectedProvider ||
                m.provider.toLowerCase() === selectedProvider.toLowerCase()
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
                      {...register(`lines.${index}.provider` as const)}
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
                      {...register(`lines.${index}.model` as const)}
                      className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    >
                      {availableModels.map((m: PricingModel) => (
                        <option key={m.model} value={m.model}>
                          {m.model} (${m.input}/M in)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1">
                      Task Type
                    </label>
                    <select
                      {...register(`lines.${index}.taskType` as const)}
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
                      {...register(`lines.${index}.requestsPerMonth` as const, {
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
                      {...register(`lines.${index}.avgInputTokens` as const, {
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
                      {...register(`lines.${index}.avgOutputTokens` as const, {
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
                      {...register(`lines.${index}.qualityTolerance` as const)}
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
                      {...register(`lines.${index}.repeatedPrefixPct` as const, {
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
                      {...register(`lines.${index}.deferrablePct` as const, {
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
                id: `line-${fields.length + 1}`,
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