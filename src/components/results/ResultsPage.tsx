'use client';

import { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
import type { CostBreakdown } from '@/types';
import { formatCurrency, formatPct } from '@/lib/utils';

interface Props {
  costBreakdown: CostBreakdown;
  reportId: string;
  onShowLeadCapture: () => void;
  onEdit: () => void;
}

const LEVER_COLORS: Record<string, string> = {
  'Model Downgrade': '#6366f1',
  Caching: '#22d3ee',
  'Batch Pricing': '#a78bfa',
  Routing: '#34d399',
  'Meterline Capacity': '#f59e0b',
};

export function ResultsPage({ costBreakdown, reportId, onShowLeadCapture, onEdit }: Props) {
  const [copiedLink, setCopiedLink] = useState(false);
  const [expandedLine, setExpandedLine] = useState<string | null>(null);

  const {
    currentMonthlyCost,
    optimisedMonthlyCost,
    annualSavings,
    leverSavings,
    perLineCosts,
  } = costBreakdown;

  const monthlySavings = currentMonthlyCost - optimisedMonthlyCost;
  const savingsPct = currentMonthlyCost > 0
    ? (monthlySavings / currentMonthlyCost) * 100
    : 0;

  const isAlreadyOptimised = monthlySavings < 1;
  const isHighSavings = monthlySavings > 1000;

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/report/${reportId}`
      : `/report/${reportId}`;

  async function handleCopyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // fallback: show url
    }
  }

  // Build chart data from lever savings
  const leverChartData = [
    { name: 'Model Downgrade', value: leverSavings.modelDowngrade },
    { name: 'Caching', value: leverSavings.caching },
    { name: 'Batch Pricing', value: leverSavings.batchPricing },
    { name: 'Routing', value: leverSavings.routing },
    { name: 'Meterline Capacity', value: leverSavings.committedCapacity },
  ].filter((d) => d.value > 0.5);

  return (
    <div className="max-w-4xl mx-auto px-4 py-10 space-y-10">
      {/* ── Headline Numbers ─────────────────────────────────────────────── */}
      <section aria-label="Savings summary">
        <div className="flex justify-end mb-3">
          <button
            onClick={onEdit}
            className="text-indigo-400 hover:text-indigo-300 text-sm transition-colors"
          >
            ← Edit workload
          </button>
        </div>
        {isAlreadyOptimised ? (
          <div className="bg-green-900/20 border border-green-700/40 rounded-2xl p-8 text-center">
            <div className="text-5xl mb-3">✅</div>
            <h1 className="text-2xl font-bold text-green-400">
              Your workload is already well-optimised
            </h1>
            <p className="text-slate-400 mt-2">
              We found less than $1/month in potential savings. Nice work.
            </p>
            <p className="text-slate-500 text-sm mt-3">
              Want to know when prices drop for your stack?
            </p>
            <button
              onClick={onShowLeadCapture}
              className="mt-4 border border-slate-600 hover:border-indigo-500 text-slate-300 hover:text-white px-6 py-2 rounded-lg text-sm transition-colors"
            >
              Notify me when prices change
            </button>
          </div>
        ) : (
          <div className="bg-gradient-to-br from-indigo-950/60 to-slate-900 border border-indigo-700/40 rounded-2xl p-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
              <div>
                <p className="text-slate-400 text-sm mb-1">Current monthly spend</p>
                <p className="text-3xl font-bold text-white">
                  {formatCurrency(currentMonthlyCost)}
                </p>
              </div>
              <div>
                <p className="text-slate-400 text-sm mb-1">Optimised monthly spend</p>
                <p className="text-3xl font-bold text-green-400">
                  {formatCurrency(optimisedMonthlyCost)}
                </p>
              </div>
              <div>
                <p className="text-slate-400 text-sm mb-1">Annual savings</p>
                <p className="text-3xl font-bold text-indigo-400">
                  {formatCurrency(annualSavings, 0)}
                </p>
              </div>
            </div>

            <div className="mt-6 text-center">
              <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/30 rounded-full px-5 py-2 text-indigo-300 text-sm font-medium">
                <span className="text-xl">🚀</span>
                Save{' '}
                <strong className="text-indigo-200">
                  {formatCurrency(monthlySavings)}/month
                </strong>{' '}
                — that&apos;s {formatPct(savingsPct / 100)} of your current bill
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ── Meterline CTA (high savings) ─────────────────────────────────── */}
      {isHighSavings && (
        <section
          className="bg-amber-900/20 border border-amber-600/40 rounded-2xl p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4"
          aria-label="Meterline offer"
        >
          <div className="text-3xl" aria-hidden>⚡</div>
          <div className="flex-1">
            <h2 className="font-bold text-amber-300 text-lg">
              You could save even more with Meterline
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              Meterline sells committed-use LLM capacity at a 20%+ discount and routes each
              request to the cheapest model that can handle it — automatically. At{' '}
              <strong className="text-amber-300">
                {formatCurrency(monthlySavings)}/month in savings
              </strong>
              , you&apos;re a great candidate.
            </p>
          </div>
          <button
            onClick={onShowLeadCapture}
            className="bg-amber-500 hover:bg-amber-400 text-black font-semibold px-6 py-2.5 rounded-lg text-sm transition-colors whitespace-nowrap"
          >
            Talk to Meterline →
          </button>
        </section>
      )}

      {/* ── Lever Breakdown Chart ─────────────────────────────────────────── */}
      {leverChartData.length > 0 && (
        <section aria-label="Savings by lever">
          <h2 className="text-xl font-bold text-white mb-4">Savings by lever</h2>
          <div className="bg-slate-900 border border-slate-700 rounded-xl p-6">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart
                data={leverChartData}
                layout="vertical"
                margin={{ top: 0, right: 32, left: 0, bottom: 0 }}
              >
                <XAxis
                  type="number"
                  tickFormatter={(v) => `$${Math.round(v)}`}
                  tick={{ fill: '#94a3b8', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fill: '#cbd5e1', fontSize: 12 }}
                  axisLine={false}
                  tickLine={false}
                  width={130}
                />
                <Tooltip
                  formatter={(value) => {
                    const num = typeof value === 'number' ? value : 0;
                    return [formatCurrency(num, 0), 'Monthly savings'] as [string, string];
                  }}
                  contentStyle={{
                    background: '#1e293b',
                    border: '1px solid #334155',
                    borderRadius: 8,
                    color: '#f1f5f9',
                  }}
                />
                <Bar dataKey="value" radius={[0, 6, 6, 0]}>
                  {leverChartData.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={LEVER_COLORS[entry.name] ?? '#6366f1'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {/* ── Per-line Breakdown ───────────────────────────────────────────── */}
      <section aria-label="Per-workload breakdown">
        <h2 className="text-xl font-bold text-white mb-4">Per-workload breakdown</h2>
        <div className="space-y-4">
          {perLineCosts.map((line) => (
            <div
              key={line.lineId}
              className="bg-slate-900 border border-slate-700 rounded-xl overflow-hidden"
            >
              <button
                className="w-full p-5 text-left hover:bg-slate-800/50 transition-colors"
                onClick={() =>
                  setExpandedLine(expandedLine === line.lineId ? null : line.lineId)
                }
                aria-expanded={expandedLine === line.lineId}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-semibold text-white">{line.lineName}</h3>
                    <div className="flex items-center gap-2 mt-1 text-sm text-slate-400">
                      <span>{line.currentModel}</span>
                      {line.recommendedModel !== line.currentModel && (
                        <>
                          <span>→</span>
                          <span className="text-green-400">{line.recommendedModel}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-6 text-right shrink-0">
                    <div>
                      <p className="text-xs text-slate-500">Current</p>
                      <p className="font-mono font-semibold text-white">
                        {formatCurrency(line.currentMonthlyCost)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Optimised</p>
                      <p className="font-mono font-semibold text-green-400">
                        {formatCurrency(line.optimisedMonthlyCost)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Saves</p>
                      <p
                        className={`font-mono font-bold ${
                          line.monthlySavings > 1 ? 'text-indigo-400' : 'text-slate-500'
                        }`}
                      >
                        {line.monthlySavings > 0
                          ? `${formatCurrency(line.monthlySavings)}/mo`
                          : '—'}
                      </p>
                    </div>
                    <span className="text-slate-500 text-xs">
                      {expandedLine === line.lineId ? '▲' : '▼'}
                    </span>
                  </div>
                </div>

                {/* Reason */}
                <p className="mt-2 text-sm text-slate-400 italic">{line.reason}</p>
              </button>

              {/* Expanded: top 3 options + lever detail */}
              {expandedLine === line.lineId && (
                <div className="border-t border-slate-700 p-5 space-y-5">
                  {/* Lever detail */}
                  <div>
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
                      Savings breakdown
                    </h4>
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                      {Object.entries({
                        'Model swap': line.leverBreakdown.modelDowngrade,
                        'Caching': line.leverBreakdown.caching,
                        'Batch': line.leverBreakdown.batchPricing,
                        'Routing': line.leverBreakdown.routing,
                        'Meterline': line.leverBreakdown.committedCapacity,
                      }).map(([key, value]) => (
                        <div
                          key={key}
                          className="bg-slate-800 rounded-lg p-3 text-center"
                        >
                          <p className="text-xs text-slate-500">{key}</p>
                          <p
                            className={`font-mono font-semibold text-sm mt-1 ${
                              value > 0 ? 'text-green-400' : 'text-slate-600'
                            }`}
                          >
                            {value > 0 ? formatCurrency(value) : '—'}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Top 3 model options */}
                  <div>
                    <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-2">
                      Top model options for this workload
                    </h4>
                    <div className="space-y-2">
                      {line.topThreeOptions.slice(0, 3).map((opt, i) => (
                        <div
                          key={opt.model.id}
                          className={`flex items-start gap-3 p-3 rounded-lg border ${
                            i === 0
                              ? 'border-indigo-500/40 bg-indigo-500/5'
                              : 'border-slate-700 bg-slate-800'
                          }`}
                        >
                          {i === 0 && (
                            <span className="text-xs bg-indigo-500 text-white px-1.5 py-0.5 rounded font-bold shrink-0 mt-0.5">
                              Best
                            </span>
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-baseline gap-2 flex-wrap">
                              <span className="font-medium text-white text-sm">
                                {opt.model.displayName}
                              </span>
                              <span className="text-xs text-slate-500">
                                {opt.model.provider} · {opt.qualityTier}
                              </span>
                            </div>
                            <p className="text-xs text-slate-400 mt-0.5">{opt.tradeOff}</p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="font-mono text-sm text-white">
                              {formatCurrency(opt.monthlyCost)}
                            </p>
                            <p className="text-xs text-slate-500">per month</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ── Share + Save ─────────────────────────────────────────────────── */}
      <section className="border-t border-slate-800 pt-8" aria-label="Save and share report">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 bg-slate-900 border border-slate-700 rounded-xl p-5">
            <h3 className="font-semibold text-white mb-1">Share this report</h3>
            <p className="text-slate-400 text-sm mb-3">
              This link shows your workload and savings — no email required.
            </p>
            <div className="flex gap-2">
              <input
                readOnly
                value={shareUrl}
                className="flex-1 bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-xs text-slate-300 font-mono"
                aria-label="Shareable report URL"
              />
              <button
                onClick={handleCopyLink}
                className="bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg text-sm transition-colors"
              >
                {copiedLink ? '✓ Copied' : 'Copy'}
              </button>
            </div>
          </div>

          {!isAlreadyOptimised && (
            <div className="flex-1 bg-indigo-950/40 border border-indigo-700/40 rounded-xl p-5">
              <h3 className="font-semibold text-white mb-1">Save your report by email</h3>
              <p className="text-slate-400 text-sm mb-3">
                Get a link in your inbox and optionally talk to Meterline about your savings.
              </p>
              <button
                onClick={onShowLeadCapture}
                className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-medium py-2 rounded-lg text-sm transition-colors"
              >
                Send me the report →
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
