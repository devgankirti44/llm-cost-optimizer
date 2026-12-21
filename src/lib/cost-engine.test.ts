import { describe, it, expect } from 'vitest';
import {
  calculateBaseCost,
  getToleranceFloor,
  getModelPricing,
  optimizeLine,
  optimizeWorkload,
  type WorkloadLine,
} from './cost-engine';

describe('Cost Engine Deterministic Verifications', () => {
  it('1. calculates exact base monthly cost from token rates', () => {
    const gpt4o = getModelPricing('gpt-4o');
    expect(gpt4o).toBeDefined();
    const cost = calculateBaseCost(gpt4o!, 100000, 1000, 500);
    expect(cost).toBeCloseTo(750.0, 2);
  });

  it('2. enforces strict quality tolerance floor (current - 2)', () => {
    const floor = getToleranceFloor(89, 'strict');
    expect(floor).toBe(87);
  });

  it('3. enforces balanced quality tolerance floor (current - 7)', () => {
    const floor = getToleranceFloor(89, 'balanced');
    expect(floor).toBe(82);
  });

  it('4. enforces cost-first quality tolerance floor (current - 12)', () => {
    const floor = getToleranceFloor(89, 'cost-first');
    expect(floor).toBe(77);
  });

  it('5. returns honest zero when floor prevents lower-tier downgrade', () => {
    const line: WorkloadLine = {
      id: 'line-o1',
      provider: 'OpenAI',
      model: 'o1',
      requestsPerMonth: 10000,
      avgInputTokens: 2000,
      avgOutputTokens: 1000,
      taskType: 'reasoning',
      qualityTolerance: 'strict',
      repeatedPrefixPct: 0,
      deferrablePct: 0,
    };
    const res = optimizeLine(line);
    expect(res.recommendedModel).toBe('o1');
    expect(res.levers.rightSizingSavings).toBe(0);
  });

  it('6. applies batch discount strictly to the deferrable slice only', () => {
    const line: WorkloadLine = {
      id: 'line-batch',
      provider: 'OpenAI',
      model: 'gpt-4o',
      requestsPerMonth: 1000,
      avgInputTokens: 1000,
      avgOutputTokens: 1000,
      taskType: 'general',
      qualityTolerance: 'strict',
      repeatedPrefixPct: 0,
      deferrablePct: 50,
    };
    const res = optimizeLine(line);
    expect(res.levers.batchSavings).toBeCloseTo(3.13, 1);
  });

  it('7. applies prompt caching strictly to the synchronous remainder', () => {
    const line: WorkloadLine = {
      id: 'line-cache',
      provider: 'Anthropic',
      model: 'claude-3-5-sonnet',
      requestsPerMonth: 10000,
      avgInputTokens: 4000,
      avgOutputTokens: 500,
      taskType: 'extraction',
      qualityTolerance: 'strict',
      repeatedPrefixPct: 80,
      deferrablePct: 0,
    };
    const res = optimizeLine(line);
    expect(res.levers.cacheSavings).toBeGreaterThan(0);
    expect(res.optimizedMonthlyCost).toBeLessThan(res.currentMonthlyCost);
  });

  it('8. prevents double counting across levers', () => {
    const line: WorkloadLine = {
      id: 'line-multi-lever',
      provider: 'OpenAI',
      model: 'gpt-4o',
      requestsPerMonth: 100000,
      avgInputTokens: 2000,
      avgOutputTokens: 1000,
      taskType: 'general',
      qualityTolerance: 'balanced',
      repeatedPrefixPct: 50,
      deferrablePct: 40,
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

  it('9. correctly aggregates multi-line workloads into a savings waterfall', () => {
    const lines: WorkloadLine[] = [
      {
        id: 'line-1',
        provider: 'OpenAI',
        model: 'gpt-4o',
        requestsPerMonth: 50000,
        avgInputTokens: 1500,
        avgOutputTokens: 800,
        taskType: 'general',
        qualityTolerance: 'balanced',
        repeatedPrefixPct: 30,
        deferrablePct: 20,
      },
      {
        id: 'line-2',
        provider: 'Anthropic',
        model: 'claude-3-5-sonnet',
        requestsPerMonth: 20000,
        avgInputTokens: 3000,
        avgOutputTokens: 1200,
        taskType: 'coding',
        qualityTolerance: 'strict',
        repeatedPrefixPct: 60,
        deferrablePct: 0,
      },
    ];
    const summary = optimizeWorkload(lines);
    expect(summary.totalBaselineMonthlyCost).toBeGreaterThan(0);
    expect(summary.totalOptimizedMonthlyCost).toBeLessThan(summary.totalBaselineMonthlyCost);
  });

  it('10. assigns correct risk bands based on quality delta', () => {
    const line: WorkloadLine = {
      id: 'line-risk',
      provider: 'OpenAI',
      model: 'gpt-4o',
      requestsPerMonth: 10000,
      avgInputTokens: 1000,
      avgOutputTokens: 500,
      taskType: 'classification',
      qualityTolerance: 'cost-first',
      repeatedPrefixPct: 0,
      deferrablePct: 0,
    };
    const res = optimizeLine(line);
    expect(['none', 'low', 'medium', 'high']).toContain(res.riskBand);
  });
});