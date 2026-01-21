import { NextResponse } from 'next/server';
import { getRecentReports, getMostAccessedReports } from '@/lib/db';

export async function GET() {
  const recent = getRecentReports(5);
  const popular = getMostAccessedReports(5);

  return NextResponse.json({ recent, popular });
}
