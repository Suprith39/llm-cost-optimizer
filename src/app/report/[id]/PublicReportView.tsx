'use client';

import Link from 'next/link';
import { formatCurrency, formatPct } from '@/lib/utils';

interface PublicReport {
  id: string;
  createdAt: string;
  costBreakdown: {
    currentMonthlyCost: number;
    optimisedMonthlyCost: number;
    annualSavings: number;
    leverSavings: {
      modelDowngrade: number;
      caching: number;
      batchPricing: number;
      routing: number;
      committedCapacity: number;
    };
    perLineCosts: Array<{
      lineId: string;
      lineName: string;
      currentModel: string;
      recommendedModel: string;
      currentMonthlyCost: number;
      optimisedMonthlyCost: number;
      monthlySavings: number;
      reason: string;
    }>;
  };
}

export function PublicReportView({ report }: { report: PublicReport }) {
  const { costBreakdown, createdAt } = report;
  const monthlySavings =
    costBreakdown.currentMonthlyCost - costBreakdown.optimisedMonthlyCost;
  const savingsPct =
    costBreakdown.currentMonthlyCost > 0
      ? (monthlySavings / costBreakdown.currentMonthlyCost) * 100
      : 0;

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-950/90">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <span className="text-2xl" aria-hidden>⚡</span>
            <span>Token<span className="text-indigo-400">Wise</span></span>
          </Link>
          <Link
            href="/"
            className="bg-indigo-600 hover:bg-indigo-500 text-white text-sm px-4 py-2 rounded-lg transition-colors"
          >
            Calculate your savings →
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-10 space-y-10">
        {/* Notice: public view */}
        <div className="bg-blue-900/20 border border-blue-700/40 rounded-lg px-4 py-3 text-sm text-blue-300 flex items-start gap-2">
          <span>🔗</span>
          <span>
            This is a public shared report. Email and company name are not shown here.
            Created {new Date(createdAt).toLocaleDateString('en-US', { dateStyle: 'long' })}.
          </span>
        </div>

        {/* Summary */}
        <section aria-label="Savings summary">
          <h1 className="text-3xl font-extrabold text-white mb-6">LLM Cost Report</h1>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 text-center">
              <p className="text-slate-400 text-sm mb-1">Current monthly spend</p>
              <p className="text-3xl font-bold text-white">
                {formatCurrency(costBreakdown.currentMonthlyCost)}
              </p>
            </div>
            <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 text-center">
              <p className="text-slate-400 text-sm mb-1">Optimised spend</p>
              <p className="text-3xl font-bold text-green-400">
                {formatCurrency(costBreakdown.optimisedMonthlyCost)}
              </p>
            </div>
            <div className="bg-indigo-950/60 border border-indigo-700/40 rounded-xl p-5 text-center">
              <p className="text-slate-400 text-sm mb-1">Annual savings</p>
              <p className="text-3xl font-bold text-indigo-400">
                {formatCurrency(costBreakdown.annualSavings, 0)}
              </p>
            </div>
          </div>

          {monthlySavings > 1 && (
            <div className="mt-4 p-4 bg-green-900/20 border border-green-700/40 rounded-xl text-center text-green-300 font-medium">
              {formatPct(savingsPct / 100)} reduction · {formatCurrency(monthlySavings)}/month savings
            </div>
          )}
        </section>

        {/* Per-line */}
        <section aria-label="Per-workload breakdown">
          <h2 className="text-xl font-bold text-white mb-4">Workload breakdown</h2>
          <div className="space-y-3">
            {costBreakdown.perLineCosts.map((line) => (
              <div
                key={line.lineId}
                className="bg-slate-900 border border-slate-700 rounded-xl p-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
                  <h3 className="font-semibold text-white">{line.lineName}</h3>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-slate-400">{line.currentModel}</span>
                    {line.recommendedModel !== line.currentModel && (
                      <>
                        <span className="text-slate-600">→</span>
                        <span className="text-green-400">{line.recommendedModel}</span>
                      </>
                    )}
                    <span className="font-mono text-indigo-300 font-semibold">
                      {line.monthlySavings > 0
                        ? `saves ${formatCurrency(line.monthlySavings)}/mo`
                        : 'already optimal'}
                    </span>
                  </div>
                </div>
                <p className="text-slate-400 text-sm italic">{line.reason}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="bg-gradient-to-br from-indigo-950/60 to-slate-900 border border-indigo-700/40 rounded-2xl p-8 text-center">
          <h2 className="text-2xl font-bold text-white mb-3">
            Calculate your own LLM savings
          </h2>
          <p className="text-slate-400 mb-6">
            Free · No login required · Results in seconds
          </p>
          <Link
            href="/"
            className="inline-block bg-indigo-600 hover:bg-indigo-500 text-white font-semibold px-8 py-3 rounded-xl text-base transition-colors"
          >
            Start now →
          </Link>
        </section>
      </main>
    </div>
  );
}
