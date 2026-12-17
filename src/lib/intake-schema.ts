/**
 * Zod schema for validating the LLM's structured intake response.
 * The LLM must return JSON conforming to this schema.
 * If validation fails, the app falls back to the manual form.
 */

import { z } from 'zod';

const TaskTypeEnum = z.enum([
  'chat',
  'classification',
  'summarisation',
  'code',
  'rag',
  'agentic',
]);

const ProviderEnum = z.enum([
  'openai',
  'anthropic',
  'google',
  'mistral',
  'deepseek',
  'groq',
]);

const QualityRequirementEnum = z.enum(['frontier', 'good-enough', 'cheapest']);

const ParsedWorkloadLineSchema = z.object({
  name: z.string().min(1).max(100),
  provider: ProviderEnum,
  model: z.string().min(1).max(100),
  requestsPerMonth: z.number().int().positive().max(1_000_000_000),
  avgInputTokens: z.number().int().positive().max(1_000_000),
  avgOutputTokens: z.number().int().positive().max(100_000),
  taskType: TaskTypeEnum,
  qualityRequirement: QualityRequirementEnum,
  repeatedPrefixShare: z.number().min(0).max(1),
  batchEligibleShare: z.number().min(0).max(1),
  inferredFields: z.array(z.string()),
});

export const ParsedWorkloadSchema = z.object({
  lines: z
    .array(ParsedWorkloadLineSchema)
    .min(1, 'At least one workload line is required')
    .max(10, 'Maximum 10 workload lines'),
  confidence: z.enum(['high', 'medium', 'low']),
  notes: z.string().max(500),
});

export type ParsedWorkloadSchema = z.infer<typeof ParsedWorkloadSchema>;

/** Returns parsed data or throws a ZodError */
export function validateIntakeResponse(raw: unknown): ParsedWorkloadSchema {
  return ParsedWorkloadSchema.parse(raw);
}
