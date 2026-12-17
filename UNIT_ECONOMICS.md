# Unit Economics

## What a Converted Customer Is Worth to Meterline

**Assumptions (stated explicitly):**
- Meterline sells committed-use LLM capacity at a 20% discount off list price
- Meterline's gross margin on committed capacity: ~40% (consistent with API reseller economics; Meterline buys capacity in bulk at ~30% off list, sells at 20% off list to customers)
- Average contract size: $5,000/month ACV (Annual Contract Value: $60k)
  - Basis: the tool surfaces Meterline only for workloads with >$1k/month in potential savings, which implies a current spend of $3k–$20k/month. A team spending $8k/month today, optimised to $4k/month, might commit to $3,500/month on Meterline for guaranteed capacity. $5k/month is a reasonable mid-estimate.
- Average contract length: 12 months (annual commitment is the core product)
- Churn: 25% annual (teams scale up, change stack, or get acquired)

**Customer Lifetime Value:**
- Monthly revenue: $5,000
- Monthly gross profit: $5,000 × 40% = $2,000
- Expected lifetime (at 25% annual churn = ~4 years): 48 months
- LTV = $2,000 × 48 = **$96,000 per customer**

This is a rough calculation. The actual LTV depends heavily on expansion revenue (customers who start at $5k/month and grow to $20k/month), which is likely given that LLM usage grows with product adoption.

---

## Customer Acquisition Cost by Channel

| Channel | Estimated CAC | Basis |
|---|---|---|
| TokenWise lead (self-serve → call booked) | $150–$400 | Cost: Resend email ($0), Vercel hosting (~$20/mo shared), 2 hours of sales time per qualified lead at $150/hr fully loaded. At 10 qualified leads per 100 reports and 30% conversion to call, 100 reports generate 3 customers. CAC = ($20 hosting + $450 sales time) / 3 ≈ $157. |
| HN / organic content | $200–$600 | 4 hours writing Show HN post and thread + SEO content. At same conversion funnel, slightly lower quality traffic than direct search. |
| Direct outbound (founder DMs) | $400–$900 | High-quality leads but labour-intensive. 20 DMs/week × 15 min each = 5 hours/week. 10% response, 30% of responses convert. CAC = 5h × $150 × 4 weeks / (20 × 0.1 × 0.3 customers) ≈ $500. |
| Discord / community posts | $100–$300 | Low effort per post, broad reach, lower intent than direct search. |

---

## Conversion Rates Needed for Profitability

Starting from a user who runs a report:

```
Report generated
  → Email submitted (lead captured):       15–25%    target: 20%
  → Meterline CTA clicked (high savings):  10–15%    target: 12%
  → Call booked (from CTA click):          20–40%    target: 30%
  → Paying customer (from call):           25–40%    target: 35%

Overall: report → customer = 20% × 12% × 30% × 35% ≈ 0.25%
```

This means roughly 1 in 400 reports generates a paying customer.

**Is this profitable?** At LTV = $96k and CAC = $400 (blended), LTV/CAC = 240×. Even at a pessimistic LTV of $20k (shorter contracts, lower ACV), LTV/CAC = 50×. The funnel is extremely profitable if even a small fraction of reports convert.

The more binding constraint is lead volume: at 400 reports/customer, you need 40,000 reports to get 100 customers. That is a realistic 12-month target for a tool that gets regular Hacker News traction.

---

## What Would Have to Be True for $1M ARR in 18 Months

**Target state:**
- $1M ARR = ~167 paying customers at $5k/month ACV (or ~83 at $10k/month ACV)
- Timeline: 18 months from launch

**The math:**
- Month 1–3: 0 customers (building funnel, iterating on conversion)
- Month 4–9: 5 new customers/month = 30 cumulative
- Month 10–18: 15 new customers/month = 135 more → 165 cumulative
- Churn at 25%/year ≈ 2% monthly → lose ~20 over 18 months
- Net at month 18: ~145 customers × $5k = $725k ARR

To hit $1M ARR by month 18, the average ACV would need to be ~$6,900, or the monthly new customer rate needs to be ~18 from month 10 onwards.

**What would have to be true:**

1. **TokenWise generates 5,000+ reports/month by month 6.** This requires consistent distribution: at least one Hacker News front-page hit per quarter, plus SEO compounding from shared report URLs.

2. **Lead-to-call conversion is at least 4%.** Currently modelled at 3.6% (20% × 12% × 30% × ... see above with 20% email capture). Getting to 4% requires either higher email capture rate (better CTA copy, faster time-to-value) or higher Meterline CTA click rate (better targeting of high-savings users).

3. **Average ACV grows with product.** Early customers are likely $2k–$3k/month. As Meterline adds routing features (the gateway product), committed capacity becomes stickier and upsells to $8k–$10k/month are realistic.

4. **Sales cycle stays under 2 weeks.** At this price point, a 2-week email → demo → contract cycle is achievable. Longer cycles (enterprise procurement) would destroy the unit economics.

5. **Meterline routing product ships by month 6.** The committed capacity discount alone is a good reason to sign. The routing gateway (send each request to the cheapest model that can handle it) makes it stickier and increases ACV. Without the gateway product, churn will be higher.

**Rough numbers:**

| Month | Reports/mo | New customers | Total customers | MRR |
|---|---|---|---|---|
| 3 | 500 | 1 | 1 | $5k |
| 6 | 2,000 | 4 | 14 | $70k |
| 9 | 4,000 | 8 | 36 | $180k |
| 12 | 6,000 | 12 | 68 | $340k |
| 15 | 8,000 | 16 | 108 | $540k |
| 18 | 10,000 | 20 | 155 | $775k |

$1M ARR by month 18 requires either higher ACV than $5k/month or slightly faster report growth than this model. It is achievable but not certain.
