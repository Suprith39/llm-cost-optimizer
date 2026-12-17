// Core domain types for the LLM Cost Optimizer

export type TaskType =
  | 'chat'
  | 'classification'
  | 'summarisation'
  | 'code'
  | 'rag'
  | 'agentic';

export type QualityRequirement =
  | 'frontier'   // must stay frontier
  | 'good-enough' // good enough is fine
  | 'cheapest';  // cheapest that works

export type Provider =
  | 'openai'
  | 'anthropic'
  | 'google'
  | 'mistral'
  | 'deepseek'
  | 'groq';

export interface WorkloadLine {
  id: string;
  name: string;
  provider: Provider;
  model: string;
  requestsPerMonth: number;
  avgInputTokens: number;
  avgOutputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixShare: number;   // 0-1, fraction of input that is repeated prefix
  batchEligibleShare: number;    // 0-1, fraction of requests that can wait 24h
}

export interface ModelSpec {
  id: string;
  provider: Provider;
  name: string;
  displayName: string;
  tier: 'flagship' | 'mid' | 'small';
  inputPricePer1M: number;   // USD per 1M input tokens
  outputPricePer1M: number;  // USD per 1M output tokens
  cacheWritePricePer1M?: number;
  cacheReadPricePer1M?: number;
  batchInputPricePer1M?: number;
  batchOutputPricePer1M?: number;
  contextWindow: number;
  // Quality tier scores per task type (1=best, 3=worst in tier)
  qualityTiers: Partial<Record<TaskType, 'frontier' | 'capable' | 'basic'>>;
}

export interface CostBreakdown {
  currentMonthlyCost: number;
  optimisedMonthlyCost: number;
  annualSavings: number;

  leverSavings: {
    modelDowngrade: number;
    caching: number;
    batchPricing: number;
    routing: number;
    committedCapacity: number;
  };

  perLineCosts: LineCostResult[];
}

export interface LineCostResult {
  lineId: string;
  lineName: string;
  currentModel: string;
  currentMonthlyCost: number;
  recommendedModel: string;
  optimisedMonthlyCost: number;
  monthlySavings: number;
  reason: string;
  topThreeOptions: ModelOption[];
  leverBreakdown: {
    modelDowngrade: number;
    caching: number;
    batchPricing: number;
    routing: number;
    committedCapacity: number;
  };
}

export interface ModelOption {
  model: ModelSpec;
  monthlyCost: number;
  qualityTier: string;
  tradeOff: string;
}

export interface Report {
  id: string;
  createdAt: string;
  workload: WorkloadLine[];
  costBreakdown: CostBreakdown;
  // PII — stripped from public views
  email?: string;
  companyName?: string;
}

export interface Lead {
  email: string;
  companyName?: string;
  role?: string;
  monthlySpendBand?: string;
  reportId: string;
}

// Schema for LLM-parsed intake
export interface ParsedWorkload {
  lines: Array<{
    name: string;
    provider: Provider;
    model: string;
    requestsPerMonth: number;
    avgInputTokens: number;
    avgOutputTokens: number;
    taskType: TaskType;
    qualityRequirement: QualityRequirement;
    repeatedPrefixShare: number;
    batchEligibleShare: number;
    inferredFields: string[];  // which fields were inferred vs explicit
  }>;
  confidence: 'high' | 'medium' | 'low';
  notes: string;
}
