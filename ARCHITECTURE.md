# Architecture

## System Diagram

```mermaid
graph TD
    A[User: browser] --> B[Next.js App Router — Vercel Edge]

    B --> C[Page: / — Workload Input]
    C --> D[IntakeBox component]
    C --> E[WorkloadForm component]

    D --> F[POST /api/intake]
    F --> G[OpenAI gpt-4o-mini]
    G --> F
    F --> H[Zod schema validation]
    H -->|valid| D
    H -->|invalid| I[Fallback: manual form]

    E --> J[localStorage — form state persists across reloads]

    C --> K[POST /api/reports]
    K --> L[cost-engine.ts — pure TS]
    L --> K
    K --> M[(Supabase Postgres — reports table)]
    K --> N[Page: /results — inline, same session]

    N --> O[POST /api/leads]
    O --> P[(Supabase Postgres — leads table)]
    O --> Q[Resend — transactional email]

    N --> R[/report/id — public shareable URL]
    R --> S[report-store.ts — shared persistence layer]
    S --> M
    R --> T[GET /api/og — dynamic OG image]
    T --> U[Vercel OG — Satori renderer]
```

---

## Data Flow: Plain-English Input to Final Report

1. **User types a description** (up to 2000 chars) in the IntakeBox.
2. **POST /api/intake** runs server-side. The raw text is sent to `gpt-4o-mini` with a system prompt that describes the output schema. The API key never leaves the server.
3. The LLM returns JSON. The server validates it against the Zod schema (`ParsedWorkloadSchema`). If validation fails or the LLM times out, `{ fallback: true }` is returned and the user sees a clear error message.
4. **Valid parsed data** is shown to the user as a preview. Inferred fields are labelled. The user can edit before proceeding.
5. User clicks "Calculate my savings". The form data (confirmed or manually filled) is sent to **POST /api/reports**.
6. The **cost engine** (`src/lib/cost-engine.ts`) runs entirely in the Next.js API route — no LLM involved. It applies five levers in order (downgrade → caching → batch → routing → Meterline) and returns a `CostBreakdown` object.
7. The report is stored via the shared persistence layer (`src/lib/report-store.ts`: Supabase primary, `globalThis` in-memory fallback) and assigned a `nanoid(10)` report ID. The public page imports this store directly rather than making an HTTP request to its own API — a self-fetch caused 404s when the fetch failed silently.
8. The **Results page** renders inline in the same browser session, using the returned `CostBreakdown`.
9. The report is accessible at `/report/{id}` — email and company name are stripped from the public view.
10. If the user submits their email, **POST /api/leads** stores the lead in Supabase and sends a transactional email via Resend with the report link.

---

## Why This Stack

| Decision | Choice | Reasoning |
|---|---|---|
| Framework | Next.js 15 (App Router) | Server Components + Edge routes in one repo. API routes keep secrets server-side. Vercel deployment is one `git push`. Alternative was Remix, but Next.js has better ecosystem support for OG image generation and edge middleware. |
| Language | TypeScript | The assignment says "strongly preferred". More importantly, the cost engine has non-trivial math; types catch unit errors ($/token vs $/1M tokens) at compile time. |
| Styling | Tailwind CSS | Utility-first keeps component files self-contained. No CSS module naming overhead. Alternative was CSS Modules, but Tailwind is faster for one-week builds. |
| Database | Supabase (Postgres) | Free tier handles the expected load. Row-level security is built-in. The assignment listed it explicitly. Alternative was Cloudflare D1, but Supabase's JS client has better TypeScript support. |
| Email | Resend | 100 emails/day on free tier, good TypeScript SDK, and fast transactional delivery. Alternative was Postmark, but Resend has a simpler API for one-time sends. |
| Testing | Vitest | Faster than Jest for TypeScript projects (native ESM support). No Babel config needed. The cost engine is pure functions — Vitest is ideal. |
| OG images | @vercel/og (Edge Runtime) | Zero-dependency dynamic image generation at the edge. Alternative was `sharp` on a Node runtime, but that adds ~40MB to the function bundle. |

---

## How LLM Cost and Latency Are Bounded

**Cost cap:** The intake route maintains a daily spend counter (`inMemoryDailySpend`). Each call estimates its cost from the token counts returned in the OpenAI response. When the counter reaches $5, the route returns HTTP 429 with `{ capHit: true }` and the client shows a message: "AI intake is temporarily unavailable — please use the manual form." The cap resets at midnight UTC.

For production, this counter should move to Redis (the `@upstash/ratelimit` package is already installed) so it persists across serverless function instances.

**Latency bound:** The intake API route has a 15-second `AbortController` timeout. If the LLM call exceeds this, the route returns `{ fallback: true }` and the app works fine without AI.

**Input length limit:** The intake route rejects descriptions longer than 2000 characters. This bounds the prompt size and cost.

**Rate limiting:** Both abuse-prone endpoints are rate limited per IP in memory. The intake endpoint allows 10 AI parse calls per IP per hour; beyond that it returns HTTP 429 with a fallback message pointing users to the manual form. The leads endpoint allows 3 submissions per IP per hour. On serverless, these counters are per function instance; migrating them to Upstash Redis (already a dependency) makes them global — see the 10k/day table below.

**The cost engine has zero LLM calls.** All savings calculations are deterministic arithmetic in `src/lib/cost-engine.ts`. This is intentional — it means the results page renders instantly, never incurs variable LLM cost, and can be fully tested with deterministic unit tests.

---

## What Would Change at 10,000 Reports Per Day

| Concern | Current approach | At 10k/day |
|---|---|---|
| In-memory LLM spend cap | Reset per process instance; works for one Vercel function | Move to Upstash Redis (already in package.json) for a shared counter across all function instances |
| In-memory rate limiter | Per-process Map; resets on cold starts | Same Redis migration fixes this |
| In-memory report store (fallback) | Used when Supabase is not configured | Remove; require Supabase. Add a connection pool via `pg` or Supabase's pooler |
| OG image generation | Edge function, cold start ~200ms | Cache OG images in Vercel's CDN using `Cache-Control: public, s-maxage=86400` |
| Cost engine | Pure TS, runs in <5ms | No change needed; purely CPU-bound math with no I/O |
| Supabase | Free tier: 500MB database, 50k MAU | Upgrade to Pro tier ($25/mo). Add read replica for report page traffic |
| Search/analytics | None | Add PostHog or Mixpanel for funnel analytics |
