import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PublicReportView } from './PublicReportView';

// This route is dynamic — reports are created at runtime, not build time
export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

type PublicReport = {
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
};

async function getReport(id: string): Promise<PublicReport | null> {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000';
  try {
    const res = await fetch(`${appUrl}/api/reports?id=${encodeURIComponent(id)}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    return res.json();
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const report = await getReport(id);
  if (!report) {
    return { title: 'Report not found — TokenWise' };
  }

  const savings = report.costBreakdown.currentMonthlyCost - report.costBreakdown.optimisedMonthlyCost;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? 'https://tokenwise.app';

  const ogImageUrl = `${appUrl}/api/og?id=${id}&savings=${savings.toFixed(0)}&monthly=${report.costBreakdown.currentMonthlyCost.toFixed(0)}`;

  const title = `Save $${Math.round(savings)}/month on LLM costs — TokenWise`;
  const description = `This workload could be optimised from $${Math.round(report.costBreakdown.currentMonthlyCost)}/mo to $${Math.round(report.costBreakdown.optimisedMonthlyCost)}/mo. See the full breakdown.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      images: [{ url: ogImageUrl, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImageUrl],
    },
  };
}

export default async function ReportPage({ params }: Props) {
  const { id } = await params;
  const report = await getReport(id);
  if (!report) {
    notFound();
  }

  return <PublicReportView report={report} />;
}
