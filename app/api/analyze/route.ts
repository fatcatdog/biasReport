import { NextRequest, NextResponse } from 'next/server';
import { getReportByUrl, saveReport, generateId } from '@/lib/db';
import { fetchArticleContent } from '@/lib/scraper';
import { analyzeWithClaude } from '@/lib/claude';
import { analyzeWithXAI } from '@/lib/xai';

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json();

    if (!url) {
      return NextResponse.json(
        { error: 'URL is required' },
        { status: 400 }
      );
    }

    // Validate URL format
    try {
      new URL(url);
    } catch {
      return NextResponse.json(
        { error: 'Invalid URL format' },
        { status: 400 }
      );
    }

    // Check if URL already analyzed
    const existingReport = getReportByUrl(url);
    if (existingReport) {
      return NextResponse.json({ id: existingReport.id, cached: true });
    }

    // Fetch article content
    let articleData: { content: string; title: string | null; author: string | null };
    try {
      articleData = await fetchArticleContent(url);
    } catch (err) {
      return NextResponse.json(
        { error: `Failed to fetch article: ${err instanceof Error ? err.message : 'Unknown error'}` },
        { status: 400 }
      );
    }

    if (!articleData.content || articleData.content.length < 100) {
      return NextResponse.json(
        { error: 'Could not extract sufficient content from the URL' },
        { status: 400 }
      );
    }

    // Analyze with both LLMs in parallel
    const [claudeResult, xaiResult] = await Promise.allSettled([
      analyzeWithClaude(articleData.content),
      analyzeWithXAI(articleData.content),
    ]);

    const claudeResponse = claudeResult.status === 'fulfilled'
      ? claudeResult.value
      : `Error: ${claudeResult.reason}`;

    const xaiResponse = xaiResult.status === 'fulfilled'
      ? xaiResult.value
      : `Error: ${xaiResult.reason}`;

    // Save report to database
    const report = saveReport({
      id: generateId(),
      url,
      article_content: articleData.content,
      article_title: articleData.title,
      article_author: articleData.author,
      claude_response: claudeResponse,
      xai_response: xaiResponse,
    });

    return NextResponse.json({ id: report.id, cached: false });
  } catch (err) {
    console.error('Analysis error:', err);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
