import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PublicReportView } from './PublicReportView';
import { getPublicReportById, type PublicReportDto } from '@/lib/report-store';

// This route is dynamic — reports are created at runtime, not build time
export const dynamic = 'force-dynamic';

interface Props {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const report = await getPublicReportById(id);
  if (!report) {
    return { title: 'Report not found — TokenWise' };
  }

  const savings =
    report.costBreakdown.currentMonthlyCost - report.costBreakdown.optimisedMonthlyCost;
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
  const report: PublicReportDto | null = await getPublicReportById(id);
  if (!report) {
    notFound();
  }

  return <PublicReportView report={report} />;
}
