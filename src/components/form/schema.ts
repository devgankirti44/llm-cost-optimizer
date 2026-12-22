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
