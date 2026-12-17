/**
 * POST /api/leads
 *
 * Stores a lead and sends a transactional confirmation email via Resend.
 * Rate limited: 3 leads per IP per hour (in-memory).
 * Input validated and sanitised.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const LeadSchema = z.object({
  email: z.string().email().max(254),
  companyName: z.string().max(100).optional(),
  role: z.string().max(100).optional(),
  monthlySpendBand: z.enum(['<$100', '$100–$1k', '$1k–$10k', '$10k–$100k', '$100k+']).optional(),
  reportId: z.string().min(1).max(20),
});

// In-memory rate limiter: IP → { count, resetAt }
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + 60 * 60 * 1000 }); // 1 hour window
    return true;
  }
  if (entry.count >= 3) return false;
  entry.count++;
  return true;
}

// In-memory leads store (replace with Supabase in production)
const leadsStore: Array<{
  email: string;
  companyName?: string;
  role?: string;
  monthlySpendBand?: string;
  reportId: string;
  createdAt: string;
}> = [];

async function saveLeadToDb(lead: {
  email: string;
  companyName?: string;
  role?: string;
  monthlySpendBand?: string;
  reportId: string;
  createdAt: string;
}): Promise<void> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  leadsStore.push(lead); // always save in memory as backup

  if (supabaseUrl && supabaseKey) {
    const { createClient } = await import('@supabase/supabase-js');
    const supabase = createClient(supabaseUrl, supabaseKey);
    await supabase.from('leads').insert({
      email: lead.email,
      company_name: lead.companyName,
      role: lead.role,
      monthly_spend_band: lead.monthlySpendBand,
      report_id: lead.reportId,
      created_at: lead.createdAt,
    });
  }
}

async function sendConfirmationEmail(
  email: string,
  reportId: string
): Promise<void> {
  const resendKey = process.env.RESEND_API_KEY;
  if (!resendKey) {
    console.warn('RESEND_API_KEY not set — skipping email');
    return;
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://tokenwise.app';
  const reportUrl = `${appUrl}/report/${reportId}`;

  const { Resend } = await import('resend');
  const resend = new Resend(resendKey);

  await resend.emails.send({
    from: 'TokenWise <hello@tokenwise.app>',
    to: email,
    subject: 'Your LLM cost report is ready',
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto;">
        <h1 style="color: #0f172a;">Your report is saved</h1>
        <p>Here's the link to your LLM cost optimisation report:</p>
        <a href="${reportUrl}" style="display:inline-block;background:#6366f1;color:white;padding:12px 24px;border-radius:6px;text-decoration:none;font-weight:600;">
          View your report →
        </a>
        <p style="margin-top:24px;color:#64748b;font-size:14px;">
          This report shows your current LLM spend, potential savings, and model recommendations.
          Share the link with your team.
        </p>
        <hr style="border:none;border-top:1px solid #e2e8f0;margin:24px 0;" />
        <p style="color:#94a3b8;font-size:12px;">
          Sent by <a href="${appUrl}">TokenWise</a> · 
          <a href="${appUrl}/unsubscribe">Unsubscribe</a>
        </p>
      </div>
    `,
  });
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown';

  if (!checkRateLimit(ip)) {
    return NextResponse.json(
      { error: 'Too many requests. Please wait before submitting again.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = LeadSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues.map((e: { message: string }) => e.message).join(', ') },
      { status: 400 }
    );
  }

  const lead = {
    ...parsed.data,
    createdAt: new Date().toISOString(),
  };

  await saveLeadToDb(lead);

  // Send confirmation email (non-blocking — don't fail the request if it errors)
  sendConfirmationEmail(lead.email, lead.reportId).catch((err) =>
    console.error('Email send failed:', err)
  );

  return NextResponse.json({ success: true }, { status: 201 });
}
