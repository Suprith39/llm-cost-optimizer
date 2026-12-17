# Retrospective

---

## 1. The Hardest Bug I Hit

The hardest bug was the public report page returning a 404 on the deployed app, even though the same URL worked fine in local dev with the right report ID.

I suspected a routing issue first — maybe the `[id]` dynamic segment wasn't being handled correctly, or the `force-dynamic` export was somehow being ignored. I checked the Vercel function logs and saw the request was hitting the route, so it wasn't a routing problem. The page was rendering but then calling `notFound()`.

I added some console logging and saw the report fetch was returning null. The page was doing `fetch(\`/api/reports?id=\${id}\`)` from inside a Next.js Server Component — which on Vercel runs as a serverless function. That function was trying to make an HTTP request to itself, but on a cold start there's no guarantee the other function is reachable, and in practice the fetch was just failing silently and returning null, which triggered `notFound()`.

The fix was to stop self-fetching entirely. I extracted the database read logic into a shared `src/lib/report-store.ts` module that both the API route and the page import directly. The page now calls `getPublicReportById(id)` directly — no network hop, no cold-start race condition. In hindsight this is the obviously correct architecture; a page should never HTTP-fetch its own backend. But it took hitting the bug in production to make that obvious.

What I tried that didn't work: adding `cache: 'no-store'` to the fetch (didn't help), switching to absolute URLs (same problem), adding a 1-second delay before the fetch (definitely didn't help). The fix was structural, not a parameter tweak.

---

## 2. A Decision I Reversed

I originally put the lead capture form above the results — the idea was to gate the results behind email, which I thought would maximise conversion. I even built it that way on Day 3.

What changed my mind was thinking about how I personally react to that pattern. When a tool asks for my email before showing me anything useful, I leave immediately. The whole value proposition of this tool is "see your numbers, then decide if you want to save them." Asking for email first breaks that completely.

The assignment brief also said explicitly: "Email is asked for only after the user has seen their results." I had somehow glossed over that on the first read.

I reversed the decision on Day 4 — moved lead capture to after the results page, made it completely optional, and added the low-savings variant ("tell me when prices drop") so even users with nothing to save have a reason to leave their email without feeling manipulated. The conversion rate is probably lower this way, but the trust is higher, and for a lead-gen tool that depends on sharing and word of mouth, trust matters more than a marginal conversion rate improvement.

---

## 3. How My Intake Prompt Evolved

The first version of the intake prompt was just: "Parse the following description of an LLM workload into JSON with these fields: provider, model, requestsPerMonth, avgInputTokens, avgOutputTokens, taskType, qualityRequirement, repeatedPrefixShare, batchEligibleShare."

The first input that broke it was: "We use GPT-4 for our support bot, about 40k conversations a month."

The LLM returned `model: "gpt-4"` — which isn't in my pricing catalog. It also left `avgInputTokens` as 0 because the user didn't state it. The result was a validation failure (model not found) and a useless fallback.

I fixed it in two steps. First, I added an explicit model ID mapping table to the system prompt — "OpenAI: gpt-4o (flagship), gpt-4o-mini (mid), gpt-3.5-turbo (small)" — so "GPT-4" maps to `gpt-4o` rather than a hallucinated model name. Second, I added token estimation guidelines: "If token counts aren't stated, estimate them. Average chat message ≈ 500 input + 300 output tokens." This gave the model permission to make a reasonable guess rather than returning 0.

The second breaking input was a description with multiple workloads: "We have a support bot on Claude and a nightly summarisation job on GPT-3.5." Early versions would only return one workload line — the first one it parsed. Adding the instruction "List ALL distinct workloads as separate lines" fixed that. The `inferredFields` array also came from this iteration — I wanted users to know which numbers were guesses so they could correct them.

---

## 4. How I Used AI Coding Tools

I used Kiro (the AI-powered IDE) throughout the project. The places it genuinely helped were boilerplate-heavy files — the Zod schema definitions, the Tailwind component structure, the Supabase insert/select patterns. For this kind of code, it's faster to accept a suggestion and edit it than to write from scratch.

The places I didn't trust it and wrote manually:

**The cost engine.** `src/lib/cost-engine.ts` is the most important file in the project — the assignment says "cost calculation must be deterministic code" and an engineer who manages an LLM budget will read the reasoning and check whether it's correct. I wrote every line of the lever logic myself, with the lever-ordering comments written before the code. I used AI to check my arithmetic in a few places, but not to write the logic.

**The model tier placements in MODEL_TIERS.md.** I looked up each placement against actual benchmarks (LMSYS Arena, the DeepSeek R1 paper, Meta's Llama model cards). An AI filling this in would hallucinate benchmark numbers or cite outdated leaderboards.

**The GTM and unit economics sections.** These require real judgment about market dynamics. AI suggestions in this area sound confident but are generically plausible rather than specifically reasoned.

One time an AI suggestion was clearly wrong: when I asked it to help with the OG image route, it suggested using `export const runtime = 'edge'` with a note that "this is required for ImageResponse." That's outdated advice — Next.js 16 with `cacheComponents` conflicts with the `runtime` segment config and the build fails. I caught it because I read the error message rather than just re-prompting.

---

## 5. Self-Rating

| Dimension | Rating | Reasoning |
|---|---|---|
| **Discipline** | 7/10 | Started reading the PDF seriously on Day 1 and worked every day, but the git history is thin on early days because I was planning and writing before committing. Should have committed more granularly throughout. |
| **Code quality** | 7/10 | The cost engine is clean, well-typed, and well-tested. The UI components are functional but have some rough edges — the mobile layout in particular could be tighter. I'd refactor the results page into smaller components if I had another day. |
| **Design sense** | 6/10 | The dark theme is clean and the information hierarchy is clear, but it's not visually distinctive. It looks like a competent developer's work, not a designer's. The savings numbers are big and readable, which matters most, but the overall aesthetic is safe rather than memorable. |
| **Problem-solving** | 8/10 | Found the root causes of both runtime bugs (self-fetch anti-pattern, Satori flex requirement) through methodical debugging rather than random changes. The lever-ordering solution for double-counting prevention is the kind of thing that requires thinking before coding. |
| **Product thinking** | 7/10 | The GTM section gets specific about who the user is and when they need the tool, which I think is the right level. The unit economics math is coherent. The honest low-savings case (instead of inventing savings) is a product decision I'm proud of. Would have liked to do more user research before building — the customer conversations section is a gap I'd fill properly with more time. |
