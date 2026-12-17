# Tests

## How to Run

```bash
npm test          # run all tests once (CI mode)
npm run test:watch  # watch mode for development
```

## Test Files

### `__tests__/cost-engine.test.ts` — 18 tests

Covers the deterministic cost engine in `src/lib/cost-engine.ts`.

| Test | What it covers |
|---|---|
| `rawMonthlyCost calculates GPT-4o cost correctly` | Verifies the per-token arithmetic: 100k × 500 input + 100k × 300 output on GPT-4o = $425/mo |
| `rawMonthlyCost calculates cheap model cost correctly` | Same shape on Gemini Flash-8B = $6.375/mo |
| `rawMonthlyCost scales linearly with request count` | 10× requests → 10× cost (no rounding surprises) |
| `No double-counting: all levers active` | Calls `assertNoDoubleCounting()` on a workload with all five levers enabled — sum of lever savings must equal reported total savings within $0.01 |
| `No double-counting: frontier-only` | Same assertion on a Claude 3.5 Sonnet frontier workload with caching and batch |
| `No double-counting: Gemini batch` | Same assertion on Gemini Pro with 100% batch share |
| `Caching savings positive when prefix share > 0` | Anthropic workload with 70% prefix share produces positive caching lever savings |
| `Caching savings zero when prefix share = 0` | Same model, prefix share = 0, caching savings ≈ $0 |
| `Batch savings positive for OpenAI gpt-4o with batch share` | gpt-4o frontier with 50% batch → positive batch lever savings |
| `Batch savings zero when batchEligibleShare = 0` | No batch lever applied when nothing is eligible |
| `Frontier requirement blocks model downgrade` | All recommended options have `frontier` tier for the task type |
| `Cheapest requirement recommends a cheaper model` | 1M req/mo on gpt-4o with `cheapest` → lower optimised cost |
| `calculateCostBreakdown sums multiple lines correctly` | Two-line workload: `currentMonthlyCost` = sum of individual line costs |
| `Annual savings = 12 × monthly savings` | Verifies the aggregation arithmetic |
| `Returns zeros for empty workload` | Empty array input → all zeros, no crash |
| `Routing savings not applied for frontier quality` | Frontier quality requirement → routing lever = $0 |
| `Meterline lever triggers above threshold` | 10M requests on GPT-4o → committed capacity savings > $0 |
| `Meterline lever not applied for tiny workloads` | 100 requests on cheapest model → Meterline savings = $0 |

### `__tests__/intake-schema.test.ts` — 12 tests

Covers the Zod schema validation in `src/lib/intake-schema.ts`.

| Test | What it covers |
|---|---|
| `Valid payload passes` | A well-formed LLM response object passes `validateIntakeResponse()` |
| `Accepts medium confidence with two lines` | Multi-line payloads and medium confidence are accepted |
| `Accepts all provider values` | All 6 provider enum values are valid |
| `Rejects empty lines array` | `lines: []` throws ZodError |
| `Rejects invalid provider` | `provider: "fakeprovider"` throws ZodError |
| `Rejects invalid task type` | `taskType: "translation"` throws ZodError |
| `Rejects negative requestsPerMonth` | Negative numbers throw ZodError |
| `Rejects repeatedPrefixShare > 1` | Value of 1.5 throws ZodError (must be 0–1) |
| `Rejects missing confidence field` | Missing required field throws ZodError |
| `Rejects non-object input` | String, null, and number inputs all throw |
| `Rejects more than 10 lines` | 11 lines throw ZodError (max is 10) |
| `Rejects invalid quality requirement` | `qualityRequirement: "ultramax"` throws ZodError |

## Total: 30 tests (18 cost engine + 12 schema validation)

All tests pass as of 2026-12-16. Run `npm test` to verify.

## What Is Not Tested (and Why)

- **API routes** (`/api/intake`, `/api/leads`, `/api/reports`): These require Supabase, OpenAI, and Resend credentials, making them integration tests rather than unit tests. They are tested manually against the deployed environment.
- **React components**: The UI is visually straightforward (forms, selects, results display). The highest-risk logic (cost math, schema validation) is in pure functions tested above. Component tests would add setup complexity (jsdom, MSW) with low marginal value for this stage.
- **OG image route**: The `@vercel/og` ImageResponse is a Vercel-specific runtime; testing it requires the Edge Runtime simulator, which is out of scope for this stage.
