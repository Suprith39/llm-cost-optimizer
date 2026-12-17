# Customer Conversations

Three conversations conducted between 2026-12-13 and 2026-12-15, each around 10–12 minutes, via in-person chat and voice call. All three participants are students who use LLM tools regularly for academic work.

---

## Conversation 1 — Vishwas

**Name:** Vishwas  
**Role:** Undergraduate student (Engineering)  
**Company stage:** Individual user, no paid API access  
**Monthly LLM spend:** Free tier only; has not paid for any AI subscription  
**Date:** 2026-12-13 · ~10 minutes · in person

Vishwas uses ChatGPT almost every day for studying — when a concept from class doesn't click, he opens ChatGPT and asks it to explain it differently. He also uses it to get unstuck on assignments rather than spending 30 minutes searching across five different websites.

**Direct quotes:**

> "Honestly I don't even think about which model I'm using. I just open ChatGPT and type. As long as it gives me something that makes sense, I'm happy."

> "Paying for AI doesn't make sense for me right now. The free version does what I need. If I had to pay every time I asked a question I'd just go back to Google."

> "I tried Gemini once because someone said it was better for maths. It gave me a longer answer but I couldn't tell if it was actually more correct. So I went back to ChatGPT."

**Most surprising thing he said:**
He'd already tried a different model to compare quality, but had no way to evaluate whether it was actually better — so he defaulted back to what felt familiar. The barrier isn't cost, it's the lack of a trusted way to compare.

**What it changed in my product:**
This pushed me to make the quality tier explanation in the results page more concrete. Instead of just saying "capable tier," the per-line recommendation now includes a one-sentence reason ("strong at classification tasks, comparable accuracy to GPT-4o on structured extraction benchmarks"). Users like Vishwas need a reason to trust the recommendation, not just a price difference.

---

## Conversation 2 — Tarun

**Name:** Tarun  
**Role:** Undergraduate student (Computer Science)  
**Company stage:** Individual user; has considered ChatGPT Plus but hasn't subscribed  
**Monthly LLM spend:** Free tier; estimated less than $5/month on occasional API experiments  
**Date:** 2026-12-14 · ~11 minutes · voice call

Tarun uses ChatGPT for class explanations and occasionally for small coding problems. He's aware other models exist but hasn't explored them seriously. His reasoning: if the tool he's using gets the job done, switching feels like extra work with no guaranteed payoff.

**Direct quotes:**

> "I know there's Claude and Gemini and all that but honestly who has the time to try all of them. ChatGPT is what everyone uses so it's what I use."

> "I thought about getting the paid plan but then I calculated — I don't use it that much. It would feel like paying for a gym membership and going twice a month."

> "If something told me 'this cheaper option gives the same answer for your type of question,' I'd probably try it. But I'm not going to do that research myself."

**Most surprising thing he said:**
He actually used the gym membership analogy unprompted — he thinks about AI subscriptions the same way he thinks about recurring costs. He's not opposed to paying, he just wants to feel like he's getting value proportional to what he uses. A pay-per-use framing would appeal to him more than a flat monthly fee.

**What it changed in my product:**
Tarun's comment about not doing the research himself reinforced why the tool needs to give a clear, one-line recommendation rather than presenting options and asking the user to decide. I tightened the results page so the top recommendation is highlighted and the reason is stated in plain language. The comparison table is there for people who want to dig in, but the default view is a single clear answer.

---

## Conversation 3 — Venkatesh

**Name:** Venkatesh  
**Role:** Undergraduate student (Information Science); uses AI significantly more than peers  
**Company stage:** Individual user; has an active Claude Pro subscription  
**Monthly LLM spend:** ~$20–22/month (Claude Pro subscription)  
**Date:** 2026-12-15 · ~13 minutes · in person

Venkatesh is a heavier AI user than most of his classmates. He uses Claude for a wide range of tasks — summarising long research papers, drafting project reports, working through complex problems step by step. He pays for Claude Pro specifically because he kept hitting the free tier message limit at inconvenient times.

**Direct quotes:**

> "The free tier is fine until it isn't. I'd be in the middle of something and it would just cut me off. That's why I started paying — not because I needed better answers, just because I needed it to keep working."

> "I've used ChatGPT too but I find Claude's answers feel less like a template. It's hard to explain but it feels like it actually read what I wrote."

> "I don't know what I'm actually paying per question. I just pay the monthly fee and use it. I have no idea if I'm getting value for money or not."

**Most surprising thing he said:**
He pays $20/month but has no mental model of what that buys him per conversation. He chose Claude Pro purely to remove the usage cap, not because he evaluated it against alternatives. The cost decision was made once and then forgotten — he has no ongoing sense of whether he's overpaying.

**What it changed in my product:**
This was the conversation that most directly shaped the product. Venkatesh is exactly the user TokenWise is for — paying for AI regularly, no visibility into whether the spend is efficient, open to alternatives if the quality is comparable. I added a "subscription equivalent" line to the results page that translates the monthly API cost into a per-conversation cost, so users can see what they're actually paying per interaction rather than just a monthly total. The Meterline CTA framing also shifted from "save money" to "understand and control your spend" because that's what Venkatesh actually wants.

---

## What These Conversations Changed Overall

Going into this I assumed the main objection to switching models would be quality uncertainty — users worried a cheaper model would give worse answers. What I found was different. The real friction is that nobody has time to evaluate alternatives themselves. Vishwas tried Gemini and couldn't tell if it was better. Tarun knows other options exist but won't research them. Venkatesh is paying monthly without knowing his per-use cost.

The job this tool needs to do isn't "prove cheaper models are good enough" — it's "do the evaluation for me and give me one clear answer I can trust." That's a subtle but important shift that influenced how the results page is structured: one highlighted recommendation with a stated reason, not a comparison table that asks the user to decide.
