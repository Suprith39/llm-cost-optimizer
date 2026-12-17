# Prompts

This file documents every LLM prompt used in the app, the output schema it expects, the reasoning behind the design, and what earlier versions looked like that did not work well.

---

## Intake Prompt

**Location:** `src/app/api/intake/route.ts`  
**Model used:** `gpt-4o-mini`  
**When called:** When the user submits plain-English workload description  
**Purpose:** Convert free-text into structured `WorkloadLine[]` data for review

---

### System Prompt

```
You are an expert at analysing LLM API workloads. Extract structured data from the user's description.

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
- If requests/month not stated, infer from context (e.g. "40k chats" → 40000)
```

### User Prompt

```
Parse this LLM workload description into structured JSON:

{user_description}
```

---

### Output Schema (Zod)

The full Zod schema is in `src/lib/intake-schema.ts`. Key constraints:

- `lines`: 1–10 items (array bounds enforced)
- `provider`: enum of 6 known providers
- `taskType`: enum of 6 known task types
- `qualityRequirement`: enum of 3 values
- `repeatedPrefixShare`: 0–1 (float)
- `batchEligibleShare`: 0–1 (float)
- `requestsPerMonth`: positive integer, max 1 billion
- `avgInputTokens`: positive integer, max 1 million
- `avgOutputTokens`: positive integer, max 100k
- `confidence`: `"high" | "medium" | "low"`
- `notes`: string, max 500 chars

If the LLM response does not conform to this schema, the app throws a `ZodError` and returns `{ fallback: true }` to the client, which then shows a clear message and leaves the manual form intact.

---

### Why This Prompt Was Written This Way

**1. JSON output mode instead of free text**

Early versions asked the LLM to "return JSON" in the prompt text, which sometimes caused the model to wrap its output in markdown fences (` ```json ... ``` `), which broke `JSON.parse()`. Switching to `response_format: { type: "json_object" }` on the API call solved this completely.

**2. Explicit model ID mapping**

The first version did not give the LLM a list of valid model IDs. It sometimes returned `"gpt-4-turbo-preview"` or `"claude-2"` — model names that do not exist in our catalog. Adding the explicit mapping table (OpenAI: gpt-4o, gpt-4o-mini, etc.) eliminated this class of error entirely.

**3. Token estimation guidelines**

Without the guidelines section, the LLM would leave `avgInputTokens` as 0 or refuse to guess it, since the user description rarely states token counts explicitly. Adding example estimates ("average chat message ≈ 500 input + 300 output tokens") gave the model enough to make a defensible inferred value. This is surfaced to the user as an `inferredField`, so they can override it.

**4. `inferredFields` array**

Adding this field lets the UI highlight which values were guessed rather than stated, so users know what to review. Early versions without this caused confusion when the LLM guessed a 70% system prompt share and users wondered where that number came from.

**5. Temperature 0.1**

Using `temperature: 0` occasionally caused the model to return the same output for very similar inputs without exploring alternatives. `0.1` gives slight variation while keeping output deterministic enough for structured extraction.

---

### What Broke in Early Versions

| Input | Early version failure | Fix |
|---|---|---|
| `"We use GPT-4 for chat"` | Returned `model: "gpt-4"` (not in catalog) | Added model ID mapping table |
| `"200k requests per month"` | Returned `requestsPerMonth: 200000.0` (not integer) | Added `parseInt` coercion in Zod schema |
| `"Our support bot uses Claude"` | Returned `{}` (no lines array) | Added `min(1)` constraint on lines array; fallback triggered |
| Long description with 5 workloads | Returned only the first 2 | Added `max(10)` and explicit instruction to list all workloads |
| Any description | Returned JSON wrapped in `\`\`\`json ... \`\`\`` | Switched to `response_format: json_object` API parameter |

---

## No Other LLM Calls

The cost calculation, model recommendations, savings math, and results display are all deterministic code in `src/lib/cost-engine.ts`. No LLM is involved in any of these computations. This is intentional: LLM-generated cost estimates are unreliable, hallucinate prices, and cannot be audited. The engine's math can be read line-by-line and verified against the sources in `PRICING_SOURCES.md`.
