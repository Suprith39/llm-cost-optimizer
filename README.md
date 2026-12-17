# TokenWise — LLM Cost Optimizer

TokenWise is a free web app that helps engineering teams find out how much they're overpaying for LLM APIs and what to do about it. Describe your workload, get an instant cost breakdown, and see which model switches, caching settings, and batch pricing options save the most.

Built for the Meterline intern assignment. Deployed at: **https://llm-cost-optimizer-ssat.vercel.app**

---

## Screenshots

> **TODO:** Add 3+ screenshots of the app here before submitting.
> Suggested screenshots:
> 1. The workload input form (with the AI intake box open)
> 2. The results page showing savings numbers and the lever chart
> 3. A shareable report URL (public view)
>
> Drag screenshots into this folder and reference them like:
> `![Results page](./docs/screenshot-results.png)`

---

## Demo Video

> **TODO:** Record a 2–3 minute screen recording showing:
> 1. Typing a plain-English description and clicking "Extract fields"
> 2. Reviewing the parsed workload
> 3. Clicking "Calculate my savings" and seeing the results
> 4. Sharing the report URL
>
> Upload to YouTube (unlisted) or Loom, then paste the link here.

Demo video: **[TODO: add link]**

---

## Quick Start

### Prerequisites
- Node.js 22+
- npm 10+

### Install and run locally

```bash
git clone https://github.com/[your-username]/llm-cost-optimizer.git
cd llm-cost-optimizer
npm install --legacy-peer-deps
cp .env.local.example .env.local
# Edit .env.local and add your keys (see Environment Variables below)
npm run dev
```

App runs at http://localhost:3000

The app works without any API keys — the cost engine and manual form are fully functional. The AI intake feature requires `OPENAI_API_KEY`. Email confirmation requires `RESEND_API_KEY`. Report persistence beyond the browser session requires Supabase.

### Run tests

```bash
npm test          # run all 30 tests once
npm run test:watch  # watch mode
```

### Deploy to Vercel

```bash
npm install -g vercel
vercel deploy
```

Set all environment variables in the Vercel project settings (see below).

---

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `OPENAI_API_KEY` | For AI intake | From https://platform.openai.com/api-keys |
| `NEXT_PUBLIC_SUPABASE_URL` | For persistence | From your Supabase project settings |
| `SUPABASE_SERVICE_ROLE_KEY` | For persistence | From your Supabase project → Settings → API |
| `RESEND_API_KEY` | For emails | From https://resend.com (free tier: 100 emails/day) |
| `NEXT_PUBLIC_APP_URL` | For OG images + links | Your deployed URL, e.g. `https://tokenwise.app` |

Run `cp .env.local.example .env.local` to create your local config file.

**Never commit `.env.local` to git.** It is in `.gitignore`.

### Setting up Supabase

1. Create a project at https://supabase.com
2. Go to the SQL editor and run the contents of `supabase/schema.sql`
3. Copy your project URL and service role key into `.env.local`

---

## Decisions

**1. Server-side LLM calls only**
The OpenAI API key is used exclusively in `src/app/api/intake/route.ts`, a Next.js API route that runs on the server. The key never reaches the client bundle. This prevents accidental key exposure through browser DevTools or leaked JS files.

**2. All cost math is deterministic, no LLM**
The cost engine (`src/lib/cost-engine.ts`) is pure TypeScript with no external calls. It applies five levers in a defined order (downgrade → caching → batch → routing → Meterline) to prevent double-counting. This keeps the math auditable, testable, and instant — no LLM latency on the critical results path.

**3. Reports are stored without PII**
The `reports` table holds workload data and cost breakdowns only. Email and company name go in the separate `leads` table, which is locked to the service role (no client access). The public report URL returns data from the `reports` table only.

**4. In-memory fallbacks everywhere**
The app works without Supabase, Resend, or OpenAI. Reports fall back to an in-memory Map. Lead emails are logged to the console. The intake box shows a clear error and leaves the manual form usable. This was a deliberate design choice to make local development frictionless and ensure graceful degradation.

**5. Vitest over Jest**
Vitest has native TypeScript + ESM support, runs tests in parallel by default, and requires no Babel configuration. The cost engine is pure functions — there is no React-specific testing logic needed. Vitest starts up in ~300ms vs Jest's ~2 seconds for this project size.

---

## Live URL

**https://llm-cost-optimizer-ssat.vercel.app**

GitHub: **https://github.com/Suprith39/llm-cost-optimizer**
