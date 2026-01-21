'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import type { Report } from '@/lib/db';

interface BiasReportProps {
  report: Report;
}

interface ParsedSection {
  title: string;
  content: string;
}

const sectionTitles = [
  'Political Leaning',
  'Thesis Summary',
  'Narrative Alignment',
  'Evidence Quality',
  'Author/Source Credibility',
  'Author Political Leaning',
];

function parseResponse(response: string | null): ParsedSection[] {
  if (!response) return [];

  const sections: ParsedSection[] = [];

  for (const title of sectionTitles) {
    // Match patterns like "1. **Political Leaning**:" or "**Political Leaning**:" or "Political Leaning:"
    const regex = new RegExp(
      `(?:\\d+\\.\\s*)?\\*{0,2}${title}\\*{0,2}[:\\s]*([\\s\\S]*?)(?=(?:\\d+\\.\\s*)?\\*{0,2}(?:${sectionTitles.join('|')})\\*{0,2}[:\\s]|$)`,
      'i'
    );
    const match = response.match(regex);
    if (match && match[1]) {
      sections.push({
        title,
        content: match[1].trim(),
      });
    }
  }

  return sections;
}

export default function BiasReport({ report }: BiasReportProps) {
  const [copied, setCopied] = useState(false);
  const [shareUrl, setShareUrl] = useState('');

  const claudeSections = parseResponse(report.claude_response);
  const grokSections = parseResponse(report.xai_response);

  useEffect(() => {
    setShareUrl(window.location.href);
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between flex-wrap gap-4 mb-4">
            <Link href="/" className="text-3xl font-semibold text-[#ececec] hover:text-white transition-colors">
              Bias Report
            </Link>
            <a
              href="/"
              className="px-4 py-2 text-sm text-[#b4b4b4] hover:text-[#ececec] border border-[#424242] hover:border-[#6b6b6b] rounded-lg transition-colors"
            >
              Analyze Another
            </a>
          </div>

          {/* Share URL Box */}
          <div className="bg-[#2f2f2f] rounded-xl p-4 mb-4">
            <div className="flex items-center justify-between gap-4">
              <div className="flex-1 min-w-0">
                <p className="text-xs text-[#8e8e8e] mb-1">Share this report</p>
                <p className="text-sm text-[#b4b4b4] truncate font-mono">
                  {shareUrl}
                </p>
              </div>
              <button
                onClick={copyToClipboard}
                className="flex items-center gap-2 px-4 py-2 bg-[#424242] hover:bg-[#525252] text-[#ececec] rounded-lg text-sm font-medium transition-colors whitespace-nowrap"
              >
                {copied ? (
                  <>
                    <svg className="w-4 h-4 text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    Copied!
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                    Copy Link
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Article Info */}
          <div className="text-sm">
            <p className="text-[#b4b4b4] mb-1">
              <span className="text-[#8e8e8e]">Analyzed:</span>{' '}
              <a
                href={report.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#10a37f] hover:underline break-all"
              >
                {report.url}
              </a>
            </p>
            <p className="text-[#8e8e8e]">
              {formatDate(report.created_at)}
            </p>
          </div>
        </div>

        {/* AI Headers */}
        <div className="grid md:grid-cols-2 gap-6 mb-6">
          {/* Claude Header */}
          <div className="flex items-center gap-3 p-4 bg-[#2f2f2f] rounded-xl border border-[#424242]">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-orange-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-lg">C</span>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[#ececec]">Claude</h2>
              <p className="text-xs text-[#8e8e8e]">Anthropic</p>
            </div>
          </div>

          {/* Grok Header */}
          <div className="flex items-center gap-3 p-4 bg-[#2f2f2f] rounded-xl border border-[#424242]">
            <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center border border-[#424242]">
              <span className="text-white font-bold text-lg">X</span>
            </div>
            <div>
              <h2 className="text-lg font-semibold text-[#ececec]">Grok</h2>
              <p className="text-xs text-[#8e8e8e]">xAI</p>
            </div>
          </div>
        </div>

        {/* Section-by-section comparison */}
        {sectionTitles.map((title) => {
          const claudeSection = claudeSections.find((s) => s.title === title);
          const grokSection = grokSections.find((s) => s.title === title);

          return (
            <div key={title} className="mb-6">
              <h3 className="text-sm font-medium text-[#8e8e8e] mb-3 uppercase tracking-wide text-center">
                {title}
              </h3>
              <div className="grid md:grid-cols-2 gap-6">
                {/* Claude Section */}
                <div className="bg-[#2f2f2f] rounded-xl p-5 border border-[#424242] min-h-[120px]">
                  {claudeSection ? (
                    <p className="text-[#b4b4b4] text-sm leading-relaxed">
                      {claudeSection.content}
                    </p>
                  ) : (
                    <p className="text-[#6b6b6b] italic text-sm">No analysis available</p>
                  )}
                </div>

                {/* Grok Section */}
                <div className="bg-[#2f2f2f] rounded-xl p-5 border border-[#424242] min-h-[120px]">
                  {grokSection ? (
                    <p className="text-[#b4b4b4] text-sm leading-relaxed">
                      {grokSection.content}
                    </p>
                  ) : (
                    <p className="text-[#6b6b6b] italic text-sm">No analysis available</p>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {/* Fallback for unparsed responses */}
        {(claudeSections.length === 0 || grokSections.length === 0) && (
          <div className="mt-8">
            <h3 className="text-sm font-medium text-[#8e8e8e] mb-3 uppercase tracking-wide">
              Full Response
            </h3>
            <div className="grid md:grid-cols-2 gap-6">
              {claudeSections.length === 0 && report.claude_response && (
                <div className="bg-[#2f2f2f] rounded-xl p-5 border border-[#424242]">
                  <p className="text-xs text-[#6b6b6b] mb-2">Claude</p>
                  <p className="text-[#b4b4b4] text-sm leading-relaxed whitespace-pre-wrap">
                    {report.claude_response}
                  </p>
                </div>
              )}
              {grokSections.length === 0 && report.xai_response && (
                <div className="bg-[#2f2f2f] rounded-xl p-5 border border-[#424242]">
                  <p className="text-xs text-[#6b6b6b] mb-2">Grok</p>
                  <p className="text-[#b4b4b4] text-sm leading-relaxed whitespace-pre-wrap">
                    {report.xai_response}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
