/**
 * GET /api/og?id=REPORT_ID
 *
 * Generates a dynamic Open Graph image showing the savings figure.
 * Uses @vercel/og (Edge Runtime).
 */

import { ImageResponse } from 'next/og';
import { NextRequest } from 'next/server';

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get('id') ?? 'report';
  const savings = request.nextUrl.searchParams.get('savings') ?? '0';
  const monthly = request.nextUrl.searchParams.get('monthly') ?? '0';

  const savingsNum = parseFloat(savings) || 0;
  const monthlyNum = parseFloat(monthly) || 0;
  const pct = monthlyNum > 0 ? Math.round((savingsNum / monthlyNum) * 100) : 0;

  return new ImageResponse(
    (
      <div
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
          width: '1200px',
          height: '630px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: 32 }}>
          <div
            style={{
              background: '#6366f1',
              borderRadius: 12,
              width: 56,
              height: 56,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 28,
              marginRight: 16,
            }}
          >
            ⚡
          </div>
          <span style={{ color: '#e2e8f0', fontSize: 32, fontWeight: 700 }}>
            TokenWise
          </span>
        </div>

        {/* Headline */}
        <div
          style={{
            color: '#f8fafc',
            fontSize: 56,
            fontWeight: 800,
            textAlign: 'center',
            lineHeight: 1.1,
            maxWidth: 900,
          }}
        >
          Save{' '}
          <span style={{ color: '#818cf8' }}>
            ${Math.round(savingsNum).toLocaleString()}
          </span>
          /month on LLM costs
        </div>

        {pct > 0 && (
          <div
            style={{
              color: '#94a3b8',
              fontSize: 28,
              marginTop: 20,
              textAlign: 'center',
            }}
          >
            {pct}% reduction · from $
            {Math.round(monthlyNum).toLocaleString()}/mo to $
            {Math.round(monthlyNum - savingsNum).toLocaleString()}/mo
          </div>
        )}

        {/* CTA */}
        <div
          style={{
            marginTop: 48,
            background: '#6366f1',
            color: 'white',
            borderRadius: 12,
            padding: '16px 40px',
            fontSize: 22,
            fontWeight: 600,
          }}
        >
          Calculate your LLM savings → tokenwise.app
        </div>

        {/* Report reference */}
        <div style={{ color: '#64748b', fontSize: 18, marginTop: 24 }}>
          Report {id}
        </div>
      </div>
    ),
    {
      width: 1200,
      height: 630,
    }
  );
}
