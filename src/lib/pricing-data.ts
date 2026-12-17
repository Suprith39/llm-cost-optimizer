/**
 * LLM Pricing Catalog
 *
 * All prices are in USD per 1,000,000 tokens.
 * Sources are documented in PRICING_SOURCES.md.
 * Checked: 2026-12-16
 *
 * IMPORTANT: This file contains ONLY factual pricing data.
 * No LLM logic belongs here.
 */

import type { ModelSpec, Provider } from '@/types';

// ─── OpenAI ────────────────────────────────────────────────────────────────
// Source: https://openai.com/api/pricing/ — checked 2026-12-16
const OPENAI_MODELS: ModelSpec[] = [
  {
    id: 'gpt-4o',
    provider: 'openai',
    name: 'gpt-4o',
    displayName: 'GPT-4o',
    tier: 'flagship',
    inputPricePer1M: 2.50,
    outputPricePer1M: 10.00,
    cacheReadPricePer1M: 1.25,
    batchInputPricePer1M: 1.25,
    batchOutputPricePer1M: 5.00,
    contextWindow: 128000,
    qualityTiers: {
      chat: 'frontier',
      classification: 'frontier',
      summarisation: 'frontier',
      code: 'frontier',
      rag: 'frontier',
      agentic: 'frontier',
    },
  },
  {
    id: 'gpt-4o-mini',
    provider: 'openai',
    name: 'gpt-4o-mini',
    displayName: 'GPT-4o mini',
    tier: 'mid',
    inputPricePer1M: 0.15,
    outputPricePer1M: 0.60,
    cacheReadPricePer1M: 0.075,
    batchInputPricePer1M: 0.075,
    batchOutputPricePer1M: 0.30,
    contextWindow: 128000,
    qualityTiers: {
      chat: 'capable',
      classification: 'capable',
      summarisation: 'capable',
      code: 'capable',
      rag: 'capable',
      agentic: 'capable',
    },
  },
  {
    id: 'gpt-3.5-turbo',
    provider: 'openai',
    name: 'gpt-3.5-turbo',
    displayName: 'GPT-3.5 Turbo',
    tier: 'small',
    inputPricePer1M: 0.50,
    outputPricePer1M: 1.50,
    batchInputPricePer1M: 0.25,
    batchOutputPricePer1M: 0.75,
    contextWindow: 16385,
    qualityTiers: {
      chat: 'basic',
      classification: 'basic',
      summarisation: 'basic',
      code: 'basic',
      rag: 'basic',
      agentic: 'basic',
    },
  },
];

// ─── Anthropic ──────────────────────────────────────────────────────────────
// Source: https://www.anthropic.com/pricing (API pricing page) — checked 2026-12-16
// Claude 3.5 Sonnet: $3/$15, Claude 3.5 Haiku: $0.80/$4, Claude 3 Haiku: $0.25/$1.25
// Cache write: 1.25× input; Cache read: 0.1× input
const ANTHROPIC_MODELS: ModelSpec[] = [
  {
    id: 'claude-3-5-sonnet',
    provider: 'anthropic',
    name: 'claude-3-5-sonnet-20241022',
    displayName: 'Claude 3.5 Sonnet',
    tier: 'flagship',
    inputPricePer1M: 3.00,
    outputPricePer1M: 15.00,
    cacheWritePricePer1M: 3.75,   // 1.25× input
    cacheReadPricePer1M: 0.30,    // 0.10× input
    // Anthropic batch: 50% discount
    batchInputPricePer1M: 1.50,
    batchOutputPricePer1M: 7.50,
    contextWindow: 200000,
    qualityTiers: {
      chat: 'frontier',
      classification: 'frontier',
      summarisation: 'frontier',
      code: 'frontier',
      rag: 'frontier',
      agentic: 'frontier',
    },
  },
  {
    id: 'claude-3-5-haiku',
    provider: 'anthropic',
    name: 'claude-3-5-haiku-20241022',
    displayName: 'Claude 3.5 Haiku',
    tier: 'mid',
    inputPricePer1M: 0.80,
    outputPricePer1M: 4.00,
    cacheWritePricePer1M: 1.00,
    cacheReadPricePer1M: 0.08,
    batchInputPricePer1M: 0.40,
    batchOutputPricePer1M: 2.00,
    contextWindow: 200000,
    qualityTiers: {
      chat: 'capable',
      classification: 'capable',
      summarisation: 'capable',
      code: 'capable',
      rag: 'capable',
      agentic: 'capable',
    },
  },
  {
    id: 'claude-3-haiku',
    provider: 'anthropic',
    name: 'claude-3-haiku-20240307',
    displayName: 'Claude 3 Haiku',
    tier: 'small',
    inputPricePer1M: 0.25,
    outputPricePer1M: 1.25,
    cacheWritePricePer1M: 0.30,
    cacheReadPricePer1M: 0.03,
    batchInputPricePer1M: 0.125,
    batchOutputPricePer1M: 0.625,
    contextWindow: 200000,
    qualityTiers: {
      chat: 'basic',
      classification: 'capable',  // strong at structured extraction
      summarisation: 'basic',
      code: 'basic',
      rag: 'capable',
      agentic: 'basic',
    },
  },
];

// ─── Google Gemini ──────────────────────────────────────────────────────────
// Source: https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
// Gemini 1.5 Pro: $3.50/$10.50 (<=128k), Gemini 1.5 Flash: $0.075/$0.30
// Context caching: Gemini 1.5 Pro $0.875 write / $4.375/hr storage; Flash $0.01875
const GOOGLE_MODELS: ModelSpec[] = [
  {
    id: 'gemini-1-5-pro',
    provider: 'google',
    name: 'gemini-1.5-pro',
    displayName: 'Gemini 1.5 Pro',
    tier: 'flagship',
    inputPricePer1M: 3.50,
    outputPricePer1M: 10.50,
    cacheReadPricePer1M: 0.875,  // cached input
    batchInputPricePer1M: 1.75,
    batchOutputPricePer1M: 5.25,
    contextWindow: 2000000,
    qualityTiers: {
      chat: 'frontier',
      classification: 'frontier',
      summarisation: 'frontier',
      code: 'frontier',
      rag: 'frontier',
      agentic: 'frontier',
    },
  },
  {
    id: 'gemini-1-5-flash',
    provider: 'google',
    name: 'gemini-1.5-flash',
    displayName: 'Gemini 1.5 Flash',
    tier: 'mid',
    inputPricePer1M: 0.075,
    outputPricePer1M: 0.30,
    cacheReadPricePer1M: 0.01875,
    batchInputPricePer1M: 0.0375,
    batchOutputPricePer1M: 0.15,
    contextWindow: 1000000,
    qualityTiers: {
      chat: 'capable',
      classification: 'capable',
      summarisation: 'capable',
      code: 'capable',
      rag: 'capable',
      agentic: 'capable',
    },
  },
  {
    id: 'gemini-1-5-flash-8b',
    provider: 'google',
    name: 'gemini-1.5-flash-8b',
    displayName: 'Gemini 1.5 Flash-8B',
    tier: 'small',
    inputPricePer1M: 0.0375,
    outputPricePer1M: 0.15,
    cacheReadPricePer1M: 0.01,
    batchInputPricePer1M: 0.01875,
    batchOutputPricePer1M: 0.075,
    contextWindow: 1000000,
    qualityTiers: {
      chat: 'basic',
      classification: 'capable',
      summarisation: 'basic',
      code: 'basic',
      rag: 'basic',
      agentic: 'basic',
    },
  },
];

// ─── Mistral ────────────────────────────────────────────────────────────────
// Source: https://docs.mistral.ai/inference/pricing — checked 2026-12-16
// Large 4: $0.70/$2.10, Small 4: $0.15/$0.60, Ministral 3B: $0.10/$0.10
// Mistral Large 4 cached input: $0.07/1M
const MISTRAL_MODELS: ModelSpec[] = [
  {
    id: 'mistral-large-4',
    provider: 'mistral',
    name: 'mistral-large-latest',
    displayName: 'Mistral Large 4',
    tier: 'flagship',
    inputPricePer1M: 0.70,
    outputPricePer1M: 2.10,
    cacheReadPricePer1M: 0.07,
    batchInputPricePer1M: 0.35,
    batchOutputPricePer1M: 1.05,
    contextWindow: 131072,
    qualityTiers: {
      chat: 'capable',
      classification: 'capable',
      summarisation: 'capable',
      code: 'capable',
      rag: 'capable',
      agentic: 'capable',
    },
  },
  {
    id: 'mistral-small-4',
    provider: 'mistral',
    name: 'mistral-small-latest',
    displayName: 'Mistral Small 4',
    tier: 'mid',
    inputPricePer1M: 0.15,
    outputPricePer1M: 0.60,
    contextWindow: 32768,
    qualityTiers: {
      chat: 'capable',
      classification: 'capable',
      summarisation: 'capable',
      code: 'capable',
      rag: 'basic',
      agentic: 'basic',
    },
  },
  {
    id: 'ministral-3b',
    provider: 'mistral',
    name: 'ministral-3b-latest',
    displayName: 'Ministral 3B',
    tier: 'small',
    inputPricePer1M: 0.10,
    outputPricePer1M: 0.10,
    contextWindow: 128000,
    qualityTiers: {
      chat: 'basic',
      classification: 'basic',
      summarisation: 'basic',
      code: 'basic',
      rag: 'basic',
      agentic: 'basic',
    },
  },
];

// ─── DeepSeek ────────────────────────────────────────────────────────────────
// Source: https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
// V3 (deepseek-chat): $0.27/$1.10, cache read $0.07
// R1 (deepseek-reasoner): $0.55/$2.19, cache read $0.14
// V2.5 Lite (cheapest): ~$0.14/$0.28
const DEEPSEEK_MODELS: ModelSpec[] = [
  {
    id: 'deepseek-r1',
    provider: 'deepseek',
    name: 'deepseek-reasoner',
    displayName: 'DeepSeek R1',
    tier: 'flagship',
    inputPricePer1M: 0.55,
    outputPricePer1M: 2.19,
    cacheReadPricePer1M: 0.14,
    contextWindow: 128000,
    qualityTiers: {
      chat: 'capable',
      classification: 'capable',
      summarisation: 'capable',
      code: 'frontier',  // R1 excels at code/reasoning
      rag: 'capable',
      agentic: 'capable',
    },
  },
  {
    id: 'deepseek-v3',
    provider: 'deepseek',
    name: 'deepseek-chat',
    displayName: 'DeepSeek V3',
    tier: 'mid',
    inputPricePer1M: 0.27,
    outputPricePer1M: 1.10,
    cacheReadPricePer1M: 0.07,
    contextWindow: 128000,
    qualityTiers: {
      chat: 'capable',
      classification: 'capable',
      summarisation: 'capable',
      code: 'capable',
      rag: 'capable',
      agentic: 'capable',
    },
  },
  {
    id: 'deepseek-v2-lite',
    provider: 'deepseek',
    name: 'deepseek-chat-lite',
    displayName: 'DeepSeek V2.5 Lite',
    tier: 'small',
    inputPricePer1M: 0.14,
    outputPricePer1M: 0.28,
    cacheReadPricePer1M: 0.014,
    contextWindow: 128000,
    qualityTiers: {
      chat: 'basic',
      classification: 'basic',
      summarisation: 'basic',
      code: 'basic',
      rag: 'basic',
      agentic: 'basic',
    },
  },
];

// ─── Groq (hosted open-weight) ───────────────────────────────────────────────
// Source: https://groq.com/pricing/ — checked 2026-12-16
// Llama 3.3 70B: $0.59/$0.79, Llama 3.1 8B: $0.05/$0.08, Llama 3.2 1B: $0.04/$0.04
const GROQ_MODELS: ModelSpec[] = [
  {
    id: 'llama-3-3-70b-groq',
    provider: 'groq',
    name: 'llama-3.3-70b-versatile',
    displayName: 'Llama 3.3 70B (Groq)',
    tier: 'flagship',
    inputPricePer1M: 0.59,
    outputPricePer1M: 0.79,
    contextWindow: 131072,
    qualityTiers: {
      chat: 'capable',
      classification: 'capable',
      summarisation: 'capable',
      code: 'capable',
      rag: 'capable',
      agentic: 'capable',
    },
  },
  {
    id: 'llama-3-1-8b-groq',
    provider: 'groq',
    name: 'llama-3.1-8b-instant',
    displayName: 'Llama 3.1 8B (Groq)',
    tier: 'mid',
    inputPricePer1M: 0.05,
    outputPricePer1M: 0.08,
    contextWindow: 131072,
    qualityTiers: {
      chat: 'basic',
      classification: 'capable',
      summarisation: 'basic',
      code: 'basic',
      rag: 'basic',
      agentic: 'basic',
    },
  },
  {
    id: 'llama-3-2-1b-groq',
    provider: 'groq',
    name: 'llama-3.2-1b-preview',
    displayName: 'Llama 3.2 1B (Groq)',
    tier: 'small',
    inputPricePer1M: 0.04,
    outputPricePer1M: 0.04,
    contextWindow: 131072,
    qualityTiers: {
      chat: 'basic',
      classification: 'basic',
      summarisation: 'basic',
      code: 'basic',
      rag: 'basic',
      agentic: 'basic',
    },
  },
];

export const ALL_MODELS: ModelSpec[] = [
  ...OPENAI_MODELS,
  ...ANTHROPIC_MODELS,
  ...GOOGLE_MODELS,
  ...MISTRAL_MODELS,
  ...DEEPSEEK_MODELS,
  ...GROQ_MODELS,
];

export const MODELS_BY_PROVIDER: Record<Provider, ModelSpec[]> = {
  openai: OPENAI_MODELS,
  anthropic: ANTHROPIC_MODELS,
  google: GOOGLE_MODELS,
  mistral: MISTRAL_MODELS,
  deepseek: DEEPSEEK_MODELS,
  groq: GROQ_MODELS,
};

export function getModel(id: string): ModelSpec | undefined {
  return ALL_MODELS.find((m) => m.id === id);
}

export function getModelByName(provider: Provider, name: string): ModelSpec | undefined {
  return MODELS_BY_PROVIDER[provider]?.find(
    (m) => m.name === name || m.id === name
  );
}

/** Meterline committed capacity discount — flat 20% off list price */
export const METERLINE_DISCOUNT = 0.20;

/**
 * Routing assumption: for 'cheapest' and 'good-enough' quality requirements,
 * we assume 60% of requests are "easy" (short, simple) and can go to a small model.
 * The remaining 40% stay on the current/recommended model.
 * Source: industry rule-of-thumb; see ARCHITECTURE.md for reasoning.
 */
export const ROUTING_EASY_SHARE = 0.60;

export const PROVIDER_DISPLAY_NAMES: Record<Provider, string> = {
  openai: 'OpenAI',
  anthropic: 'Anthropic',
  google: 'Google (Gemini)',
  mistral: 'Mistral',
  deepseek: 'DeepSeek',
  groq: 'Groq (Llama)',
};

/** Quality tier ordering for eligibility checks */
export const QUALITY_TIER_RANK: Record<string, number> = {
  frontier: 3,
  capable: 2,
  basic: 1,
};

/**
 * For a given task type and quality requirement, what is the minimum
 * quality tier acceptable?
 */
export function minimumQualityTier(req: string): keyof typeof QUALITY_TIER_RANK {
  switch (req) {
    case 'frontier':  return 'frontier';
    case 'good-enough': return 'capable';
    case 'cheapest':  return 'basic';
    default:          return 'capable';
  }
}
