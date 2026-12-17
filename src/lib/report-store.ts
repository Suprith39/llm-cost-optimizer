/**
 * Report persistence — shared by the reports API route and the public
 * report page so the page never has to make an HTTP request to itself.
 *
 * Primary store: Supabase (reports table). Fallback: in-memory Map so the
 * app stays fully functional with no backend configured.
 */

import type { Report, WorkloadLine, CostBreakdown } from '@/types';

// The fallback store must survive across separate module graphs (API route vs
// page) and across dev-server hot reloads, so it hangs off globalThis.
const globalAny = globalThis as unknown as {
  __tokenwiseReports?: Map<string, Report>;
};
const memoryStore: Map<string, Report> =
  globalAny.__tokenwiseReports ?? (globalAny.__tokenwiseReports = new Map());

async function getSupabase() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  const { createClient } = await import('@supabase/supabase-js');
  return createClient(url, key);
}

export async function saveReport(report: Report): Promise<void> {
  const supabase = await getSupabase();
  if (supabase) {
    const { error } = await supabase.from('reports').insert({
      id: report.id,
      created_at: report.createdAt,
      workload: report.workload,
      cost_breakdown: report.costBreakdown,
    });
    if (error) {
      console.error('Supabase insert failed, falling back to memory store:', error);
    } else {
      memoryStore.set(report.id, report); // mirror for instant reads
      return;
    }
  }
  memoryStore.set(report.id, report);
}

export async function getReport(id: string): Promise<Report | null> {
  const supabase = await getSupabase();
  if (supabase) {
    const { data, error } = await supabase
      .from('reports')
      .select('*')
      .eq('id', id)
      .single();
    if (!error && data) {
      return {
        id: data.id,
        createdAt: data.created_at,
        workload: data.workload as WorkloadLine[],
        costBreakdown: data.cost_breakdown as CostBreakdown,
      };
    }
    if (error && error.code !== 'PGRST116') {
      console.error('Supabase select failed:', error);
    }
  }
  return memoryStore.get(id) ?? null;
}

/** Public (PII-stripped) DTO served by the API and rendered by /report/[id]. */
export interface PublicReportDto {
  id: string;
  createdAt: string;
  workload: Array<{
    id: string;
    name: string;
    provider: string;
    model: string;
    requestsPerMonth: number;
    taskType: string;
    qualityRequirement: string;
  }>;
  costBreakdown: CostBreakdown;
}

/** Strips email/company name and per-request token detail from a report. */
export function toPublicReport(report: Report): PublicReportDto {
  return {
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
}

export async function getPublicReportById(id: string): Promise<PublicReportDto | null> {
  const report = await getReport(id);
  return report ? toPublicReport(report) : null;
}
