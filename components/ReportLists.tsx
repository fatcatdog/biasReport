'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface ReportItem {
  id: string;
  article_title: string | null;
  article_author: string | null;
  access_count: number;
  created_at: string;
}

interface ReportsData {
  recent: ReportItem[];
  popular: ReportItem[];
}

function truncateTitle(title: string, maxLength: number = 40): string {
  if (title.length <= maxLength) return title;
  return title.substring(0, maxLength) + '...';
}

function formatReportItem(report: ReportItem): string {
  const author = report.article_author || 'Unknown';
  const title = report.article_title || 'Untitled';
  return `${author}: ${truncateTitle(title)}`;
}

function formatDate(dateString: string): string {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export default function ReportLists() {
  const [data, setData] = useState<ReportsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/reports')
      .then((res) => res.json())
      .then((data) => {
        setData(data);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
        <div className="text-[#8e8e8e] text-sm">Loading reports...</div>
      </div>
    );
  }

  if (!data || (data.recent.length === 0 && data.popular.length === 0)) {
    return null;
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
      {data.recent.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-[#b4b4b4] mb-3">Recent Reports</h3>
          <ul className="space-y-2">
            {data.recent.map((report) => (
              <li key={report.id} className="flex items-center gap-3">
                <Link
                  href={`/report/${report.id}`}
                  className="text-sm text-[#8e8e8e] hover:text-[#ececec] transition-colors truncate flex-1"
                >
                  {formatReportItem(report)}
                </Link>
                <span className="text-xs text-[#6b6b6b] whitespace-nowrap">
                  {formatDate(report.created_at)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
      {data.popular.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-[#b4b4b4] mb-3">Most Accessed</h3>
          <ul className="space-y-2">
            {data.popular.map((report) => (
              <li key={report.id} className="flex items-center gap-3">
                <Link
                  href={`/report/${report.id}`}
                  className="text-sm text-[#8e8e8e] hover:text-[#ececec] transition-colors truncate flex-1"
                >
                  {formatReportItem(report)}
                </Link>
                <span className="text-xs text-[#6b6b6b] whitespace-nowrap">
                  {report.access_count} {report.access_count === 1 ? 'view' : 'views'}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
