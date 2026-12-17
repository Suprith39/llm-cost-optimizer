/**
 * POST /api/reports
 * Creates a new report, stores it in Supabase, returns the report ID.
 *
 * GET /api/reports?id=xxx
 * Returns the public (PII-stripped) version of a report.
 */

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import { calculateCostBreakdown } from '@/lib/cost-engine';
import type { WorkloadLine, Report } from '@/types';

const WorkloadLineSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(100),
  provider: z.enum(['openai', 'anthropic', 'google', 'mistral', 'deepseek', 'groq']),
  model: z.string().min(1).max(100),
  requestsPerMonth: z.number().int().positive(),
  avgInputTokens: z.number().int().positive(),
  avgOutputTokens: z.number().int().positive(),
  taskType: z.enum(['chat', 'classification', 'summarisation', 'code', 'rag', 'agentic']),
  qualityRequirement: z.enum(['frontier', 'good-enough', 'cheapest']),
  repeatedPrefixShare: z.number().min(0).max(1),
  batchEligibleShare: z.number().min(0).max(1),
});

const CreateReportSchema = z.object({
  workload: z.array(WorkloadLineSchema).min(1).max(10),
});

// In-memory store for when Supabase is not configured
// In production, this is replaced by Supabase
const memoryStore = new Map<string, Report>();

async function saveReport(report: Report): Promise<void> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (supabaseUrl && supabaseKey) {
    const { createClient } = await import('@supabase/supabase-js');
    const supabase = createClient(supabaseUrl, supabaseKey);
    const { error } = await supabase.from('reports').insert({
      id: report.id,
      created_at: report.createdAt,
      workload: report.workload,
      cost_breakdown: report.costBreakdown,
    });
    if (error) {
      console.error('Supabase error:', error);
      memoryStore.set(report.id, report);
    }
  } else {
    memoryStore.set(report.id, report);
  }
}

async function getReport(id: string): Promise<Report | null> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (supabaseUrl && supabaseKey) {
    const { createClient } = await import('@supabase/supabase-js');
    const supabase = createClient(supabaseUrl, supabaseKey);
    const { data, error } = await supabase
      .from('reports')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !data) {
      return memoryStore.get(id) ?? null;
    }

    return {
      id: data.id,
      createdAt: data.created_at,
      workload: data.workload,
      costBreakdown: data.cost_breakdown,
    };
  }

  return memoryStore.get(id) ?? null;
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
  }

  const parsed = CreateReportSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues.map((e: { message: string }) => e.message).join(', ') },
      { status: 400 }
    );
  }

  const { workload } = parsed.data;

  let costBreakdown;
  try {
    costBreakdown = calculateCostBreakdown(workload as WorkloadLine[]);
  } catch (err) {
    return NextResponse.json(
      { error: `Cost calculation failed: ${(err as Error).message}` },
      { status: 422 }
    );
  }

  const report: Report = {
    id: nanoid(10),
    createdAt: new Date().toISOString(),
    workload: workload as WorkloadLine[],
    costBreakdown,
  };

  await saveReport(report);

  return NextResponse.json({ reportId: report.id, costBreakdown }, { status: 201 });
}

export async function GET(request: NextRequest) {
  const id = request.nextUrl.searchParams.get('id');
  if (!id) {
    return NextResponse.json({ error: 'Missing id parameter' }, { status: 400 });
  }

  const report = await getReport(id);
  if (!report) {
    return NextResponse.json({ error: 'Report not found' }, { status: 404 });
  }

  // Strip PII for public view
  const publicReport = {
    id: report.id,
    createdAt: report.createdAt,
    workload: report.workload.map((w) => ({
      id: w.id,
      name: w.name,
      provider: w.provider,
      model: w.model,
      requestsPerMonth: w.requestsPerMonth,
      taskType: w.taskType,
      qualityRequirement: w.qualityRequirement,
    })),
    costBreakdown: report.costBreakdown,
  };

  return NextResponse.json(publicReport);
}
