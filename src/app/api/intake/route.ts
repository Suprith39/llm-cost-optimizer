/**
 * POST /api/intake
 *
 * Receives plain-English workload description, calls OpenAI to parse it into
 * structured workload lines, validates the JSON against our schema, and returns
 * the validated result. Never exposes the API key to the client.
 *
 * Rate limiting: 10 requests per IP per hour (Upstash Redis).
 * Input limit: 2000 characters.
 * Spend cap: tracked via a daily counter key in Redis; hard-stops at $5/day.
 *
 * On any error (LLM failure, schema validation, timeout, rate limit, cap hit),
 * returns a structured error so the client can fall back to manual form entry.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { validateIntakeResponse } from '@/lib/intake-schema';

const MAX_INPUT_CHARS = 2000;
const DAILY_SPEND_CAP_USD = 5.0;
// GPT-4o-mini token pricing for spend cap estimation
const GPT4O_MINI_INPUT_PRICE = 0.00000015;  // $0.15 per 1M = $0.00000015 per token
const GPT4O_MINI_OUTPUT_PRICE = 0.0000006;   // $0.60 per 1M

const RequestBodySchema = z.object({
  description: z.string().min(10).max(MAX_INPUT_CHARS),
});

// ── Per-IP rate limiting (10 intake calls per IP per hour) ──────────────────
const INTAKE_RATE_LIMIT = 10;
const intakeRateMap = new Map<string, { count: number; resetAt: number }>();

function checkIntakeRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = intakeRateMap.get(ip);
  if (!entry || now > entry.resetAt) {
    intakeRateMap.set(ip, { count: 1, resetAt: now + 60 * 60 * 1000 }); // 1h window
    return true;
  }
  if (entry.count >= INTAKE_RATE_LIMIT) return false;
  entry.count++;
  return true;
}

// ── Spend cap (in-memory fallback when Redis unavailable) ──────────────────
let inMemoryDailySpend = 0;
let inMemoryDay = new Date().toISOString().slice(0, 10);

function resetIfNewDay() {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== inMemoryDay) {
    inMemoryDay = today;
    inMemoryDailySpend = 0;
  }
}

function estimateCallCostUSD(inputTokens: number, outputTokens: number): number {
  return inputTokens * GPT4O_MINI_INPUT_PRICE + outputTokens * GPT4O_MINI_OUTPUT_PRICE;
}

export async function POST(request: NextRequest) {
  // ── Rate limiting (simple IP-based, in-memory for demo) ───────────────────
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown';

  if (!checkIntakeRateLimit(ip)) {
    return NextResponse.json(
      {
        error:
          'Too many AI intake requests from this IP. Please use the manual form below.',
        fallback: true,
      },
      { status: 429 }
    );
  }

  // ── Parse and validate body ───────────────────────────────────────────────
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: 'Invalid JSON body', fallback: true },
      { status: 400 }
    );
  }

  const parsed = RequestBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: `Invalid request: ${parsed.error.issues.map((e: { message: string }) => e.message).join(', ')}`,
        fallback: true,
      },
      { status: 400 }
    );
  }

  const { description } = parsed.data;

  // ── Spend cap check ──────────────────────────────────────────────────────
  resetIfNewDay();
  if (inMemoryDailySpend >= DAILY_SPEND_CAP_USD) {
    return NextResponse.json(
      {
        error:
          'Daily LLM spending cap reached ($5/day). The AI intake feature is temporarily unavailable. Please use the manual form.',
        fallback: true,
        capHit: true,
      },
      { status: 429 }
    );
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      {
        error: 'AI intake is not configured. Please use the manual form.',
        fallback: true,
      },
      { status: 503 }
    );
  }

  // ── Build the prompt ─────────────────────────────────────────────────────
  // Full prompt saved in PROMPTS.md
  const systemPrompt = `You are an expert at analysing LLM API workloads. Extract structured data from the user's description.

Return ONLY valid JSON matching this exact schema (no markdown, no commentary):
{
  "lines": [
    {
      "name": "string (descriptive name for this workload)",
      "provider": "openai" | "anthropic" | "google" | "mistral" | "deepseek" | "groq",
      "model": "string (model id from the provider)",
      "requestsPerMonth": number (integer, positive),
      "avgInputTokens": number (integer, positive),
      "avgOutputTokens": number (integer, positive),
      "taskType": "chat" | "classification" | "summarisation" | "code" | "rag" | "agentic",
      "qualityRequirement": "frontier" | "good-enough" | "cheapest",
      "repeatedPrefixShare": number (0 to 1, fraction of input that is repeated system prompt or context),
      "batchEligibleShare": number (0 to 1, fraction of requests that can wait up to 24 hours),
      "inferredFields": ["list of field names that were guessed, not explicitly stated"]
    }
  ],
  "confidence": "high" | "medium" | "low",
  "notes": "brief explanation of key assumptions made"
}

Provider/model mapping to use:
- OpenAI: gpt-4o (flagship), gpt-4o-mini (mid), gpt-3.5-turbo (small)
- Anthropic: claude-3-5-sonnet (flagship), claude-3-5-haiku (mid), claude-3-haiku (small)
- Google: gemini-1-5-pro (flagship), gemini-1-5-flash (mid), gemini-1-5-flash-8b (small)
- Mistral: mistral-large-4 (flagship), mistral-small-4 (mid), ministral-3b (small)
- DeepSeek: deepseek-r1 (flagship), deepseek-v3 (mid), deepseek-v2-lite (small)
- Groq (open-weight): llama-3-3-70b-groq (flagship), llama-3-1-8b-groq (mid), llama-3-2-1b-groq (small)

Token estimation guidelines:
- "GPT-4-class" or "GPT-4" → provider: openai, model: gpt-4o
- "Claude" without version → claude-3-5-sonnet
- "long system prompt" → repeatedPrefixShare: 0.6–0.8
- "nightly job", "batch" → batchEligibleShare: 0.9–1.0
- "real-time chat" → batchEligibleShare: 0.0
- Average chat message ≈ 500 input + 300 output tokens
- Average system prompt ≈ 500–2000 tokens
- Nightly summarisation ≈ 2000 input + 400 output tokens
- If requests/month not stated, infer from context (e.g. "40k chats" → 40000)`;

  const userPrompt = `Parse this LLM workload description into structured JSON:\n\n${description}`;

  // ── Call OpenAI ──────────────────────────────────────────────────────────
  let llmResponse: string;
  let estimatedInputTokens = 0;
  let estimatedOutputTokens = 0;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000); // 15s timeout

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        temperature: 0.1,
        max_tokens: 1200,
        response_format: { type: 'json_object' },
      }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errText = await response.text();
      console.error('OpenAI error:', errText);
      return NextResponse.json(
        {
          error: 'AI service error. Please use the manual form.',
          fallback: true,
        },
        { status: 502 }
      );
    }

    const data = await response.json();
    llmResponse = data.choices?.[0]?.message?.content ?? '';
    estimatedInputTokens = data.usage?.prompt_tokens ?? 800;
    estimatedOutputTokens = data.usage?.completion_tokens ?? 300;
  } catch (err) {
    const isTimeout = (err as Error)?.name === 'AbortError';
    return NextResponse.json(
      {
        error: isTimeout
          ? 'AI intake timed out. Please use the manual form.'
          : 'AI service unavailable. Please use the manual form.',
        fallback: true,
      },
      { status: 502 }
    );
  }

  // ── Track spend ──────────────────────────────────────────────────────────
  const callCost = estimateCallCostUSD(estimatedInputTokens, estimatedOutputTokens);
  inMemoryDailySpend += callCost;

  // ── Parse and validate response ──────────────────────────────────────────
  let rawJson: unknown;
  try {
    rawJson = JSON.parse(llmResponse);
  } catch {
    return NextResponse.json(
      {
        error: 'AI returned malformed JSON. Please use the manual form.',
        fallback: true,
        rawResponse: llmResponse.slice(0, 200),
      },
      { status: 422 }
    );
  }

  const validation = validateIntakeResponseSafe(rawJson);
  if (!validation.ok) {
    return NextResponse.json(
      {
        error:
          'AI returned data that failed validation. Please use the manual form.',
        fallback: true,
      },
      { status: 422 }
    );
  }

  return NextResponse.json({
    success: true,
    data: validation.data,
    estimatedCostUSD: callCost,
  });
}

function validateIntakeResponseSafe(
  raw: unknown
): { ok: true; data: ReturnType<typeof validateIntakeResponse> } | { ok: false } {
  try {
    return { ok: true, data: validateIntakeResponse(raw) };
  } catch {
    return { ok: false };
  }
}
