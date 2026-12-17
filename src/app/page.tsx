'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { WorkloadForm } from '@/components/workload/WorkloadForm';
import { IntakeBox } from '@/components/workload/IntakeBox';
import { ResultsPage } from '@/components/results/ResultsPage';
import { LeadCapture } from '@/components/results/LeadCapture';
import type { WorkloadLine, CostBreakdown } from '@/types';
import { nanoid } from 'nanoid';

type AppState = 'input' | 'results';

const DEFAULT_LINE: WorkloadLine = {
  id: nanoid(6),
  name: 'Workload 1',
  provider: 'openai',
  model: 'gpt-4o',
  requestsPerMonth: 100000,
  avgInputTokens: 500,
  avgOutputTokens: 300,
  taskType: 'chat',
  qualityRequirement: 'good-enough',
  repeatedPrefixShare: 0.3,
  batchEligibleShare: 0.0,
};

const STORAGE_KEY = 'tokenwise_workload_v1';

export default function HomePage() {
  const [appState, setAppState] = useState<AppState>('input');
  const [workloadLines, setWorkloadLines] = useState<WorkloadLine[]>([DEFAULT_LINE]);
  const [costBreakdown, setCostBreakdown] = useState<CostBreakdown | null>(null);
  const [reportId, setReportId] = useState<string | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);
  const [showLeadCapture, setShowLeadCapture] = useState(false);
  const [leadSubmitted, setLeadSubmitted] = useState(false);

  // Persist workload to localStorage and restore it on mount.
  // Restoration happens asynchronously (after hydration) to avoid a server/client
  // markup mismatch: the server prerender always sees the default line.
  useEffect(() => {
    let restored: WorkloadLine[] | null = null;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as WorkloadLine[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          restored = parsed;
        }
      }
    } catch {
      // ignore parse errors
    }
    if (restored) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time hydration of persisted form state
      setWorkloadLines(restored);
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(workloadLines));
    } catch {
      // ignore storage errors
    }
  }, [workloadLines]);

  async function handleCalculate() {
    setIsCalculating(true);
    try {
      const res = await fetch('/api/reports', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ workload: workloadLines }),
      });

      if (!res.ok) {
        const err = await res.json();
        alert(`Error: ${err.error}`);
        return;
      }

      const data = await res.json();
      setCostBreakdown(data.costBreakdown);
      setReportId(data.reportId);
      setAppState('results');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      alert('Failed to calculate costs. Please try again.');
    } finally {
      setIsCalculating(false);
    }
  }

  function handleEditWorkload() {
    setAppState('input');
    setShowLeadCapture(false);
  }

  function handleIntakeParsed(lines: WorkloadLine[]) {
    setWorkloadLines(lines);
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="border-b border-slate-800 sticky top-0 z-50 bg-slate-950/90 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <span className="text-2xl" aria-hidden>⚡</span>
            <span className="text-white">Token<span className="text-indigo-400">Wise</span></span>
          </Link>
          <nav className="flex items-center gap-4 text-sm text-slate-400">
            {appState === 'results' && (
              <button
                onClick={handleEditWorkload}
                className="text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                ← Edit workload
              </button>
            )}
            {reportId && (
              <a
                href={`/report/${reportId}`}
                className="text-slate-400 hover:text-slate-300 transition-colors"
                target="_blank"
                rel="noopener noreferrer"
              >
                Share report ↗
              </a>
            )}
          </nav>
        </div>
      </header>

      <main>
        {appState === 'input' ? (
          <div className="max-w-4xl mx-auto px-4 py-10">
            {/* Hero */}
            <div className="text-center mb-10">
              <h1 className="text-4xl sm:text-5xl font-extrabold text-white mb-4 leading-tight">
                How much is your LLM bill<br />
                <span className="text-indigo-400">costing you unnecessarily?</span>
              </h1>
              <p className="text-slate-400 text-lg max-w-2xl mx-auto">
                Describe your workload. Get an instant breakdown of what you spend today,
                which models would do the same job cheaper, and your total annual savings.
              </p>
            </div>

            {/* AI Intake */}
            <IntakeBox onParsed={handleIntakeParsed} />

            {/* Manual Form */}
            <WorkloadForm
              lines={workloadLines}
              onChange={setWorkloadLines}
            />

            {/* Calculate Button */}
            <div className="mt-8 text-center">
              <button
                onClick={handleCalculate}
                disabled={isCalculating || workloadLines.length === 0}
                className="bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold text-lg px-10 py-4 rounded-xl transition-colors shadow-lg shadow-indigo-500/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                aria-label="Calculate LLM costs"
              >
                {isCalculating ? (
                  <span className="flex items-center gap-2">
                    <span className="animate-spin">⏳</span> Calculating…
                  </span>
                ) : (
                  'Calculate my savings →'
                )}
              </button>
              <p className="text-slate-500 text-sm mt-3">
                Free · No login required · Results in seconds
              </p>
            </div>
          </div>
        ) : (
          <>
            {costBreakdown && (
              <ResultsPage
                costBreakdown={costBreakdown}
                reportId={reportId ?? ''}
                onShowLeadCapture={() => setShowLeadCapture(true)}
                onEdit={handleEditWorkload}
              />
            )}
            {showLeadCapture && reportId && costBreakdown && !leadSubmitted && (
              <div className="max-w-4xl mx-auto px-4 pb-16">
                <LeadCapture
                  reportId={reportId}
                  monthlySavings={
                    costBreakdown.currentMonthlyCost - costBreakdown.optimisedMonthlyCost
                  }
                  onSubmitted={() => setLeadSubmitted(true)}
                />
              </div>
            )}
          </>
        )}
      </main>

      <footer className="border-t border-slate-800 mt-20 py-8 text-center text-slate-500 text-sm">
        <p>
          TokenWise · Built for{' '}
          <a href="#" className="text-indigo-400 hover:underline">
            Meterline
          </a>{' '}
          · Prices verified December 2026
        </p>
        <p className="mt-1 text-slate-600">
          Savings estimates are based on published API pricing. Actual savings depend on your implementation.
        </p>
      </footer>
    </div>
  );
}
