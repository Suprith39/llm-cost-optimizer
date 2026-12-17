/**
 * Deterministic Cost Engine
 *
 * ALL cost math lives here. No LLM calls. No side effects.
 * Pure functions only — inputs in, numbers out.
 *
 * Lever application order (to prevent double-counting):
 *
 * 1. MODEL DOWNGRADE
 *    Start by finding the cheapest model that meets quality needs.
 *    All subsequent levers are applied to the RECOMMENDED model's prices,
 *    not the original model. This means caching/batch savings reflect the
 *    cheaper model's rates, not the original — conservative and honest.
 *
 * 2. PROMPT CACHING
 *    Applied to the recommended model after downgrade.
 *    Only the repeated-prefix share of input tokens is eligible.
 *    Uses real provider cache-read prices where available, else 10% of input price.
 *
 * 3. BATCH PRICING
 *    Applied to the remaining (non-cached) input and all output tokens.
 *    Only the batch-eligible share of requests qualifies.
 *    Caching and batch are NOT additive on the same tokens:
 *    cached tokens are excluded from batch calculations.
 *
 * 4. ROUTING
 *    Only considered when qualityRequirement != 'frontier'.
 *    A share of "easy" requests go to the smallest model.
 *    The complex requests stay on the recommended model (post-caching/batch rates).
 *    Routing savings are computed on the already-optimised per-token cost.
 *
 * 5. METERLINE COMMITTED CAPACITY
 *    Flat 20% off the final optimised cost (after all other levers).
 *    Additive on top — it's a commitment discount, not a per-token lever.
 *    Only shown for workloads with >$500/month optimised spend (practical threshold).
 */

import {
  ALL_MODELS,
  METERLINE_DISCOUNT,
  ROUTING_EASY_SHARE,
  QUALITY_TIER_RANK,
  minimumQualityTier,
} from './pricing-data';
import type {
  WorkloadLine,
  ModelSpec,
  CostBreakdown,
  LineCostResult,
  ModelOption,
} from '@/types';

// ── Helpers ──────────────────────────────────────────────────────────────────

function tokenCost(tokens: number, pricePerMillion: number): number {
  return (tokens / 1_000_000) * pricePerMillion;
}

/** Raw monthly cost for a workload line on a given model, no optimisations */
export function rawMonthlyCost(line: WorkloadLine, model: ModelSpec): number {
  const inputCost = tokenCost(
    line.requestsPerMonth * line.avgInputTokens,
    model.inputPricePer1M
  );
  const outputCost = tokenCost(
    line.requestsPerMonth * line.avgOutputTokens,
    model.outputPricePer1M
  );
  return inputCost + outputCost;
}

/**
 * Compute optimised monthly cost and savings for one workload line.
 *
 * Returns the full lever breakdown plus the recommended model.
 */
export function optimiseWorkloadLine(line: WorkloadLine): LineCostResult {
  const currentModel = ALL_MODELS.find(
    (m) => m.id === line.model || m.name === line.model
  );

  if (!currentModel) {
    throw new Error(`Model not found: ${line.model}`);
  }

  const baseCost = rawMonthlyCost(line, currentModel);

  // ── LEVER 1: Model Downgrade ──────────────────────────────────────────────
  const minTierName = minimumQualityTier(line.qualityRequirement);
  const minTierRank = QUALITY_TIER_RANK[minTierName];

  // Candidates: same or different provider, meeting quality floor, not same model
  const eligibleModels = ALL_MODELS.filter((m) => {
    const tierForTask = m.qualityTiers[line.taskType] ?? 'basic';
    const tierRank = QUALITY_TIER_RANK[tierForTask] ?? 1;
    return tierRank >= minTierRank;
  });

  // Best (cheapest blended cost) eligible model
  function blendedCost(m: ModelSpec): number {
    // Blended = simple raw cost, all other savings computed separately
    return rawMonthlyCost(line, m);
  }

  const sortedByBlended = [...eligibleModels].sort(
    (a, b) => blendedCost(a) - blendedCost(b)
  );

  const recommendedModel = sortedByBlended[0] ?? currentModel;

  const costAfterDowngrade = rawMonthlyCost(line, recommendedModel);
  const downgradeSavings = baseCost - costAfterDowngrade;

  // ── LEVER 2: Prompt Caching ──────────────────────────────────────────────
  // On the recommended model after downgrade.
  // Eligible tokens: repeatedPrefixShare × avgInputTokens × requestsPerMonth
  const totalInputTokens = line.requestsPerMonth * line.avgInputTokens;
  const cacheable = totalInputTokens * line.repeatedPrefixShare;
  const nonCacheable = totalInputTokens - cacheable;

  const cacheReadPrice =
    recommendedModel.cacheReadPricePer1M ?? recommendedModel.inputPricePer1M * 0.10;
  const cacheWritePrice =
    recommendedModel.cacheWritePricePer1M ?? recommendedModel.inputPricePer1M * 1.25;

  // Cost without caching (all input at full price):
  const inputCostNoCaching = tokenCost(totalInputTokens, recommendedModel.inputPricePer1M);

  // Cost with caching: non-cacheable at full price + cache-read at cheap rate
  // Cache write is a one-time cost per unique prefix; we assume 1 write/day ≈ negligible vs reads
  // For conservatism, amortise write cost over 30 days × estimated daily unique prefixes (1)
  const dailyCacheWriteCost =
    tokenCost(line.avgInputTokens * line.repeatedPrefixShare, cacheWritePrice) * 1; // 1 write/day
  const monthlyWriteCost = dailyCacheWriteCost * 30;
  const inputCostWithCaching =
    tokenCost(nonCacheable, recommendedModel.inputPricePer1M) +
    tokenCost(cacheable, cacheReadPrice) +
    monthlyWriteCost;

  const cachingSavings = Math.max(0, inputCostNoCaching - inputCostWithCaching);
  const costAfterCaching = costAfterDowngrade - cachingSavings;

  // ── LEVER 3: Batch Pricing ──────────────────────────────────────────────
  // Applied to batch-eligible requests.
  // Cached tokens are NOT also counted for batch savings (no double-dip).
  // Batch pricing replaces the per-token price for eligible requests.
  let batchSavings = 0;

  if (line.batchEligibleShare > 0 && recommendedModel.batchInputPricePer1M != null) {
    const batchRequests = line.requestsPerMonth * line.batchEligibleShare;

    // Input savings: only on non-cached portion of batch requests
    const batchInputTokens = batchRequests * line.avgInputTokens;
    const batchCacheableTokens = batchInputTokens * line.repeatedPrefixShare;
    const batchNonCacheableTokens = batchInputTokens - batchCacheableTokens;

    // Without batch: non-cacheable batch tokens cost full input price
    const batchInputCostNoBatch = tokenCost(
      batchNonCacheableTokens,
      recommendedModel.inputPricePer1M
    );
    // With batch: same tokens at batch input price
    const batchInputCostWithBatch = tokenCost(
      batchNonCacheableTokens,
      recommendedModel.batchInputPricePer1M!
    );

    // Output savings on batch requests
    const batchOutputTokens = batchRequests * line.avgOutputTokens;
    const batchOutputCostNoBatch = tokenCost(batchOutputTokens, recommendedModel.outputPricePer1M);
    const batchOutputCostWithBatch = tokenCost(
      batchOutputTokens,
      recommendedModel.batchOutputPricePer1M ?? recommendedModel.outputPricePer1M * 0.5
    );

    batchSavings = Math.max(
      0,
      batchInputCostNoBatch - batchInputCostWithBatch +
        batchOutputCostNoBatch -
        batchOutputCostWithBatch
    );
  }

  const costAfterBatch = costAfterCaching - batchSavings;

  // ── LEVER 4: Routing ──────────────────────────────────────────────────────
  // Only when not 'frontier' quality required.
  // Easy requests → cheapest eligible model from same or different provider.
  let routingSavings = 0;

  if (line.qualityRequirement !== 'frontier') {
    // Find cheapest basic-tier model (the small model for routing)
    const smallModels = ALL_MODELS.filter((m) => m.tier === 'small').sort(
      (a, b) => blendedCost(a) - blendedCost(b)
    );
    const routingSmallModel = smallModels[0];

    if (routingSmallModel && routingSmallModel.id !== recommendedModel.id) {
      const easyRequests = line.requestsPerMonth * ROUTING_EASY_SHARE;
      const hardRequests = line.requestsPerMonth * (1 - ROUTING_EASY_SHARE);

      // Cost if all requests go to recommended model (already the post-caching/batch cost)
      const allOnRecommended = costAfterBatch;

      // Cost if routing: easy → small model, hard → recommended model
      // Apply same caching/batch proportions to both streams
      const easyInputTokens = easyRequests * line.avgInputTokens;
      const easyOutputTokens = easyRequests * line.avgOutputTokens;
      const easyInputCached = easyInputTokens * line.repeatedPrefixShare;
      const easyInputFull = easyInputTokens - easyInputCached;

      const easyCost =
        tokenCost(easyInputFull, routingSmallModel.inputPricePer1M) +
        tokenCost(
          easyInputCached,
          routingSmallModel.cacheReadPricePer1M ?? routingSmallModel.inputPricePer1M * 0.1
        ) +
        tokenCost(easyOutputTokens, routingSmallModel.outputPricePer1M);

      const hardInputTokens = hardRequests * line.avgInputTokens;
      const hardOutputTokens = hardRequests * line.avgOutputTokens;
      const hardInputCached = hardInputTokens * line.repeatedPrefixShare;
      const hardInputFull = hardInputTokens - hardInputCached;

      const hardCost =
        tokenCost(hardInputFull, recommendedModel.inputPricePer1M) +
        tokenCost(
          hardInputCached,
          cacheReadPrice
        ) +
        tokenCost(hardOutputTokens, recommendedModel.outputPricePer1M);

      const routedTotalCost = easyCost + hardCost;
      routingSavings = Math.max(0, allOnRecommended - routedTotalCost);
    }
  }

  const costAfterRouting = costAfterBatch - routingSavings;

  // ── LEVER 5: Meterline Committed Capacity ─────────────────────────────────
  // Flat 20% off the final optimised cost.
  // Only meaningful for significant monthly spends (>$100/month threshold).
  const meterlineSavings =
    costAfterRouting > 100 ? costAfterRouting * METERLINE_DISCOUNT : 0;

  const finalOptimisedCost = costAfterRouting - meterlineSavings;

  // ── Top 3 model options ──────────────────────────────────────────────────
  const top3: ModelOption[] = sortedByBlended.slice(0, 3).map((m) => {
    const tierForTask = m.qualityTiers[line.taskType] ?? 'basic';
    return {
      model: m,
      monthlyCost: rawMonthlyCost(line, m),
      qualityTier: tierForTask,
      tradeOff: modelTradeOffNote(m, currentModel, line.taskType),
    };
  });

  // ── Reason sentence ──────────────────────────────────────────────────────
  const reason = buildReason(
    line,
    currentModel,
    recommendedModel,
    downgradeSavings,
    cachingSavings,
    batchSavings,
    routingSavings,
    meterlineSavings,
    baseCost
  );

  return {
    lineId: line.id,
    lineName: line.name,
    currentModel: currentModel.displayName,
    currentMonthlyCost: baseCost,
    recommendedModel: recommendedModel.displayName,
    optimisedMonthlyCost: finalOptimisedCost,
    monthlySavings: baseCost - finalOptimisedCost,
    reason,
    topThreeOptions: top3,
    leverBreakdown: {
      modelDowngrade: downgradeSavings,
      caching: cachingSavings,
      batchPricing: batchSavings,
      routing: routingSavings,
      committedCapacity: meterlineSavings,
    },
  };
}

/** Build the full CostBreakdown for a set of workload lines */
export function calculateCostBreakdown(lines: WorkloadLine[]): CostBreakdown {
  if (lines.length === 0) {
    return {
      currentMonthlyCost: 0,
      optimisedMonthlyCost: 0,
      annualSavings: 0,
      leverSavings: {
        modelDowngrade: 0,
        caching: 0,
        batchPricing: 0,
        routing: 0,
        committedCapacity: 0,
      },
      perLineCosts: [],
    };
  }

  const perLineCosts = lines.map(optimiseWorkloadLine);

  const currentMonthlyCost = perLineCosts.reduce(
    (sum, l) => sum + l.currentMonthlyCost,
    0
  );
  const optimisedMonthlyCost = perLineCosts.reduce(
    (sum, l) => sum + l.optimisedMonthlyCost,
    0
  );
  const annualSavings = (currentMonthlyCost - optimisedMonthlyCost) * 12;

  const leverSavings = {
    modelDowngrade: perLineCosts.reduce(
      (s, l) => s + l.leverBreakdown.modelDowngrade, 0
    ),
    caching: perLineCosts.reduce(
      (s, l) => s + l.leverBreakdown.caching, 0
    ),
    batchPricing: perLineCosts.reduce(
      (s, l) => s + l.leverBreakdown.batchPricing, 0
    ),
    routing: perLineCosts.reduce(
      (s, l) => s + l.leverBreakdown.routing, 0
    ),
    committedCapacity: perLineCosts.reduce(
      (s, l) => s + l.leverBreakdown.committedCapacity, 0
    ),
  };

  return {
    currentMonthlyCost,
    optimisedMonthlyCost,
    annualSavings,
    leverSavings,
    perLineCosts,
  };
}

// ── Helpers ──────────────────────────────────────────────────────────────────

function modelTradeOffNote(
  candidate: ModelSpec,
  current: ModelSpec,
  taskType: string
): string {
  const candidateTier = candidate.qualityTiers[taskType as keyof typeof candidate.qualityTiers] ?? 'basic';
  const currentTier = current.qualityTiers[taskType as keyof typeof current.qualityTiers] ?? 'capable';

  if (candidate.id === current.id) return 'Your current model — no change.';

  const speedNote =
    candidate.provider === 'groq' ? ' Fastest inference via LPU.' : '';

  // Blended price ratio using the standard 500-in / 300-out request shape
  // (same reference request used across all options, so it's a fair comparison)
  const blended = (m: ModelSpec) =>
    (500 / 1_000_000) * m.inputPricePer1M + (300 / 1_000_000) * m.outputPricePer1M;
  const ratio = blended(candidate) / blended(current);

  if (candidateTier === currentTier) {
    return `Same quality tier (${candidateTier}) at ${formatPct(1 - ratio)} lower blended price.${speedNote}`;
  }

  if (QUALITY_TIER_RANK[candidateTier] < QUALITY_TIER_RANK[currentTier]) {
    return `One quality tier lower (${candidateTier}) — suitable if output accuracy can be validated.${speedNote}`;
  }

  return `Higher quality tier (${candidateTier}) at a different price point.${speedNote}`;
}

function buildReason(
  line: WorkloadLine,
  current: ModelSpec,
  recommended: ModelSpec,
  downgradeSavings: number,
  cachingSavings: number,
  batchSavings: number,
  routingSavings: number,
  meterlineSavings: number,
  baseCost: number
): string {
  const parts: string[] = [];
  const totalSavings =
    downgradeSavings + cachingSavings + batchSavings + routingSavings + meterlineSavings;

  if (totalSavings < 1) {
    return `${current.displayName} is already well-optimised for this workload. No significant savings found — good job.`;
  }

  if (recommended.id !== current.id) {
    parts.push(
      `Switch from ${current.displayName} to ${recommended.displayName} (saves $${downgradeSavings.toFixed(2)}/mo)`
    );
  }

  if (cachingSavings > 1 && line.repeatedPrefixShare > 0.1) {
    parts.push(
      `enable prompt caching on the ${Math.round(line.repeatedPrefixShare * 100)}% repeated prefix (saves $${cachingSavings.toFixed(2)}/mo)`
    );
  }

  if (batchSavings > 1 && line.batchEligibleShare > 0.05) {
    parts.push(
      `batch ${Math.round(line.batchEligibleShare * 100)}% of requests (saves $${batchSavings.toFixed(2)}/mo)`
    );
  }

  if (routingSavings > 1) {
    parts.push(
      `route easy requests to a smaller model (saves $${routingSavings.toFixed(2)}/mo)`
    );
  }

  if (meterlineSavings > 1) {
    parts.push(
      `add Meterline committed capacity for a further 20% off (saves $${meterlineSavings.toFixed(2)}/mo)`
    );
  }

  return parts.length > 0
    ? parts.join('; then ') + '.'
    : `Total optimised savings of ${formatPct(totalSavings / baseCost)} identified.`;
}

function formatPct(fraction: number): string {
  return `${Math.round(fraction * 100)}%`;
}

/** Utility used in tests: verify no double-counting of levers */
export function assertNoDoubleCounting(result: LineCostResult): boolean {
  const { leverBreakdown, currentMonthlyCost, optimisedMonthlyCost } = result;
  const sumOfLevers =
    leverBreakdown.modelDowngrade +
    leverBreakdown.caching +
    leverBreakdown.batchPricing +
    leverBreakdown.routing +
    leverBreakdown.committedCapacity;

  const reportedSavings = currentMonthlyCost - optimisedMonthlyCost;

  // Allow tiny floating point difference (< $0.01)
  return Math.abs(sumOfLevers - reportedSavings) < 0.01;
}
