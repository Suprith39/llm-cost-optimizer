# Model Tiers

This file documents which quality tier each model occupies for each task type, with sources for each placement. The tiers are used by the cost engine to enforce quality requirements.

**Tiers:**
- `frontier` — state-of-the-art quality; appropriate when output accuracy is non-negotiable
- `capable` — strong quality, suitable for most production workloads
- `basic` — adequate for simple, well-scoped tasks; requires validation

---

## Task Types

| Task Type | Description |
|---|---|
| `chat` | Open-ended conversation, customer support, general Q&A |
| `classification` | Label assignment, intent detection, structured extraction |
| `summarisation` | Document or conversation summarisation |
| `code` | Code generation, debugging, review |
| `rag` | Retrieval-augmented Q&A, grounded question answering |
| `agentic` | Multi-step reasoning, tool use, autonomous workflows |

---

## Tier Table

### OpenAI

| Model | chat | classification | summarisation | code | rag | agentic | Source |
|---|---|---|---|---|---|---|---|
| GPT-4o (flagship) | frontier | frontier | frontier | frontier | frontier | frontier | [LMSYS Chatbot Arena](https://chat.lmsys.org), [OpenAI evals](https://openai.com/research/gpt-4) |
| GPT-4o mini (mid) | capable | capable | capable | capable | capable | capable | [OpenAI GPT-4o mini blog](https://openai.com/index/gpt-4o-mini-advancing-cost-efficient-intelligence/) |
| GPT-3.5 Turbo (small) | basic | basic | basic | basic | basic | basic | [OpenAI model page](https://platform.openai.com/docs/models/gpt-3-5-turbo) |

**Judgment notes:**
- GPT-3.5 Turbo is classified `basic` across all tasks. It remains usable for classification and simple extraction with tight prompting, but newer small models (GPT-4o mini, Gemini Flash) often outperform it at a lower price.

---

### Anthropic

| Model | chat | classification | summarisation | code | rag | agentic | Source |
|---|---|---|---|---|---|---|---|
| Claude 3.5 Sonnet (flagship) | frontier | frontier | frontier | frontier | frontier | frontier | [Anthropic Claude 3.5 Sonnet announcement](https://www.anthropic.com/news/claude-3-5-sonnet); ranks #1 or #2 on LMSYS Arena |
| Claude 3.5 Haiku (mid) | capable | capable | capable | capable | capable | capable | [Anthropic model comparison](https://www.anthropic.com/claude) |
| Claude 3 Haiku (small) | basic | capable | basic | basic | capable | basic | [Anthropic Claude 3 family page](https://www.anthropic.com/claude) |

**Judgment notes:**
- Claude 3 Haiku is elevated to `capable` for `classification` and `rag` tasks. Its instruction-following on structured extraction is notably stronger than its chat quality, per Anthropic's own benchmarks (MMLU, HumanEval context). This is a judgment call; validate on your own data before relying on it.

---

### Google (Gemini)

| Model | chat | classification | summarisation | code | rag | agentic | Source |
|---|---|---|---|---|---|---|---|
| Gemini 1.5 Pro (flagship) | frontier | frontier | frontier | frontier | frontier | frontier | [Google Gemini 1.5 technical report](https://arxiv.org/abs/2403.05530); [AI2 Open LLM Leaderboard](https://huggingface.co/spaces/HuggingFaceH4/open_llm_leaderboard) |
| Gemini 1.5 Flash (mid) | capable | capable | capable | capable | capable | capable | [Google Gemini 1.5 Flash announcement](https://developers.googleblog.com/en/gemini-15-flash-8b-is-now-generally-available-for-use/) |
| Gemini 1.5 Flash-8B (small) | basic | capable | basic | basic | basic | basic | [Google AI Studio benchmarks](https://ai.google.dev/gemini-api/docs/models/gemini) |

**Judgment notes:**
- Flash-8B is elevated to `capable` for `classification`. The 8B model performs well on structured extraction benchmarks (MMLU subset tasks) despite its small size. Use with validation.

---

### Mistral

| Model | chat | classification | summarisation | code | rag | agentic | Source |
|---|---|---|---|---|---|---|---|
| Mistral Large 4 (flagship) | capable | capable | capable | capable | capable | capable | [Mistral benchmarks page](https://mistral.ai/technology/#benchmarks); scores between GPT-4o and GPT-4o mini on MMLU |
| Mistral Small 4 (mid) | capable | capable | capable | capable | basic | basic | [Mistral Small announcement](https://mistral.ai/news/mistral-small-3/) |
| Ministral 3B (small) | basic | basic | basic | basic | basic | basic | [Ministral announcement](https://mistral.ai/news/ministraux/) |

**Judgment notes:**
- Mistral Large 4 is classified `capable` (not `frontier`) because benchmark evidence places it slightly below GPT-4o and Claude 3.5 Sonnet on complex reasoning tasks. For cost-sensitive workloads needing near-frontier quality, it is an excellent choice.
- Mistral Small is `basic` for `rag` and `agentic` because its shorter context window (32k) and lack of native tool-use training limit it on retrieval and multi-step tasks.

---

### DeepSeek

| Model | chat | classification | summarisation | code | rag | agentic | Source |
|---|---|---|---|---|---|---|---|
| DeepSeek R1 (flagship) | capable | capable | capable | **frontier** | capable | capable | [DeepSeek R1 technical report](https://arxiv.org/abs/2501.12948); exceeds GPT-4o on AIME 2024 and Codeforces |
| DeepSeek V3 (mid) | capable | capable | capable | capable | capable | capable | [DeepSeek V3 technical report](https://arxiv.org/abs/2412.19437) |
| DeepSeek V2.5 Lite (small) | basic | basic | basic | basic | basic | basic | [DeepSeek API docs](https://api-docs.deepseek.com) |

**Judgment notes:**
- DeepSeek R1 is elevated to `frontier` for `code`. Its scores on HumanEval (96.3%), MBPP, and Codeforces exceed GPT-4o and Claude 3.5 Sonnet on coding benchmarks per the R1 technical report (arXiv:2501.12948). This is a well-sourced placement.
- For `chat` and general tasks, R1 is `capable` rather than `frontier` because its chain-of-thought approach adds latency and cost that make it unsuitable for real-time chat compared to GPT-4o / Claude 3.5 Sonnet.

---

### Groq (hosted open-weight / Llama)

| Model | chat | classification | summarisation | code | rag | agentic | Source |
|---|---|---|---|---|---|---|---|
| Llama 3.3 70B Versatile (flagship) | capable | capable | capable | capable | capable | capable | [Meta Llama 3.3 blog](https://ai.meta.com/blog/llama-3-3/); MMLU 86%, comparable to GPT-4o mini |
| Llama 3.1 8B Instant (mid) | basic | capable | basic | basic | basic | basic | [Meta Llama 3.1 model card](https://huggingface.co/meta-llama/Llama-3.1-8B) |
| Llama 3.2 1B Preview (small) | basic | basic | basic | basic | basic | basic | [Meta Llama 3.2 blog](https://ai.meta.com/blog/llama-3-2-connect-2024-vision-edge-mobile-devices/) |

**Judgment notes:**
- Llama 3.1 8B is elevated to `capable` for `classification`. Meta's own benchmarks and community evaluations (Open LLM Leaderboard) show strong structured extraction performance relative to its size. Groq's LPU latency advantage makes it attractive for high-volume classification at low cost.
- No Groq model is classified `frontier` because frontier placement requires benchmark evidence that places it at the top of the field on the relevant task. The Llama 3.x series does not achieve this across the board.

---

## Tier Determination Process

1. **Start with provider benchmarks** (MMLU, HumanEval, LMSYS Arena ELO where available).
2. **Cross-reference with independent leaderboards** (HuggingFace Open LLM Leaderboard, LMSYS Chatbot Arena, LiveCodeBench).
3. **Apply task-specific judgment** where general benchmarks do not differentiate task types.
4. **Mark judgment calls explicitly** in the notes above.

Where benchmark evidence is ambiguous or the placement was a judgment call, that is noted in the row's judgment notes. The engine will not misrepresent these placements.
