export type QualityTolerance = 'strict' | 'balanced' | 'cost-first';
export type TaskType = 'general' | 'coding' | 'reasoning' | 'extraction' | 'classification';
export type RiskBand = 'none' | 'low' | 'medium' | 'high';

export interface WorkloadLine {
  id: string;
  provider: string;
  model: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityTolerance: QualityTolerance;
  repeatedPrefixPct: number;
  deferrablePct: number;
}

export interface ModelPricing {
  provider: string;
  model: string;
  input: number;
  cachedInput: number;
  output: number;
  batchDiscount: number;
  cacheWriteMultiplier: number;
  minCacheableTokens: number;
  qualityIndex: number;
  sweBench?: number;
  source: string;
  checked: string;
}

export interface LeverSavings {
  rightSizingSavings: number;
  routingSavings: number;
  batchSavings: number;
  cacheSavings: number;
  committedSavings: number;
}

export interface LineOptimizationResult {
  lineId: string;
  currentModel: string;
  recommendedModel: string;
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  monthlySavings: number;
  savingsPercentage: number;
  qualityDelta: number;
  riskBand: RiskBand;
  noSafeSaving: boolean;
  clearsFloor: boolean;
  levers: LeverSavings;
  topAlternatives: Array<{
    model: string;
    provider: string;
    estimatedMonthlyCost: number;
    qualityIndex: number;
    qualityDelta: number;
    clearsFloor: boolean;
  }>;
}

export interface WorkloadOptimizationSummary {
  totalBaselineMonthlyCost: number;
  totalOptimizedMonthlyCost: number;
  totalMonthlySavings: number;
  totalSavingsPercentage: number;
  lineResults: LineOptimizationResult[];
  waterfall: {
    baseline: number;
    afterRightSizing: number;
    afterRouting: number;
    afterBatch: number;
    afterCache: number;
    afterCommitted: number;
    finalOptimized: number;
  };
}

export const catalog: ModelPricing[] = [
  {
    provider: 'OpenAI',
    model: 'gpt-4o',
    input: 2.5,
    cachedInput: 1.25,
    output: 10.0,
    batchDiscount: 0.5,
    cacheWriteMultiplier: 1.0,
    minCacheableTokens: 1024,
    qualityIndex: 89,
    sweBench: 33.2,
    source: 'https://platform.openai.com/docs/pricing',
    checked: '2026-12-21'
  },
  {
    provider: 'OpenAI',
    model: 'gpt-4o-mini',
    input: 0.15,
    cachedInput: 0.075,
    output: 0.6,
    batchDiscount: 0.5,
    cacheWriteMultiplier: 1.0,
    minCacheableTokens: 1024,
    qualityIndex: 74,
    sweBench: 21.0,
    source: 'https://platform.openai.com/docs/pricing',
    checked: '2026-12-21'
  },
  {
    provider: 'OpenAI',
    model: 'o1',
    input: 15.0,
    cachedInput: 7.5,
    output: 60.0,
    batchDiscount: 0.5,
    cacheWriteMultiplier: 1.0,
    minCacheableTokens: 1024,
    qualityIndex: 96,
    sweBench: 48.9,
    source: 'https://platform.openai.com/docs/pricing',
    checked: '2026-12-21'
  },
  {
    provider: 'OpenAI',
    model: 'o1-mini',
    input: 3.0,
    cachedInput: 1.5,
    output: 12.0,
    batchDiscount: 0.5,
    cacheWriteMultiplier: 1.0,
    minCacheableTokens: 1024,
    qualityIndex: 85,
    sweBench: 41.6,
    source: 'https://platform.openai.com/docs/pricing',
    checked: '2026-12-21'
  },
  {
    provider: 'Anthropic',
    model: 'claude-3-5-sonnet',
    input: 3.0,
    cachedInput: 0.3,
    output: 15.0,
    batchDiscount: 0.5,
    cacheWriteMultiplier: 1.25,
    minCacheableTokens: 1024,
    qualityIndex: 91,
    sweBench: 49.0,
    source: 'https://platform.claude.com/docs/en/about-claude/pricing',
    checked: '2026-12-21'
  },
  {
    provider: 'Anthropic',
    model: 'claude-3-5-haiku',
    input: 0.8,
    cachedInput: 0.08,
    output: 4.0,
    batchDiscount: 0.5,
    cacheWriteMultiplier: 1.25,
    minCacheableTokens: 1024,
    qualityIndex: 77,
    sweBench: 28.0,
    source: 'https://platform.claude.com/docs/en/about-claude/pricing',
    checked: '2026-12-21'
  },
  {
    provider: 'Google',
    model: 'gemini-1.5-pro',
    input: 1.25,
    cachedInput: 0.3125,
    output: 5.0,
    batchDiscount: 0.5,
    cacheWriteMultiplier: 1.0,
    minCacheableTokens: 32768,
    qualityIndex: 86,
    sweBench: 32.0,
    source: 'https://ai.google.dev/gemini-api/docs/pricing',
    checked: '2026-12-21'
  },
  {
    provider: 'Google',
    model: 'gemini-1.5-flash',
    input: 0.075,
    cachedInput: 0.01875,
    output: 0.3,
    batchDiscount: 0.5,
    cacheWriteMultiplier: 1.0,
    minCacheableTokens: 32768,
    qualityIndex: 72,
    sweBench: 18.5,
    source: 'https://ai.google.dev/gemini-api/docs/pricing',
    checked: '2026-12-21'
  },
  {
    provider: 'DeepSeek',
    model: 'deepseek-chat-v3',
    input: 0.14,
    cachedInput: 0.014,
    output: 0.28,
    batchDiscount: 0.0,
    cacheWriteMultiplier: 1.0,
    minCacheableTokens: 64,
    qualityIndex: 82,
    sweBench: 31.0,
    source: 'https://api-docs.deepseek.com/quick_start/pricing/',
    checked: '2026-12-21'
  },
  {
    provider: 'DeepSeek',
    model: 'deepseek-reasoner-r1',
    input: 0.55,
    cachedInput: 0.14,
    output: 2.19,
    batchDiscount: 0.0,
    cacheWriteMultiplier: 1.0,
    minCacheableTokens: 64,
    qualityIndex: 92,
    sweBench: 49.2,
    source: 'https://api-docs.deepseek.com/quick_start/pricing/',
    checked: '2026-12-21'
  },
  {
    provider: 'Mistral',
    model: 'mistral-large-2411',
    input: 2.0,
    cachedInput: 2.0,
    output: 6.0,
    batchDiscount: 0.0,
    cacheWriteMultiplier: 1.0,
    minCacheableTokens: 0,
    qualityIndex: 84,
    sweBench: 29.2,
    source: 'https://docs.mistral.ai/inference/pricing',
    checked: '2026-12-21'
  },
  {
    provider: 'Mistral',
    model: 'mistral-small-2409',
    input: 0.2,
    cachedInput: 0.2,
    output: 0.6,
    batchDiscount: 0.0,
    cacheWriteMultiplier: 1.0,
    minCacheableTokens: 0,
    qualityIndex: 71,
    sweBench: 17.0,
    source: 'https://docs.mistral.ai/inference/pricing',
    checked: '2026-12-21'
  },
  {
    provider: 'Groq',
    model: 'llama-3.3-70b-versatile',
    input: 0.59,
    cachedInput: 0.59,
    output: 0.79,
    batchDiscount: 0.0,
    cacheWriteMultiplier: 1.0,
    minCacheableTokens: 0,
    qualityIndex: 80,
    sweBench: 24.5,
    source: 'https://console.groq.com/docs/models',
    checked: '2026-12-21'
  },
  {
    provider: 'Groq',
    model: 'llama-3.1-8b-instant',
    input: 0.05,
    cachedInput: 0.05,
    output: 0.08,
    batchDiscount: 0.0,
    cacheWriteMultiplier: 1.0,
    minCacheableTokens: 0,
    qualityIndex: 61,
    sweBench: 12.0,
    source: 'https://console.groq.com/docs/models',
    checked: '2026-12-21'
  }
];

export function getModelPricing(modelName: string): ModelPricing | undefined {
  return catalog.find((m) => m.model === modelName);
}

export function calculateBaseCost(
  pricing: ModelPricing,
  requests: number,
  avgInput: number,
  avgOutput: number
): number {
  const totalInputMillions = (requests * avgInput) / 1_000_000;
  const totalOutputMillions = (requests * avgOutput) / 1_000_000;
  return totalInputMillions * pricing.input + totalOutputMillions * pricing.output;
}

export function getToleranceFloor(currentScore: number, tolerance: QualityTolerance): number {
  const drop = tolerance === 'strict' ? 2 : tolerance === 'balanced' ? 7 : 12;
  return Math.max(20, currentScore - drop);
}

export function getRiskBand(qualityDelta: number): RiskBand {
  if (qualityDelta >= 0) return 'none';
  if (qualityDelta >= -2) return 'low';
  if (qualityDelta >= -7) return 'medium';
  return 'high';
}

function isReasoningModel(modelName: string): boolean {
  return modelName.includes('reasoner') || modelName.startsWith('o1');
}

export function optimizeLine(line: WorkloadLine): LineOptimizationResult {
  const currentPricing = getModelPricing(line.model);
  if (!currentPricing) {
    throw new Error('Model not found in pricing catalog: ' + line.model);
  }

  const currentCost = calculateBaseCost(
    currentPricing,
    line.requestsPerMonth,
    line.avgInputTokens,
    line.avgOutputTokens
  );

  const qualityFloor = getToleranceFloor(currentPricing.qualityIndex, line.qualityTolerance);

  // Evaluate candidates (reasoning models only eligible for reasoning tasks)
  const allCandidates = catalog
    .filter((candidate) => {
      if (line.taskType !== 'reasoning' && isReasoningModel(candidate.model) && !isReasoningModel(line.model)) {
        return false;
      }
      return true;
    })
    .map((candidate) => {
      const cost = calculateBaseCost(
        candidate,
        line.requestsPerMonth,
        line.avgInputTokens,
        line.avgOutputTokens
      );
      const delta = candidate.qualityIndex - currentPricing.qualityIndex;
      const clears = candidate.qualityIndex >= qualityFloor;
      return {
        pricing: candidate,
        cost,
        delta,
        clears,
      };
    });

  const sortedAlternatives = [...allCandidates].sort((a, b) => a.cost - b.cost);

  const topAlternatives = sortedAlternatives
    .filter((c) => c.pricing.model !== line.model)
    .slice(0, 3)
    .map((c) => ({
      model: c.pricing.model,
      provider: c.pricing.provider,
      estimatedMonthlyCost: Number(c.cost.toFixed(2)),
      qualityIndex: c.pricing.qualityIndex,
      qualityDelta: c.delta,
      clearsFloor: c.clears,
    }));

  const bestRightSize = sortedAlternatives.find((c) => c.clears && c.cost <= currentCost);

  let activeModelPricing = currentPricing;
  let rightSizingSavings = 0;
  let noSafeSaving = false;

  if (bestRightSize && bestRightSize.cost < currentCost) {
    activeModelPricing = bestRightSize.pricing;
    rightSizingSavings = currentCost - bestRightSize.cost;
  } else {
    const cheaperUnsafe = sortedAlternatives.some((c) => c.cost < currentCost && !c.clears);
    if (cheaperUnsafe || sortedAlternatives.filter((c) => c.cost < currentCost).length === 0) {
      noSafeSaving = true;
    }
  }

  let runningCost = currentCost - rightSizingSavings;

  let routingSavings = 0;
  if (noSafeSaving && line.qualityTolerance !== 'strict') {
    const fastTier = catalog.find((c) => c.qualityIndex >= 70 && c.input < activeModelPricing.input && !isReasoningModel(c.model));
    if (fastTier) {
      const routedVolume = 0.25;
      const baseForRouted = calculateBaseCost(
        activeModelPricing,
        line.requestsPerMonth * routedVolume,
        line.avgInputTokens,
        line.avgOutputTokens
      );
      const costOnFast = calculateBaseCost(
        fastTier,
        line.requestsPerMonth * routedVolume,
        line.avgInputTokens,
        line.avgOutputTokens
      );
      if (costOnFast < baseForRouted) {
        routingSavings = baseForRouted - costOnFast;
        runningCost -= routingSavings;
        noSafeSaving = false;
      }
    }
  }

  const deferrableFraction = Math.min(100, Math.max(0, line.deferrablePct)) / 100;
  let batchSavings = 0;
  if (deferrableFraction > 0 && activeModelPricing.batchDiscount > 0) {
    const batchableCost = runningCost * deferrableFraction;
    batchSavings = batchableCost * activeModelPricing.batchDiscount;
    runningCost -= batchSavings;
  }

  const synchronousFraction = 1 - deferrableFraction;
  const prefixFraction = Math.min(100, Math.max(0, line.repeatedPrefixPct)) / 100;
  let cacheSavings = 0;

  if (
    prefixFraction > 0 &&
    synchronousFraction > 0 &&
    line.avgInputTokens >= activeModelPricing.minCacheableTokens &&
    activeModelPricing.cachedInput < activeModelPricing.input
  ) {
    const syncRequests = line.requestsPerMonth * synchronousFraction;
    const cachedInputMillions = (syncRequests * line.avgInputTokens * prefixFraction) / 1_000_000;
    const inputDiffPerMillion = activeModelPricing.input - activeModelPricing.cachedInput;
    cacheSavings = cachedInputMillions * inputDiffPerMillion;
    runningCost = Math.max(0, runningCost - cacheSavings);
  }

  let committedSavings = 0;
  if (runningCost > 1000) {
    committedSavings = runningCost * 0.20;
    runningCost -= committedSavings;
  }

  const totalSavings = currentCost - runningCost;
  const qualityDelta = activeModelPricing.qualityIndex - currentPricing.qualityIndex;

  return {
    lineId: line.id,
    currentModel: line.model,
    recommendedModel: activeModelPricing.model,
    currentMonthlyCost: Number(currentCost.toFixed(2)),
    optimizedMonthlyCost: Number(runningCost.toFixed(2)),
    monthlySavings: Number(totalSavings.toFixed(2)),
    savingsPercentage: Number(((totalSavings / (currentCost || 1)) * 100).toFixed(1)),
    qualityDelta,
    riskBand: getRiskBand(qualityDelta),
    noSafeSaving: totalSavings <= 0,
    clearsFloor: activeModelPricing.qualityIndex >= qualityFloor,
    levers: {
      rightSizingSavings: Number(rightSizingSavings.toFixed(2)),
      routingSavings: Number(routingSavings.toFixed(2)),
      batchSavings: Number(batchSavings.toFixed(2)),
      cacheSavings: Number(cacheSavings.toFixed(2)),
      committedSavings: Number(committedSavings.toFixed(2)),
    },
    topAlternatives,
  };
}

export function optimizeWorkload(lines: WorkloadLine[]): WorkloadOptimizationSummary {
  const lineResults = lines.map(optimizeLine);

  const totalBaselineMonthlyCost = lineResults.reduce((sum, r) => sum + r.currentMonthlyCost, 0);
  const totalOptimizedMonthlyCost = lineResults.reduce((sum, r) => sum + r.optimizedMonthlyCost, 0);
  const totalMonthlySavings = totalBaselineMonthlyCost - totalOptimizedMonthlyCost;
  const totalSavingsPercentage = totalBaselineMonthlyCost > 0
    ? Number(((totalMonthlySavings / totalBaselineMonthlyCost) * 100).toFixed(1))
    : 0;

  const rightSizeTotal = lineResults.reduce((sum, r) => sum + r.levers.rightSizingSavings, 0);
  const routingTotal = lineResults.reduce((sum, r) => sum + r.levers.routingSavings, 0);
  const batchTotal = lineResults.reduce((sum, r) => sum + r.levers.batchSavings, 0);
  const cacheTotal = lineResults.reduce((sum, r) => sum + r.levers.cacheSavings, 0);
  const committedTotal = lineResults.reduce((sum, r) => sum + r.levers.committedSavings, 0);

  const afterRightSizing = totalBaselineMonthlyCost - rightSizeTotal;
  const afterRouting = afterRightSizing - routingTotal;
  const afterBatch = afterRouting - batchTotal;
  const afterCache = afterBatch - cacheTotal;
  const afterCommitted = afterCache - committedTotal;

  return {
    totalBaselineMonthlyCost: Number(totalBaselineMonthlyCost.toFixed(2)),
    totalOptimizedMonthlyCost: Number(totalOptimizedMonthlyCost.toFixed(2)),
    totalMonthlySavings: Number(totalMonthlySavings.toFixed(2)),
    totalSavingsPercentage,
    lineResults,
    waterfall: {
      baseline: Number(totalBaselineMonthlyCost.toFixed(2)),
      afterRightSizing: Number(afterRightSizing.toFixed(2)),
      afterRouting: Number(afterRouting.toFixed(2)),
      afterBatch: Number(afterBatch.toFixed(2)),
      afterCache: Number(afterCache.toFixed(2)),
      afterCommitted: Number(afterCommitted.toFixed(2)),
      finalOptimized: Number(totalOptimizedMonthlyCost.toFixed(2)),
    },
  };
}