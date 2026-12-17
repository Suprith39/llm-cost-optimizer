# Go-to-Market

## The Exact Target User

**Primary:** A founding engineer or early engineering lead at a Series A–B SaaS company, 20–150 employees. They were the person who integrated the first LLM API call six to eighteen months ago. They picked GPT-4 because it was easiest and "good enough". The API bill is now $3k–$15k/month and growing, their CTO has started asking questions, and they have not had time to systematically evaluate alternatives.

**Secondary:** A solo technical founder building an AI-native product who is hitting the limits of their runway and looking for ways to extend it without cutting features.

This is not "AI startups" in the abstract. It is specifically the engineer who has production LLM traffic and a bill they feel vaguely guilty about but have not had time to audit.

---

## The Moment They Need This Tool

**The trigger event:** The monthly invoice notification arrives. Or the CTO forwards a Slack message: "What's this $12k OpenAI charge?" Or they read a tweet from a founder saying they cut their LLM bill by 60% with one model swap.

**What they search for:**
- "openai gpt-4 alternatives cheaper same quality"
- "how to reduce anthropic api costs"
- "prompt caching savings calculator"
- "llm api cost comparison 2026"
- "batch api openai savings how much"

They are not searching for a "platform" or a "solution". They are searching for an answer to a specific question they can act on today.

---

## Where They Spend Time Online

- **Hacker News** (Show HN and Ask HN — especially "Ask HN: how do you manage LLM costs?")
- **r/MachineLearning** and **r/LocalLLaMA** on Reddit
- **X (Twitter)**: following AI founders, indie hackers, and ML engineers. Accounts like @karpathy, @swyx, @levelsio, @AnthropicAI
- **Discord servers**: Latent Space, LangChain, Together AI community, OpenAI developer forum
- **Newsletters**: TLDR AI, The Batch (deeplearning.ai), Lenny's Newsletter (for the product-thinking engineers), Ben's Bites
- **GitHub**: checking out LLM tooling repos (LangChain, LiteLLM, OpenRouter)
- **Linear/Notion**: indirectly — they share links to tools in internal docs

---

## First 100 Users in 30 Days (No Paid Budget)

The plan has four concrete moves. The goal is to get to 100 genuine reports generated, not 100 signups — reports require the user to describe a real workload.

**Week 1 — Launch on Hacker News (target: 30–50 users)**

Post a "Show HN: I built a free LLM cost calculator that shows you exactly how much you'd save switching models" on a weekday morning (8–10am ET). The title emphasises the free, specific, and actionable nature. The post includes a real example: "I ran our support bot workload through it — $4,200/mo current, $900/mo optimised. Here's the report link." The shareable report URL is the hook — people click it because it shows real numbers.

Responding to every comment in the thread is mandatory. Prep answers to "how accurate is the pricing?", "does this handle prompt caching?", "what about Bedrock pricing?" before posting.

**Week 1 — Post in AI Discord servers (target: 20 users)**

Drop a link with a one-paragraph description in Latent Space Discord (#tools channel), LangChain Discord, and the OpenAI developer community forum. Frame it as: "I built this for myself to audit our own workload, thought others might find it useful." Not promotional — genuinely useful framing.

**Week 2 — X thread (target: 20–30 users)**

Write a thread showing three real workloads and their savings numbers. Something like: "I looked at 3 common LLM workload patterns and what they actually cost: [thread]". Include the report links for each. Tag @AnthropicAI and @OpenAI (they sometimes RT cost-analysis content). The thread should be useful even without clicking the link.

**Week 3–4 — DM targeted founders (target: 10–20 users)**

Find founders who have recently posted about LLM costs on X or Hacker News. DM them directly: "saw your post about API costs — built a tool that might help, would love a quick try and feedback." This is high-effort/high-quality. 10 personalised DMs convert better than 100 cold blasts.

**Week 1–4 — SEO content (builds over time, not immediate)**

The report pages are publicly indexed. After 50+ reports, search engines will start finding "save X on [model] costs" pages. This compounds over weeks, not days.

---

## One Distribution Channel Only Meterline Could Use

**The existing customer list.**

Meterline's existing customers (committed-capacity buyers) are already running significant LLM workloads. Sending them a link to TokenWise and saying "run your workload through this — if the savings look smaller than you expected, it's because you're already getting our discount" does two things: it reminds existing customers of the value they're receiving, and it gives churned or at-risk customers a concrete visualisation of what they're leaving on the table.

No other company can send this email, because no other company has the relationship and the data to make the comparison meaningful.

---

## What Good Week-1 Numbers Look Like

| Metric | Target |
|---|---|
| Reports generated | 50+ |
| Reports completed (savings shown) | 40+ |
| Email leads captured | 10+ |
| Meterline CTAs clicked (high-savings CTA) | 5+ |
| Report URLs shared (unique visitors via shared link) | 20+ |
| HN post upvotes | 100+ |

The key signal is not signups but completed reports. A user who describes their workload and sees a savings number has experienced the core value. That is the moment this tool works.
