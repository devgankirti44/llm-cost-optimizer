import { describe, it, expect } from 'vitest';
import {
  calculateBaseCost,
  getToleranceFloor,
  getRiskBand,
  optimizeLine,
  optimizeWorkload,
  getModelPricing,
  WorkloadLine,
} from './cost-engine';

describe('Deterministic Cost Engine', () => {
  it('Exact base monthly token cost calculation', () => {
    const gpt4o = getModelPricing('gpt-4o');
    expect(gpt4o).toBeDefined();
    if (!gpt4o) return;

    const cost = calculateBaseCost(gpt4o, 100_000, 1000, 200);
    expect(cost).toBeCloseTo(450.0, 2);
  });

  it('Strict quality tolerance floor (-2)', () => {
    expect(getToleranceFloor(89, 'strict')).toBe(87);
  });

  it('Balanced quality tolerance floor (-7)', () => {
    expect(getToleranceFloor(89, 'balanced')).toBe(82);
  });

  it('Cost-first quality tolerance floor (-12)', () => {
    expect(getToleranceFloor(89, 'cost-first')).toBe(77);
  });

  it('Honest zero / no safe saving on reasoning workloads', () => {
    const line: WorkloadLine = {
      id: 'test-1',
      provider: 'OpenAI',
      model: 'o1',
      taskType: 'reasoning',
      requestsPerMonth: 10_000,
      avgInputTokens: 2000,
      avgOutputTokens: 1000,
      qualityTolerance: 'strict',
      repeatedPrefixPct: 0,
      deferrablePct: 0,
    };
    const res = optimizeLine(line);
    expect(res.levers.rightSizingSavings).toBe(0);
  });

  it('Batch API discount strictly applied to deferrable volume', () => {
    const line: WorkloadLine = {
      id: 'test-2',
      provider: 'OpenAI',
      model: 'gpt-4o',
      taskType: 'general',
      requestsPerMonth: 10_000,
      avgInputTokens: 500,
      avgOutputTokens: 250,
      qualityTolerance: 'strict',
      repeatedPrefixPct: 0,
      deferrablePct: 50,
    };
    const res = optimizeLine(line);
    expect(res.levers.batchSavings).toBeGreaterThan(0);
  });

  it('Prompt caching discount applied strictly to synchronous remainder', () => {
    const line: WorkloadLine = {
      id: 'test-3',
      provider: 'Anthropic',
      model: 'claude-3-5-sonnet',
      taskType: 'coding',
      requestsPerMonth: 50_000,
      avgInputTokens: 4000,
      avgOutputTokens: 800,
      qualityTolerance: 'strict',
      repeatedPrefixPct: 60,
      deferrablePct: 0,
    };
    const res = optimizeLine(line);
    expect(res.levers.cacheSavings).toBeGreaterThan(0);
    expect(res.optimizedMonthlyCost).toBeLessThan(res.currentMonthlyCost);
  });

  it('Double-counting prevention across chained levers', () => {
    const line: WorkloadLine = {
      id: 'test-4',
      provider: 'OpenAI',
      model: 'gpt-4o',
      taskType: 'general',
      requestsPerMonth: 20_000,
      avgInputTokens: 2000,
      avgOutputTokens: 500,
      qualityTolerance: 'balanced',
      repeatedPrefixPct: 50,
      deferrablePct: 50,
    };
    const res = optimizeLine(line);
    const sumOfLevers =
      res.levers.rightSizingSavings +
      res.levers.routingSavings +
      res.levers.batchSavings +
      res.levers.cacheSavings +
      res.levers.committedSavings;

    expect(res.monthlySavings).toBeCloseTo(sumOfLevers, 1);
  });

  it('Multi-line workload waterfall aggregation', () => {
    const lines: WorkloadLine[] = [
      {
        id: 'test-5',
        provider: 'OpenAI',
        model: 'gpt-4o',
        taskType: 'general',
        requestsPerMonth: 100_000,
        avgInputTokens: 1500,
        avgOutputTokens: 500,
        qualityTolerance: 'balanced',
        repeatedPrefixPct: 40,
        deferrablePct: 20,
      },
      {
        id: 'test-6',
        provider: 'Anthropic',
        model: 'claude-3-5-sonnet',
        taskType: 'coding',
        requestsPerMonth: 50_000,
        avgInputTokens: 3000,
        avgOutputTokens: 1000,
        qualityTolerance: 'strict',
        repeatedPrefixPct: 50,
        deferrablePct: 0,
      },
    ];

    const summary = optimizeWorkload(lines);
    expect(summary.totalBaselineMonthlyCost).toBeGreaterThan(0);
    expect(summary.totalOptimizedMonthlyCost).toBeLessThan(summary.totalBaselineMonthlyCost);
  });

  it('Risk band assignments from quality score delta', () => {
    expect(getRiskBand(0)).toBe('none');
    expect(getRiskBand(-1)).toBe('low');
    expect(getRiskBand(-5)).toBe('medium');
    expect(getRiskBand(-10)).toBe('high');
  });
});
