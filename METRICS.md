# Metrics

## North Star Metric

**Reports completed per week** — defined as a user who submits a workload and sees the results page (savings numbers rendered).

**Why:** This metric captures the core value exchange. A user who gets to the results page has experienced the product working correctly: they described a real workload and received a defensible savings estimate. Everything before that (page load, intake box interaction, form fill) is a funnel step. Everything after (email, Meterline call) is a downstream conversion.

"Reports completed" is different from "reports created" (the API call) because a failed calculation or redirect away before results render should not count. The metric must be measured client-side when the results page becomes visible, not server-side on the API response.

**Why not daily active users?** Most users will use this tool once per quarter — when they review their infrastructure costs, when a new model ships, or when their bill grows. Daily active users is structurally wrong for a tool with this usage pattern. The right cadence metric is *distinct organisations running reports per month*.

---

## Three Input Metrics That Drive It

### 1. Report start rate (visitors who submit the form)

**Definition:** (users who click "Calculate my savings") / (unique visitors to homepage)  
**Target:** 25%  
**Why it drives North Star:** Reports completed can only increase if users are starting reports. A low start rate points to friction in the form, unclear value prop, or the wrong traffic source. This metric separates "landing page problem" from "product problem."

### 2. Intake completion rate (started → completed report)

**Definition:** (reports completed) / (reports started)  
**Target:** 80%  
**Why it drives North Star:** Drops here mean the form is confusing, the calculation fails, or the loading state is too long. This is the most actionable metric for product iteration.

### 3. Shareable report clicks (virality coefficient)

**Definition:** (unique visitors arriving via `/report/{id}` URLs) / (reports completed)  
**Target:** 0.5 (each completed report brings in 0.5 new visitors via sharing)  
**Why it drives North Star:** Shared reports are the growth loop. If a user shares their report and 1 in 2 viewers runs their own report, the tool grows without paid acquisition. This metric diagnoses whether the results page is compelling enough to share.

---

## What to Instrument First

The first three events to track (before anything else):

1. **`report_completed`** — fires client-side when the results page renders with non-zero savings. Properties: `report_id`, `current_monthly_cost`, `optimised_monthly_cost`, `monthly_savings`, `has_meterline_cta` (boolean for whether the high-savings CTA was shown).

2. **`report_started`** — fires when the user clicks "Calculate my savings". Properties: `has_ai_intake` (did they use the AI box?), `workload_line_count`.

3. **`report_link_opened`** — fires on the `/report/{id}` page load. Properties: `report_id`, `is_owner` (false if accessed from a different session than the creator). This measures the viral loop directly.

Instrument these three before adding email capture, button click, or scroll-depth tracking. They answer the two most important early questions: "is the funnel working?" and "are reports spreading?"

---

## What Number Would Make You Change Direction

**If the report start rate falls below 10% after 1,000 visitors**, the problem is the landing page, not the product. This would trigger an immediate redesign of the hero section and CTA — specifically, running more concrete savings estimates in the headline rather than a question.

**If the intake completion rate falls below 50%**, the form is too long or the calculation is erroring on real-world inputs. The right response is to audit error logs and simplify the form to 4 fields instead of 8, with smart defaults.

**If the shareable report click-to-report ratio falls below 0.1** (10 viewers per report generate fewer than 1 new report), the results page is not compelling enough to share. This would trigger redesigning the results page to be more "screenshot-able" — larger savings numbers, cleaner layout, a more prominent share button.

**If the Meterline CTA click rate is below 2% of high-savings reports**, either the savings threshold is set too high (not enough users see the CTA) or the CTA copy is not compelling. The right response is to lower the threshold from $1,000/month to $500/month and A/B test the CTA copy.
