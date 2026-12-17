# Pricing Sources

Every price used in the cost engine traces to an official provider pricing page.
Prices are in USD per 1,000,000 tokens unless otherwise noted.

**Last verified: 2026-12-16**

---

## OpenAI

Source: https://openai.com/api/pricing/

| Model | Input | Cached Input | Output | Batch Input | Batch Output |
|---|---|---|---|---|---|
| GPT-4o | $2.50 | $1.25 | $10.00 | $1.25 | $5.00 |
| GPT-4o mini | $0.15 | $0.075 | $0.60 | $0.075 | $0.30 |
| GPT-3.5 Turbo | $0.50 | — | $1.50 | $0.25 | $0.75 |

- Prompt caching: cached input tokens are charged at 50% of input price (GPT-4o, GPT-4o mini).
- Batch API: requests submitted via `/v1/batches` with up to 24-hour turnaround receive 50% discount on input and output.
- Source URL: https://openai.com/api/pricing/ — checked 2026-12-16

---

## Anthropic

Source: https://www.anthropic.com/pricing (API section)

| Model | Input | Cache Write | Cache Read | Output | Batch Input | Batch Output |
|---|---|---|---|---|---|---|
| Claude 3.5 Sonnet | $3.00 | $3.75 | $0.30 | $15.00 | $1.50 | $7.50 |
| Claude 3.5 Haiku | $0.80 | $1.00 | $0.08 | $4.00 | $0.40 | $2.00 |
| Claude 3 Haiku | $0.25 | $0.30 | $0.03 | $1.25 | $0.125 | $0.625 |

- Prompt caching write: 1.25× input price. Cache read: 0.10× input price.
- Message Batches API: 50% discount on both input and output for async (up to 24h) processing.
- Source URL: https://www.anthropic.com/pricing — checked 2026-12-16

---

## Google (Gemini)

Source: https://ai.google.dev/gemini-api/docs/pricing

| Model | Input (≤128k) | Cache Read | Output | Batch Input | Batch Output |
|---|---|---|---|---|---|
| Gemini 1.5 Pro | $3.50 | $0.875 | $10.50 | $1.75 | $5.25 |
| Gemini 1.5 Flash | $0.075 | $0.01875 | $0.30 | $0.0375 | $0.15 |
| Gemini 1.5 Flash-8B | $0.0375 | $0.01 | $0.15 | $0.01875 | $0.075 |

- Context caching: Gemini 1.5 Pro cached input at $0.875/1M (vs $3.50 full price).
- Batch: 50% discount approximation; Google uses async batch processing for Gemini.
- Note: Gemini 1.5 Pro has two price tiers (≤128k and >128k context). The engine uses the lower tier as default; large-context workloads will be more expensive.
- Source URL: https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16

---

## Mistral

Source: https://docs.mistral.ai/inference/pricing

| Model | Input | Cached Input | Output |
|---|---|---|---|
| Mistral Large 4 | $0.70 | $0.07 | $2.10 |
| Mistral Small 4 | $0.15 | — | $0.60 |
| Ministral 3B | $0.10 | — | $0.10 |

- Mistral Large 4 supports context caching; cached input at $0.07/1M (90% discount).
- Batch pricing: 50% discount available via Mistral batch endpoint for Large and Small models.
- Source URL: https://docs.mistral.ai/inference/pricing — checked 2026-12-16

---

## DeepSeek

Source: https://api-docs.deepseek.com/quick_start/pricing

| Model | Input (off-peak) | Cache Read | Output (off-peak) |
|---|---|---|---|
| DeepSeek R1 (deepseek-reasoner) | $0.55 | $0.14 | $2.19 |
| DeepSeek V3 (deepseek-chat) | $0.27 | $0.07 | $1.10 |
| DeepSeek V2.5 Lite | $0.14 | $0.014 | $0.28 |

- DeepSeek uses off-peak / peak pricing. The engine uses off-peak (lower) prices as the default for conservative estimates.
- Peak prices are approximately 2× off-peak.
- Cache read is significantly cheaper (10× off-peak input price).
- Source URL: https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
- Secondary source: https://models.litellm.ai/models/deepseek-v3 — checked 2026-12-16

---

## Groq (hosted open-weight / Llama)

Source: https://groq.com/pricing/

| Model | Input | Output |
|---|---|---|
| Llama 3.3 70B Versatile | $0.59 | $0.79 |
| Llama 3.1 8B Instant | $0.05 | $0.08 |
| Llama 3.2 1B Preview | $0.04 | $0.04 |

- Groq does not currently offer prompt caching or a batch API discount.
- Groq's LPU infrastructure provides high throughput (394 tok/s on Llama 3.3 70B) but no caching/batch levers.
- Source URL: https://groq.com/pricing/ — checked 2026-12-16
- Secondary source: https://www.cloudzero.com/blog/groq-pricing/ — checked 2026-12-16

---

## Meterline Committed Capacity

Meterline is a **fictional company** created for this assignment. The committed capacity discount of **20% off list price** is the assumption stated in the assignment brief. No real pricing page exists.

The engine applies this as a flat 20% discount on the final optimised cost, only for workloads with an optimised monthly spend above $100 (below that threshold, committed capacity contracts are unlikely to be offered).

---

## Notes on Pricing Accuracy

- All prices are point-in-time snapshots. LLM API prices change frequently; treat these figures as estimates.
- The engine will not automatically update when prices change. Users should re-run reports after major price announcements.
- The "prices last verified" date at the top of this file should be updated with each deployment.
- For batch pricing, the 50% discount is a close approximation; the exact batch discount varies by provider and model.
