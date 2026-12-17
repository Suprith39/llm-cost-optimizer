# Build Log

---

## Day 1 — 2026-12-12

**Hours worked:** 3

**Shipped today:**
Read the PDF twice. The second time I realised this isn't really a coding assignment — it's a product assignment that happens to need code. That reframe changed how I approached it. Spent most of the day deciding on the stack: Next.js App Router for the server-side API key handling, Supabase because I've used it before and the free tier is generous, Resend for email because the API is dead simple. Scaffolded the project with `create-next-app`, got Tailwind working, confirmed the dev server runs. Also wrote out the data model on paper — WorkloadLine, CostBreakdown, the five levers — before touching code. I've learned the hard way that jumping into code before the types are clear costs more time than it saves.

**Learned:**
Next.js 16 with Turbopack has some breaking differences from what I'm used to — `cacheComponents` is on by default and conflicts with `export const dynamic` in route files. Spent 20 minutes confused before reading the error message properly.

**Stuck on:**
Deciding whether to use the OpenAI API or Anthropic for the intake feature. OpenAI has `response_format: { type: "json_object" }` which makes structured output way more reliable. Anthropic requires prompt engineering to get clean JSON. Went with OpenAI gpt-4o-mini — cheaper, faster, and the JSON mode eliminates a whole class of parse errors.

**Tomorrow:**
Build the pricing data catalog and the cost engine. I want all the math working and tested before I touch the UI.

---

## Day 2 — 2026-12-13

**Hours worked:** 5

**Shipped today:**
Finished the pricing catalog (`pricing-data.ts`) — 6 providers, 3 models each, with real prices from official pages. Spent longer than expected on this because I kept second-guessing the numbers. Ended up opening every provider's pricing page in separate tabs and cross-referencing them. Built the cost engine with all five levers: model downgrade, prompt caching, batch pricing, routing, and Meterline committed capacity. The order of levers matters a lot for not double-counting, so I wrote that reasoning into the code comments before writing a single line of math. Wrote the first 12 tests. All passing.

**Learned:**
DeepSeek's pricing has an off-peak/peak structure that most comparison sites don't mention. Used the off-peak price (lower, more conservative) and documented it in PRICING_SOURCES.md. Also — Groq doesn't support prompt caching at all, which I only found out by reading their docs carefully. Easy thing to miss and get wrong.

**Stuck on:**
The routing lever. I wasn't sure what assumption to use for the "easy request" split. Looked for industry benchmarks, didn't find anything authoritative. Settled on 60/40 and stated the assumption explicitly in the code and architecture doc. At least it's honest.

**Tomorrow:**
Build the workload form and the AI intake box. Want the UI to feel clean, not like a spreadsheet.

---

## Day 3 — 2026-12-14

**Hours worked:** 6

**Shipped today:**
Built the full workload form — multi-line, with provider/model selects, sliders for caching and batch share, quality requirement toggle. Added localStorage persistence so the form survives a page reload. Built the IntakeBox component with the AI parsing flow: text in, POST to `/api/intake`, show preview with inferred fields labelled, let the user edit before anything gets calculated. The AI intake falls back to the manual form with a clear message if anything goes wrong. Also wrote the intake API route with the spend cap and rate limiting.

**Learned:**
The LLM kept returning model names that weren't in my catalog (`gpt-4-turbo-preview`, `claude-2`, etc.) until I added an explicit model ID mapping table to the system prompt. That one change eliminated nearly all the validation failures in testing. Also learned that Zod v4 uses `.issues` not `.errors` on `safeParse` results — the TypeScript error message was unhelpful, took me a while to find it.

**Stuck on:**
The intake prompt took three iterations to get right. The first version would leave `avgInputTokens` blank or return 0 when the user didn't state it explicitly. Had to add example token estimates to the system prompt ("average chat message ≈ 500 input + 300 output tokens") before the LLM started making defensible guesses.

**Tomorrow:**
Results page, lead capture, and the shareable report URL.

---

## Day 4 — 2026-12-15

**Hours worked:** 7

**Shipped today:**
Built the results page — headline numbers (current spend, optimised spend, annual savings), the lever breakdown bar chart using Recharts, and the per-line accordion with top-3 model options. Added the Meterline CTA that shows up only when savings are over $1k/month. Added the low-savings case too — the app now explicitly says "your setup is already efficient" rather than inventing tiny savings. Built the lead capture form (email only required, company/role/spend band optional), the `/api/leads` route with Supabase storage and Resend email, and the shareable report page at `/report/[id]` with PII stripped. OG image route at `/api/og` using Satori.

**Learned:**
Satori (the OG image renderer) requires explicit `display: flex` on every element that has more than one child — it doesn't inherit layout the way a browser does. Found this out the hard way when the endpoint was returning 500. The error message said "Expected <div> to have explicit display: flex" which was at least clear once I saw it. Also learned that Next.js's self-fetch pattern (a page making an HTTP request to its own API route) fails silently in some deployment contexts. Moved to a shared store module instead.

**Stuck on:**
Took longer than expected to get the results page looking good on mobile. The savings numbers at 3rem font size overflow on small screens. Ended up using a responsive grid that stacks to one column below `sm:`. Nothing elegant, just kept adjusting until it looked right.

**Tomorrow:**
Tests, CI, all the markdown deliverables, and deployment.

---

## Day 5 — 2026-12-16

**Hours worked:** 5

**Shipped today:**
Wrote PRICING_SOURCES.md with every model price traced to its official URL and the date I checked it. Wrote MODEL_TIERS.md with quality tier placements backed by public benchmarks — LMSYS Arena, HumanEval, the DeepSeek R1 technical report for the code tier. Wrote PROMPTS.md documenting all three iterations of the intake prompt. Set up the GitHub Actions CI workflow — lint, type-check, tests, build on every push to main. Wrote GTM.md, UNIT_ECONOMICS.md, LANDING_COPY.md, METRICS.md. The unit economics section took the most time — I wanted the math to actually be coherent, not just plausible-sounding numbers.

**Learned:**
Writing the GTM section forced me to get specific about who the user actually is in a way I hadn't been. "AI startups" is too vague. "A founding engineer at a Series A SaaS company whose API bill just crossed $3k/month and whose CTO is asking questions" is a real person with a specific problem. The product thinking got clearer once I had that picture in my head.

**Stuck on:**
The unit economics LTV calculation. I spent 30 minutes going back and forth on churn rate assumptions. 25% annual churn felt realistic for a committed-capacity product but I genuinely don't know. I stated the assumption clearly and moved on.

**Tomorrow:**
Final polish, smoke test the deployed app end to end, write the RETRO, deploy to Vercel.

---

## Day 6 — 2026-12-17

**Hours worked:** 4

**Shipped today:**
Fixed two runtime bugs found during smoke testing — the public report page was 404ing because the Next.js page was trying to HTTP-fetch its own API route (which fails when there's no running server to fetch from), and the OG image route was returning 500 because Satori needs explicit flex display on every multi-child node. Both caught by actually running the app and testing the full flow, not just the build. Deployed to Vercel, hit an npm peer dependency error, fixed it with a `.npmrc` file. App is live at https://llm-cost-optimizer-ssat.vercel.app. Wrote the retrospective. Final commit pushed.

**Learned:**
Smoke testing a deployed Next.js app catches a category of bugs that unit tests and `next build` simply can't — things that only break when the module graph is split across serverless function instances. Worth building in time for this on any project.

**Stuck on:**
Nothing blocking. Would have liked more time to polish the mobile layout and add the "live spot-check" bonus feature (paste a prompt, see both model answers), but the MVP is solid and complete.

**Tomorrow:**
If I had more time: add Upstash Redis for persistent rate limiting across serverless instances, the usage CSV import feature, and price-change alerts that re-run saved reports when a provider changes prices.
