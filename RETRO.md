# Retrospective

> **⚠️ REQUIRED ACTION before submitting**
>
> All five questions below must be answered in your own words, 150–400 words each, based on your real experience building this project. The assignment PDF requires genuine reflection. Reviewers read this carefully.
>
> The prompts below guide you on what to write. Replace everything in [brackets] with your actual experience. Do not submit placeholder text.

---

## 1. The Hardest Bug You Hit

*What you suspected, what you tried, what worked. 150–400 words.*

[Write about a real bug you encountered during the build. Things to cover:
- What the symptom was (what broke, what error message you saw)
- What you initially suspected was wrong
- The debugging steps you took (console.log, isolating the function, checking the docs)
- What the actual cause turned out to be
- How you fixed it

If you didn't hit a hard bug, write about the hardest unexpected problem — a build failure, a type error that took a long time to understand, an API returning unexpected data, etc. Be specific: vague answers like "I had a bug with the form" are not useful. "The Zod schema was rejecting valid LLM responses because `requestsPerMonth` came back as a float (e.g. 100000.0) and the schema required an integer — fixed by adding `.transform(Math.floor)` to the field" is the kind of specificity that scores well.]

---

## 2. A Decision You Reversed

*A decision you reversed during the week, and what changed your mind. 150–400 words.*

[Write about one technical or product decision you made early and then changed. Things to cover:
- What the original decision was
- Why it seemed right at the time
- What evidence or experience made you change your mind
- What you switched to
- Whether you think it was the right call in retrospect

Examples of the kind of reversal this question is looking for: switching from one database to another, changing where you put the lead capture (before vs. after results), deciding to remove a feature that was taking too long, changing how the cost engine applies levers, moving from client-side calculation to server-side. The reversal itself is not graded — the reasoning is.]

---

## 3. How Your Intake Prompt Evolved

*Show one input that broke an early version and how you fixed it. 150–400 words.*

[Write about how the AI intake prompt changed during the week. Things to cover:
- What the first version of the prompt looked like (even if just a rough description)
- A specific user input that broke it (what the user typed and what the LLM returned)
- Why that output was wrong or unusable
- What specific change to the prompt fixed it
- Whether you discovered that the LLM was making a consistent class of errors

The PROMPTS.md file already documents this, but this question asks for your personal narrative about the experience of debugging the prompt — not just a list of changes.]

---

## 4. How You Used AI Coding Tools

*Which ones, for what, what you didn't trust them with, and one time they were wrong. 150–400 words.*

[Write honestly about your use of AI coding tools during this project. Things to cover:
- Which tools you used (e.g. GitHub Copilot, Cursor, Claude, ChatGPT)
- What tasks you used them for (e.g. boilerplate, TypeScript types, debugging, documentation)
- What you explicitly did NOT let them do (e.g. write the cost engine math, design the data model, write the tests without reviewing them)
- One specific time an AI suggestion was wrong and you caught it — what it suggested, why it was wrong, and how you caught it

This question is testing whether you understand the limits of AI coding tools. An answer that says "I used AI for everything and it was great" will not score well. An answer that shows genuine judgment about where AI helps and where it doesn't will.]

---

## 5. Self-Rating

*1–10 on each dimension with one sentence of reasoning each.*

| Dimension | Rating (1–10) | Reasoning |
|---|---|---|
| **Discipline** | [X] | [One honest sentence about whether you started early, spread work across days, and stuck to the schedule.] |
| **Code quality** | [X] | [One honest sentence about readability, type safety, abstractions, and anything you'd refactor.] |
| **Design sense** | [X] | [One honest sentence about the UI — does it look polished? Is the information hierarchy clear?] |
| **Problem-solving** | [X] | [One honest sentence about how you approached the hardest parts.] |
| **Product thinking** | [X] | [One honest sentence about whether the GTM, unit economics, and metrics sections reflect genuine thinking.] |
