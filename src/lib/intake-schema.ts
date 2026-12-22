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
