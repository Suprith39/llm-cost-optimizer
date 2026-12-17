'use client';

import { nanoid } from 'nanoid';
import type { WorkloadLine, Provider, TaskType, QualityRequirement } from '@/types';
import { PROVIDER_DISPLAY_NAMES, MODELS_BY_PROVIDER } from '@/lib/pricing-data';

interface Props {
  lines: WorkloadLine[];
  onChange: (lines: WorkloadLine[]) => void;
}

const TASK_TYPE_OPTIONS: { value: TaskType; label: string }[] = [
  { value: 'chat', label: 'Chat / Conversation' },
  { value: 'classification', label: 'Classification / Extraction' },
  { value: 'summarisation', label: 'Summarisation' },
  { value: 'code', label: 'Code Generation' },
  { value: 'rag', label: 'RAG / Q&A' },
  { value: 'agentic', label: 'Agentic / Multi-step' },
];

const QUALITY_OPTIONS: { value: QualityRequirement; label: string; description: string }[] = [
  { value: 'frontier', label: 'Must stay frontier', description: 'Only the best models' },
  { value: 'good-enough', label: 'Good enough is fine', description: 'Quality + cost balance' },
  { value: 'cheapest', label: 'Cheapest that works', description: 'Minimise cost' },
];

const PROVIDERS = Object.entries(PROVIDER_DISPLAY_NAMES) as [Provider, string][];

function WorkloadLineRow({
  line,
  index,
  onChange,
  onRemove,
  canRemove,
}: {
  line: WorkloadLine;
  index: number;
  onChange: (line: WorkloadLine) => void;
  onRemove: () => void;
  canRemove: boolean;
}) {
  const models = MODELS_BY_PROVIDER[line.provider] ?? [];

  function update<K extends keyof WorkloadLine>(key: K, value: WorkloadLine[K]) {
    onChange({ ...line, [key]: value });
  }

  function handleProviderChange(provider: Provider) {
    const firstModel = MODELS_BY_PROVIDER[provider]?.[0];
    onChange({ ...line, provider, model: firstModel?.id ?? '' });
  }

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="bg-indigo-500/20 text-indigo-400 text-xs font-mono px-2 py-1 rounded">
            #{index + 1}
          </span>
          <input
            type="text"
            value={line.name}
            onChange={(e) => update('name', e.target.value)}
            placeholder="Workload name (e.g. Support chatbot)"
            className="bg-transparent text-white font-medium border-b border-slate-600 focus:border-indigo-400 outline-none pb-1 w-48 text-sm"
            aria-label={`Workload ${index + 1} name`}
          />
        </div>
        {canRemove && (
          <button
            onClick={onRemove}
            className="text-slate-500 hover:text-red-400 transition-colors text-sm"
            aria-label={`Remove workload ${index + 1}`}
          >
            ✕ Remove
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Provider */}
        <div className="space-y-1">
          <label className="text-xs text-slate-400 font-medium" htmlFor={`provider-${line.id}`}>
            Provider
          </label>
          <select
            id={`provider-${line.id}`}
            value={line.provider}
            onChange={(e) => handleProviderChange(e.target.value as Provider)}
            className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
          >
            {PROVIDERS.map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
        </div>

        {/* Model */}
        <div className="space-y-1">
          <label className="text-xs text-slate-400 font-medium" htmlFor={`model-${line.id}`}>
            Model
          </label>
          <select
            id={`model-${line.id}`}
            value={line.model}
            onChange={(e) => update('model', e.target.value)}
            className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
          >
            {models.map((m) => (
              <option key={m.id} value={m.id}>
                {m.displayName} ({m.tier})
              </option>
            ))}
          </select>
        </div>

        {/* Requests per month */}
        <div className="space-y-1">
          <label className="text-xs text-slate-400 font-medium" htmlFor={`rpm-${line.id}`}>
            Requests / month
          </label>
          <input
            id={`rpm-${line.id}`}
            type="number"
            min={1}
            value={line.requestsPerMonth}
            onChange={(e) => update('requestsPerMonth', Math.max(1, parseInt(e.target.value) || 1))}
            className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
          />
        </div>

        {/* Task type */}
        <div className="space-y-1">
          <label className="text-xs text-slate-400 font-medium" htmlFor={`task-${line.id}`}>
            Task type
          </label>
          <select
            id={`task-${line.id}`}
            value={line.taskType}
            onChange={(e) => update('taskType', e.target.value as TaskType)}
            className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
          >
            {TASK_TYPE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>{o.label}</option>
            ))}
          </select>
        </div>

        {/* Input tokens */}
        <div className="space-y-1">
          <label className="text-xs text-slate-400 font-medium" htmlFor={`input-${line.id}`}>
            Avg input tokens / request
          </label>
          <input
            id={`input-${line.id}`}
            type="number"
            min={1}
            value={line.avgInputTokens}
            onChange={(e) => update('avgInputTokens', Math.max(1, parseInt(e.target.value) || 1))}
            className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
          />
        </div>

        {/* Output tokens */}
        <div className="space-y-1">
          <label className="text-xs text-slate-400 font-medium" htmlFor={`output-${line.id}`}>
            Avg output tokens / request
          </label>
          <input
            id={`output-${line.id}`}
            type="number"
            min={1}
            value={line.avgOutputTokens}
            onChange={(e) => update('avgOutputTokens', Math.max(1, parseInt(e.target.value) || 1))}
            className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Quality requirement */}
      <div className="space-y-2">
        <span className="text-xs text-slate-400 font-medium">Quality requirement</span>
        <div className="flex gap-3 flex-wrap">
          {QUALITY_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => update('qualityRequirement', opt.value)}
              className={`flex-1 min-w-[120px] px-3 py-2 rounded-lg border text-sm text-left transition-colors ${
                line.qualityRequirement === opt.value
                  ? 'border-indigo-500 bg-indigo-500/10 text-white'
                  : 'border-slate-700 text-slate-400 hover:border-slate-500'
              }`}
              aria-pressed={line.qualityRequirement === opt.value}
            >
              <div className="font-medium text-xs">{opt.label}</div>
              <div className="text-slate-500 text-xs mt-0.5">{opt.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Sliders */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <label className="text-xs text-slate-400 font-medium" htmlFor={`prefix-${line.id}`}>
            Repeated prefix share:{' '}
            <span className="text-white">{Math.round(line.repeatedPrefixShare * 100)}%</span>
          </label>
          <input
            id={`prefix-${line.id}`}
            type="range"
            min={0}
            max={100}
            step={5}
            value={Math.round(line.repeatedPrefixShare * 100)}
            onChange={(e) => update('repeatedPrefixShare', parseInt(e.target.value) / 100)}
            className="w-full accent-indigo-500"
            aria-label="Repeated prefix share percentage"
          />
          <p className="text-slate-600 text-xs">
            Fraction of your input that is a repeated system prompt or context (eligible for caching)
          </p>
        </div>

        <div className="space-y-2">
          <label className="text-xs text-slate-400 font-medium" htmlFor={`batch-${line.id}`}>
            Batch-eligible share:{' '}
            <span className="text-white">{Math.round(line.batchEligibleShare * 100)}%</span>
          </label>
          <input
            id={`batch-${line.id}`}
            type="range"
            min={0}
            max={100}
            step={5}
            value={Math.round(line.batchEligibleShare * 100)}
            onChange={(e) => update('batchEligibleShare', parseInt(e.target.value) / 100)}
            className="w-full accent-indigo-500"
            aria-label="Batch eligible share percentage"
          />
          <p className="text-slate-600 text-xs">
            Fraction of requests that can wait up to 24 hours (eligible for batch pricing)
          </p>
        </div>
      </div>
    </div>
  );
}

export function WorkloadForm({ lines, onChange }: Props) {
  function handleLineChange(index: number, updated: WorkloadLine) {
    const next = [...lines];
    next[index] = updated;
    onChange(next);
  }

  function handleAddLine() {
    const newLine: WorkloadLine = {
      id: nanoid(6),
      name: `Workload ${lines.length + 1}`,
      provider: 'openai',
      model: 'gpt-4o-mini',
      requestsPerMonth: 50000,
      avgInputTokens: 300,
      avgOutputTokens: 200,
      taskType: 'classification',
      qualityRequirement: 'good-enough',
      repeatedPrefixShare: 0.0,
      batchEligibleShare: 0.0,
    };
    onChange([...lines, newLine]);
  }

  function handleRemoveLine(index: number) {
    onChange(lines.filter((_, i) => i !== index));
  }

  return (
    <section aria-label="Workload configuration" className="mt-8 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-white">Configure your workloads</h2>
        <span className="text-slate-500 text-sm">{lines.length} / 10 lines</span>
      </div>

      <div className="space-y-4">
        {lines.map((line, i) => (
          <WorkloadLineRow
            key={line.id}
            line={line}
            index={i}
            onChange={(updated) => handleLineChange(i, updated)}
            onRemove={() => handleRemoveLine(i)}
            canRemove={lines.length > 1}
          />
        ))}
      </div>

      {lines.length < 10 && (
        <button
          onClick={handleAddLine}
          className="w-full border border-dashed border-slate-700 hover:border-indigo-500 text-slate-400 hover:text-indigo-400 py-3 rounded-xl text-sm transition-colors"
          aria-label="Add another workload line"
        >
          + Add another workload
        </button>
      )}
    </section>
  );
}
