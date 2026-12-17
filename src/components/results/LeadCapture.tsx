'use client';

import { useState } from 'react';
import { formatCurrency } from '@/lib/utils';

interface Props {
  reportId: string;
  monthlySavings: number;
  onSubmitted: () => void;
}

const SPEND_BANDS = ['<$100', '$100–$1k', '$1k–$10k', '$10k–$100k', '$100k+'];

export function LeadCapture({ reportId, monthlySavings, onSubmitted }: Props) {
  const [email, setEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [role, setRole] = useState('');
  const [spendBand, setSpendBand] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isHighSavings = monthlySavings > 1000;
  const isLowSavings = monthlySavings < 50;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          companyName: companyName || undefined,
          role: role || undefined,
          monthlySpendBand: spendBand || undefined,
          reportId,
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error ?? 'Something went wrong. Please try again.');
        return;
      }

      onSubmitted();
    } catch {
      setError('Could not submit. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="bg-gradient-to-br from-indigo-950/60 to-slate-900 border border-indigo-700/40 rounded-2xl p-8">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-6">
          <div className="text-4xl mb-3" aria-hidden>📧</div>
          <h2 className="text-xl font-bold text-white">
            {isHighSavings
              ? 'You qualify for a free Meterline savings call'
              : isLowSavings
                ? 'Tell me when prices drop for my stack'
                : 'Save your report'}
          </h2>
          <p className="text-slate-400 text-sm mt-2">
            {isHighSavings ? (
              <>
                At{' '}
                <strong className="text-indigo-300">
                  {formatCurrency(monthlySavings)}/month in potential savings
                </strong>
                , Meterline can help you capture a large share of this automatically.
                Enter your email and we&apos;ll send the report plus a calendar link.
              </>
            ) : isLowSavings ? (
              <>
                Your setup is already efficient — we won&apos;t pretend otherwise. Leave your
                email and we&apos;ll notify you if a provider price change makes your stack
                cheaper. One email, only if something actually changes.
              </>
            ) : (
              'Enter your email to receive a link to this report. No spam, one email only.'
            )}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="lead-email"
              className="text-sm text-slate-300 font-medium block mb-1"
            >
              Work email *
            </label>
            <input
              id="lead-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full bg-slate-800 border border-slate-600 rounded-lg px-4 py-3 text-white placeholder-slate-500 focus:border-indigo-400 focus:outline-none text-sm"
              aria-required="true"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="lead-company"
                className="text-sm text-slate-400 block mb-1"
              >
                Company (optional)
              </label>
              <input
                id="lead-company"
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value.slice(0, 100))}
                placeholder="Acme Inc"
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:border-indigo-400 focus:outline-none text-sm"
              />
            </div>
            <div>
              <label
                htmlFor="lead-role"
                className="text-sm text-slate-400 block mb-1"
              >
                Role (optional)
              </label>
              <input
                id="lead-role"
                type="text"
                value={role}
                onChange={(e) => setRole(e.target.value.slice(0, 100))}
                placeholder="Engineer"
                className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-white placeholder-slate-500 focus:border-indigo-400 focus:outline-none text-sm"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="lead-spend"
              className="text-sm text-slate-400 block mb-1"
            >
              Current monthly LLM spend (optional)
            </label>
            <select
              id="lead-spend"
              value={spendBand}
              onChange={(e) => setSpendBand(e.target.value)}
              className="w-full bg-slate-800 border border-slate-600 rounded-lg px-3 py-2 text-sm text-white focus:border-indigo-400 focus:outline-none"
            >
              <option value="">Select range</option>
              {SPEND_BANDS.map((b) => (
                <option key={b} value={b}>
                  {b}/month
                </option>
              ))}
            </select>
          </div>

          {error && (
            <p role="alert" className="text-red-400 text-sm">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white font-semibold py-3 rounded-xl text-sm transition-colors"
          >
            {isSubmitting ? 'Sending…' : isHighSavings ? 'Send report + book a call →' : isLowSavings ? 'Notify me about price drops →' : 'Send me the report →'}
          </button>

          <p className="text-xs text-slate-600 text-center">
            One transactional email only. No marketing lists.
            Your email is not shown in the shared report URL.
          </p>
        </form>
      </div>
    </div>
  );
}
