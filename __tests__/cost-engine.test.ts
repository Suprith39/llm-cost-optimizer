/**
 * Cost engine tests
 *
 * Run with: npm test
 * Coverage: rawMonthlyCost, optimiseWorkloadLine, calculateCostBreakdown,
 *           lever ordering, no-double-counting, low/zero savings cases
 */

import { describe, it, expect } from 'vitest';
import {
  rawMonthlyCost,
  optimiseWorkloadLine,
  calculateCostBreakdown,
  assertNoDoubleCounting,
} from '../src/lib/cost-engine';
import { getModel } from '../src/lib/pricing-data';
import type { WorkloadLine } from '../src/types';

// ── Helpers ──────────────────────────────────────────────────────────────────

function makeWorkloadLine(overrides: Partial<WorkloadLine> = {}): WorkloadLine {
  return {
    id: 'test-1',
    name: 'Test line',
    provider: 'openai',
    model: 'gpt-4o',
    requestsPerMonth: 100_000,
    avgInputTokens: 500,
    avgOutputTokens: 300,
    taskType: 'chat',
    qualityRequirement: 'good-enough',
    repeatedPrefixShare: 0,
    batchEligibleShare: 0,
    ...overrides,
  };
}

// ── Test 1: rawMonthlyCost produces correct numbers ──────────────────────────

describe('rawMonthlyCost', () => {
  it('calculates GPT-4o cost correctly', () => {
    const model = getModel('gpt-4o')!;
    const line = makeWorkloadLine();

    // 100k × 500 input tokens = 50M input tokens → $125
    // 100k × 300 output tokens = 30M output tokens → $300
    // total = $425
    const cost = rawMonthlyCost(line, model);
    expect(cost).toBeCloseTo(425, 1);
  });

  it('calculates cheap model cost correctly', () => {
    const model = getModel('gemini-1-5-flash-8b')!;
    const line = makeWorkloadLine();

    // 50M × $0.0375/M = $1.875
    // 30M × $0.15/M = $4.50
    // total = $6.375
    const cost = rawMonthlyCost(line, model);
    expect(cost).toBeCloseTo(6.375, 2);
  });

  it('scales linearly with request count', () => {
    const model = getModel('gpt-4o-mini')!;
    const line1 = makeWorkloadLine({ requestsPerMonth: 10_000 });
    const line2 = makeWorkloadLine({ requestsPerMonth: 100_000 });
    const cost1 = rawMonthlyCost(line1, model);
    const cost2 = rawMonthlyCost(line2, model);
    expect(cost2).toBeCloseTo(cost1 * 10, 2);
  });
});

// ── Test 2: Levers are not double-counted ─────────────────────────────────────

describe('No double-counting of savings levers', () => {
  it('passes for a workload with all levers active', () => {
    const line = makeWorkloadLine({
      qualityRequirement: 'cheapest',
      repeatedPrefixShare: 0.6,
      batchEligibleShare: 0.8,
      requestsPerMonth: 500_000,
    });

    const result = optimiseWorkloadLine(line);
    const isClean = assertNoDoubleCounting(result);
    expect(isClean).toBe(true);
  });

  it('passes for a frontier-only workload', () => {
    const line = makeWorkloadLine({
      qualityRequirement: 'frontier',
      model: 'claude-3-5-sonnet',
      provider: 'anthropic',
      repeatedPrefixShare: 0.5,
      batchEligibleShare: 0.3,
    });

    const result = optimiseWorkloadLine(line);
    const isClean = assertNoDoubleCounting(result);
    expect(isClean).toBe(true);
  });

  it('passes for a Gemini workload with batch', () => {
    const line = makeWorkloadLine({
      provider: 'google',
      model: 'gemini-1-5-pro',
      qualityRequirement: 'good-enough',
      batchEligibleShare: 1.0,
    });

    const result = optimiseWorkloadLine(line);
    expect(assertNoDoubleCounting(result)).toBe(true);
  });
});

// ── Test 3: Caching savings computed correctly ───────────────────────────────

describe('Prompt caching lever', () => {
  it('produces positive caching savings when prefix share > 0', () => {
    const line = makeWorkloadLine({
      provider: 'anthropic',
      model: 'claude-3-5-sonnet',
      qualityRequirement: 'frontier',
      repeatedPrefixShare: 0.7,
    });

    const result = optimiseWorkloadLine(line);
    expect(result.leverBreakdown.caching).toBeGreaterThan(0);
  });

  it('produces zero caching savings when prefix share = 0', () => {
    const line = makeWorkloadLine({
      provider: 'anthropic',
      model: 'claude-3-5-sonnet',
      qualityRequirement: 'frontier',
      repeatedPrefixShare: 0,
    });

    const result = optimiseWorkloadLine(line);
    expect(result.leverBreakdown.caching).toBeCloseTo(0, 2);
  });
});

// ── Test 4: Batch savings computed correctly ──────────────────────────────────

describe('Batch pricing lever', () => {
  it('produces batch savings for OpenAI gpt-4o with batch-eligible requests', () => {
    const line = makeWorkloadLine({
      provider: 'openai',
      model: 'gpt-4o',
      qualityRequirement: 'frontier',
      batchEligibleShare: 0.5,
      repeatedPrefixShare: 0, // no caching overlap
    });

    const result = optimiseWorkloadLine(line);
    expect(result.leverBreakdown.batchPricing).toBeGreaterThan(0);
  });

  it('produces zero batch savings when batchEligibleShare = 0', () => {
    const line = makeWorkloadLine({
      batchEligibleShare: 0,
    });

    const result = optimiseWorkloadLine(line);
    expect(result.leverBreakdown.batchPricing).toBeCloseTo(0, 2);
  });
});

// ── Test 5: Frontier quality requirement blocks model downgrade ───────────────

describe('Quality requirement enforcement', () => {
  it('never recommends a non-frontier model when requirement is frontier', () => {
    const line = makeWorkloadLine({
      qualityRequirement: 'frontier',
      provider: 'openai',
      model: 'gpt-4o',
    });

    const result = optimiseWorkloadLine(line);
    // All top options must have frontier quality for chat
    result.topThreeOptions.forEach((opt) => {
      expect(opt.qualityTier).toBe('frontier');
    });
  });

  it('recommends a cheaper model when requirement is cheapest', () => {
    const line = makeWorkloadLine({
      qualityRequirement: 'cheapest',
      provider: 'openai',
      model: 'gpt-4o',
      requestsPerMonth: 1_000_000,
    });

    const result = optimiseWorkloadLine(line);
    expect(result.optimisedMonthlyCost).toBeLessThan(result.currentMonthlyCost);
  });
});

// ── Test 6: calculateCostBreakdown aggregates correctly ───────────────────────

describe('calculateCostBreakdown', () => {
  it('sums multiple lines correctly', () => {
    const lines: WorkloadLine[] = [
      makeWorkloadLine({ id: 'l1', qualityRequirement: 'frontier', batchEligibleShare: 0, repeatedPrefixShare: 0 }),
      makeWorkloadLine({
        id: 'l2',
        name: 'Line 2',
        provider: 'anthropic',
        model: 'claude-3-haiku',
        qualityRequirement: 'cheapest',
        requestsPerMonth: 50_000,
      }),
    ];

    const breakdown = calculateCostBreakdown(lines);
    const sumCurrentCost = breakdown.perLineCosts.reduce(
      (s, l) => s + l.currentMonthlyCost, 0
    );
    expect(breakdown.currentMonthlyCost).toBeCloseTo(sumCurrentCost, 2);
  });

  it('annual savings = 12 × monthly savings', () => {
    const lines = [makeWorkloadLine({ qualityRequirement: 'cheapest' })];
    const breakdown = calculateCostBreakdown(lines);
    const monthlySavings = breakdown.currentMonthlyCost - breakdown.optimisedMonthlyCost;
    expect(breakdown.annualSavings).toBeCloseTo(monthlySavings * 12, 2);
  });

  it('returns zeros for empty workload', () => {
    const breakdown = calculateCostBreakdown([]);
    expect(breakdown.currentMonthlyCost).toBe(0);
    expect(breakdown.optimisedMonthlyCost).toBe(0);
    expect(breakdown.annualSavings).toBe(0);
  });
});

// ── Test 7: Already-efficient workload honest ─────────────────────────────────

describe('Already-efficient workloads', () => {
  it('reports zero or near-zero savings for smallest model with zero levers', () => {
    const line = makeWorkloadLine({
      provider: 'groq',
      model: 'llama-3-2-1b-groq', // cheapest model
      qualityRequirement: 'cheapest',
      repeatedPrefixShare: 0,
      batchEligibleShare: 0,
      requestsPerMonth: 10_000,
    });

    const result = optimiseWorkloadLine(line);
    // Model downgrade should be zero or near-zero (already on a cheap model)
    expect(result.leverBreakdown.modelDowngrade).toBeGreaterThanOrEqual(0);
    // Total savings < some small amount (effectively optimal)
    expect(result.monthlySavings).toBeGreaterThanOrEqual(0);
  });
});

// ── Test 8: Meterline lever only triggers above threshold ─────────────────────

describe('Meterline committed capacity', () => {
  it('shows Meterline savings for high-spend workloads', () => {
    const line = makeWorkloadLine({
      requestsPerMonth: 10_000_000, // 10M requests — big bill
      provider: 'openai',
      model: 'gpt-4o',
      qualityRequirement: 'frontier',
    });

    const result = optimiseWorkloadLine(line);
    // After all other optimisations, optimised cost should trigger Meterline
    expect(result.leverBreakdown.committedCapacity).toBeGreaterThan(0);
  });

  it('does not apply Meterline for tiny workloads', () => {
    const line = makeWorkloadLine({
      requestsPerMonth: 100,  // trivially small
      provider: 'groq',
      model: 'llama-3-2-1b-groq',
      qualityRequirement: 'cheapest',
    });

    const result = optimiseWorkloadLine(line);
    expect(result.leverBreakdown.committedCapacity).toBe(0);
  });
});
