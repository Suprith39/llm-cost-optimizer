/**
 * Tests for the LLM output validation schema.
 *
 * Run with: npm test
 * Coverage: valid payloads pass, invalid payloads throw, edge cases
 */

import { describe, it, expect } from 'vitest';
import { validateIntakeResponse } from '../src/lib/intake-schema';

const VALID_PAYLOAD = {
  lines: [
    {
      name: 'Support chatbot',
      provider: 'openai',
      model: 'gpt-4o',
      requestsPerMonth: 100000,
      avgInputTokens: 500,
      avgOutputTokens: 300,
      taskType: 'chat',
      qualityRequirement: 'good-enough',
      repeatedPrefixShare: 0.4,
      batchEligibleShare: 0.0,
      inferredFields: ['repeatedPrefixShare', 'batchEligibleShare'],
    },
  ],
  confidence: 'high',
  notes: 'Assumed GPT-4-class means gpt-4o.',
};

// ── Test 1: Valid payload passes ──────────────────────────────────────────────

describe('validateIntakeResponse — valid payloads', () => {
  it('accepts a well-formed payload', () => {
    const result = validateIntakeResponse(VALID_PAYLOAD);
    expect(result.lines).toHaveLength(1);
    expect(result.lines[0].provider).toBe('openai');
    expect(result.confidence).toBe('high');
  });

  it('accepts medium confidence with two lines', () => {
    const payload = {
      ...VALID_PAYLOAD,
      confidence: 'medium',
      lines: [
        VALID_PAYLOAD.lines[0],
        {
          name: 'Nightly summarisation',
          provider: 'anthropic',
          model: 'claude-3-haiku',
          requestsPerMonth: 200000,
          avgInputTokens: 2000,
          avgOutputTokens: 400,
          taskType: 'summarisation',
          qualityRequirement: 'cheapest',
          repeatedPrefixShare: 0.1,
          batchEligibleShare: 1.0,
          inferredFields: ['avgInputTokens', 'batchEligibleShare'],
        },
      ],
    };
    const result = validateIntakeResponse(payload);
    expect(result.lines).toHaveLength(2);
  });

  it('accepts all provider values', () => {
    const providers = ['openai', 'anthropic', 'google', 'mistral', 'deepseek', 'groq'];
    providers.forEach((provider) => {
      const payload = {
        ...VALID_PAYLOAD,
        lines: [{ ...VALID_PAYLOAD.lines[0], provider }],
      };
      expect(() => validateIntakeResponse(payload)).not.toThrow();
    });
  });
});

// ── Test 2: Invalid payloads are rejected ─────────────────────────────────────

describe('validateIntakeResponse — invalid payloads', () => {
  it('rejects when lines array is empty', () => {
    const payload = { ...VALID_PAYLOAD, lines: [] };
    expect(() => validateIntakeResponse(payload)).toThrow();
  });

  it('rejects an invalid provider', () => {
    const payload = {
      ...VALID_PAYLOAD,
      lines: [{ ...VALID_PAYLOAD.lines[0], provider: 'fakeprovider' }],
    };
    expect(() => validateIntakeResponse(payload)).toThrow();
  });

  it('rejects an invalid task type', () => {
    const payload = {
      ...VALID_PAYLOAD,
      lines: [{ ...VALID_PAYLOAD.lines[0], taskType: 'translation' }],
    };
    expect(() => validateIntakeResponse(payload)).toThrow();
  });

  it('rejects negative requestsPerMonth', () => {
    const payload = {
      ...VALID_PAYLOAD,
      lines: [{ ...VALID_PAYLOAD.lines[0], requestsPerMonth: -100 }],
    };
    expect(() => validateIntakeResponse(payload)).toThrow();
  });

  it('rejects repeatedPrefixShare > 1', () => {
    const payload = {
      ...VALID_PAYLOAD,
      lines: [{ ...VALID_PAYLOAD.lines[0], repeatedPrefixShare: 1.5 }],
    };
    expect(() => validateIntakeResponse(payload)).toThrow();
  });

  it('rejects missing confidence field', () => {
    const payload: Record<string, unknown> = { ...VALID_PAYLOAD };
    delete payload.confidence;
    expect(() => validateIntakeResponse(payload)).toThrow();
  });

  it('rejects non-object input', () => {
    expect(() => validateIntakeResponse('not an object')).toThrow();
    expect(() => validateIntakeResponse(null)).toThrow();
    expect(() => validateIntakeResponse(42)).toThrow();
  });

  it('rejects more than 10 lines', () => {
    const manyLines = Array(11).fill(VALID_PAYLOAD.lines[0]).map((l, i) => ({
      ...l,
      name: `Line ${i}`,
    }));
    const payload = { ...VALID_PAYLOAD, lines: manyLines };
    expect(() => validateIntakeResponse(payload)).toThrow();
  });

  it('rejects an invalid quality requirement', () => {
    const payload = {
      ...VALID_PAYLOAD,
      lines: [{ ...VALID_PAYLOAD.lines[0], qualityRequirement: 'ultramax' }],
    };
    expect(() => validateIntakeResponse(payload)).toThrow();
  });
});
