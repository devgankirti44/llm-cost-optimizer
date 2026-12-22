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
    appliedLevers.push(`Right-Sizing -> ${target.model}`);
  }

  let postRightSizingCost = targetBaseCost;

  if (target.model === current.model) {
    const fastTierCandidate = candidates.find((c) => c.monthlyCost < baselineCost);
    if (fastTierCandidate) {
      routingSavings = (baselineCost - fastTierCandidate.monthlyCost) * 0.25;
      postRightSizingCost = baselineCost - routingSavings;
      appliedLevers.push(`Fast-Tier Routing (25% to ${fastTierCandidate.model.model})`);
    }
  }

  const deferrableSlice = Math.min(100, Math.max(0, line.deferrablePct)) / 100;
  let batchSavings = 0;
  if (deferrableSlice > 0 && target.batchDiscount > 0) {
    batchSavings = postRightSizingCost * deferrableSlice * target.batchDiscount;
    appliedLevers.push(`Batch API (${line.deferrablePct}% deferrable at ${target.batchDiscount * 100}% off)`);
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
    appliedLevers.push(`Prompt Caching (${line.repeatedPrefixPct}% cached prefix)`);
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
