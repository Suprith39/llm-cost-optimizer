'use client';

import { useState } from 'react';
import { nanoid } from 'nanoid';
import type { WorkloadLine } from '@/types';
import { MODELS_BY_PROVIDER } from '@/lib/pricing-data';

interface Props {
  onParsed: (lines: WorkloadLine[]) => void;
}

const EXAMPLES = [
  'We run a support bot on GPT-4 class models, about 40k chats a month, long system prompt, and a nightly summarisation job for 200k tickets.',
  'Our classification pipeline uses Claude on 500k requests/month with short prompts. Quality is flexible.',
  'We have a code review assistant on GPT-4o (100k requests/month) and a cheap RAG lookup (1M requests/month, Mistral).',
];

export function IntakeBox({ onParsed }: Props) {
  const [text, setText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [parsedPreview, setParsedPreview] = useState<WorkloadLine[] | null>(null);
  const [confidence, setConfidence] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  const [isExpanded, setIsExpanded] = useState(false);

  async function handleParse() {
    if (text.trim().length < 10) {
      setError('Please describe your workload in at least 10 characters.');
      return;
    }
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch('/api/intake', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description: text }),
      });

      const data = await res.json();

      if (!res.ok || data.fallback) {
        setError(data.error ?? 'AI parsing failed. Please fill in the form manually.');
        setIsLoading(false);
        return;
      }

      // Convert parsed lines to WorkloadLine objects
      const lines: WorkloadLine[] = data.data.lines.map(
        (l: {
          name: string;
          provider: WorkloadLine['provider'];
          model: string;
          requestsPerMonth: number;
          avgInputTokens: number;
          avgOutputTokens: number;
          taskType: WorkloadLine['taskType'];
          qualityRequirement: WorkloadLine['qualityRequirement'];
          repeatedPrefixShare: number;
          batchEligibleShare: number;
        }) => {
          // Resolve model id from name
          const providerModels = MODELS_BY_PROVIDER[l.provider] ?? [];
          const matchedModel =
            providerModels.find((m) => m.id === l.model || m.name === l.model) ??
            providerModels[0];

          return {
            id: nanoid(6),
            name: l.name,
            provider: l.provider,
            model: matchedModel?.id ?? l.model,
            requestsPerMonth: l.requestsPerMonth,
            avgInputTokens: l.avgInputTokens,
            avgOutputTokens: l.avgOutputTokens,
            taskType: l.taskType,
            qualityRequirement: l.qualityRequirement,
            repeatedPrefixShare: l.repeatedPrefixShare,
            batchEligibleShare: l.batchEligibleShare,
          } satisfies WorkloadLine;
        }
      );

      setParsedPreview(lines);
      setConfidence(data.data.confidence);
      setNotes(data.data.notes);
    } catch {
      setError('Could not reach the AI service. Please fill in the form manually.');
    } finally {
      setIsLoading(false);
    }
  }

  function handleAcceptParsed() {
    if (parsedPreview) {
      onParsed(parsedPreview);
      setParsedPreview(null);
      setText('');
    }
  }

  function handleDismiss() {
    setParsedPreview(null);
    setError(null);
  }

  return (
    <div className="bg-gradient-to-br from-indigo-950/40 to-slate-900 border border-indigo-800/40 rounded-xl p-5 mb-2">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between text-left"
        aria-expanded={isExpanded}
      >
        <div className="flex items-center gap-3">
          <span className="bg-indigo-500/20 text-indigo-400 p-2 rounded-lg text-lg" aria-hidden>
            ✨
          </span>
          <div>
            <h2 className="font-semibold text-white text-sm">
              Describe your workload in plain English
            </h2>
            <p className="text-slate-400 text-xs mt-0.5">
              AI will extract the structured fields — you review before anything is calculated
            </p>
          </div>
        </div>
        <span className="text-slate-500 text-sm">{isExpanded ? '▲' : '▼'}</span>
      </button>

      {isExpanded && (
        <div className="mt-4 space-y-3">
          <textarea
            value={text}
            onChange={(e) => {
              setText(e.target.value.slice(0, 2000));
              setError(null);
            }}
            placeholder={EXAMPLES[0]}
            rows={4}
            maxLength={2000}
            className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-sm text-white placeholder-slate-500 focus:border-indigo-400 focus:outline-none resize-none"
            aria-label="Workload description in plain English"
          />

          <div className="flex items-center justify-between">
            <span className="text-slate-600 text-xs">{text.length}/2000</span>
            <div className="flex gap-2">
              <button
                onClick={() => setText(EXAMPLES[Math.floor(Math.random() * EXAMPLES.length)])}
                className="text-xs text-slate-500 hover:text-slate-300 transition-colors"
              >
                Try example
              </button>
              <button
                onClick={handleParse}
                disabled={isLoading || text.length < 10}
                className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium px-4 py-2 rounded-lg transition-colors"
              >
                {isLoading ? (
                  <span className="flex items-center gap-1">
                    <span className="animate-spin text-xs">⏳</span> Parsing…
                  </span>
                ) : (
                  'Extract fields →'
                )}
              </button>
            </div>
          </div>

          {/* Error state */}
          {error && (
            <div
              role="alert"
              className="bg-red-500/10 border border-red-500/30 rounded-lg px-4 py-3 text-sm text-red-400"
            >
              <strong>AI intake failed:</strong> {error}
              <p className="mt-1 text-xs text-red-500/80">
                The manual form below works without AI — please fill it in directly.
              </p>
            </div>
          )}

          {/* Preview of parsed results */}
          {parsedPreview && (
            <div className="bg-slate-800 border border-slate-600 rounded-lg p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-medium text-white text-sm">
                  Review extracted workloads
                  {confidence && (
                    <span
                      className={`ml-2 text-xs px-2 py-0.5 rounded-full ${
                        confidence === 'high'
                          ? 'bg-green-500/20 text-green-400'
                          : confidence === 'medium'
                          ? 'bg-yellow-500/20 text-yellow-400'
                          : 'bg-red-500/20 text-red-400'
                      }`}
                    >
                      {confidence} confidence
                    </span>
                  )}
                </h3>
                <button
                  onClick={handleDismiss}
                  className="text-slate-500 hover:text-slate-300 text-xs"
                >
                  ✕ Dismiss
                </button>
              </div>

              {notes && (
                <p className="text-slate-400 text-xs italic border-l-2 border-indigo-500/40 pl-3">
                  {notes}
                </p>
              )}

              <div className="space-y-2">
                {parsedPreview.map((line) => (
                  <div
                    key={line.id}
                    className="bg-slate-900 rounded-lg px-3 py-2 text-xs text-slate-300 flex flex-wrap gap-x-4 gap-y-1"
                  >
                    <span className="font-medium text-white">{line.name}</span>
                    <span>
                      {line.provider} / {line.model}
                    </span>
                    <span>{line.requestsPerMonth.toLocaleString()} req/mo</span>
                    <span>
                      {line.avgInputTokens}↑ / {line.avgOutputTokens}↓ tokens
                    </span>
                    <span>{line.taskType}</span>
                    <span className="text-indigo-400">{line.qualityRequirement}</span>
                  </div>
                ))}
              </div>

              <p className="text-slate-500 text-xs">
                * Fields marked as inferred will be pre-filled — you can edit them in the form below.
              </p>

              <div className="flex gap-3">
                <button
                  onClick={handleAcceptParsed}
                  className="flex-1 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium py-2 rounded-lg transition-colors"
                >
                  Use these values →
                </button>
                <button
                  onClick={handleDismiss}
                  className="text-slate-400 hover:text-slate-200 text-sm px-4 py-2"
                >
                  Fill manually
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
