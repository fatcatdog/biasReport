import { notFound } from 'next/navigation';
import { getReportById, incrementAccessCount } from '@/lib/db';
import BiasReport from '@/components/BiasReport';

interface ReportPageProps {
  params: Promise<{ id: string }>;
}

export default async function ReportPage({ params }: ReportPageProps) {
  const { id } = await params;
  const report = getReportById(id);

  if (!report) {
    notFound();
  }

  // Increment access count for this report
  incrementAccessCount(id);

  return <BiasReport report={report} />;
}
