'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const loadingSteps = [
  'Fetching article content...',
  'Analyzing with Claude...',
  'Analyzing with Grok...',
  'Generating bias report...',
];

export default function UrlForm() {
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState('');
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      setLoadingStep(0);
      return;
    }

    const interval = setInterval(() => {
      setLoadingStep((prev) => (prev + 1) % loadingSteps.length);
    }, 2500);

    return () => clearInterval(interval);
  }, [loading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setLoadingStep(0);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to analyze URL');
      }

      router.push(`/report/${data.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <>
        {/* Full-screen loading overlay */}
        <div className="fixed inset-0 bg-[#212121] z-50 flex flex-col items-center justify-center px-4">
          <div className="text-center max-w-md">
            {/* Spinner */}
            <div className="mb-8">
              <svg className="w-16 h-16 animate-spin mx-auto text-[#10a37f]" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
              </svg>
            </div>

            {/* Current step */}
            <h2 className="text-2xl font-semibold text-[#ececec] mb-3">
              {loadingSteps[loadingStep]}
            </h2>

            {/* URL being analyzed */}
            <p className="text-sm text-[#8e8e8e] mb-8 truncate">
              {url}
            </p>

            {/* Progress dots */}
            <div className="flex justify-center gap-2 mb-6">
              {loadingSteps.map((_, i) => (
                <div
                  key={i}
                  className={`w-3 h-3 rounded-full transition-colors ${
                    i <= loadingStep ? 'bg-[#10a37f]' : 'bg-[#424242]'
                  }`}
                />
              ))}
            </div>

            {/* Step labels */}
            <div className="flex justify-between text-xs text-[#6b6b6b] px-1">
              <span>Fetch</span>
              <span>Claude</span>
              <span>Grok</span>
              <span>Done</span>
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="w-full">
      <div className="relative">
        <div className="flex items-center bg-[#2f2f2f] rounded-3xl border border-[#424242] focus-within:border-[#6b6b6b] transition-colors">
          <input
            type="url"
            id="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Paste article URL here..."
            required
            disabled={loading}
            className="flex-1 bg-transparent px-6 py-4 text-[#ececec] placeholder-[#8e8e8e] outline-none text-base disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={loading || !url}
            className="m-2 p-3 bg-[#ececec] hover:bg-white text-[#212121] rounded-full disabled:opacity-30 disabled:cursor-not-allowed transition-all"
            aria-label="Analyze"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
            </svg>
          </button>
        </div>

        {error && (
          <p className="absolute left-0 -bottom-8 text-red-400 text-sm px-6">{error}</p>
        )}
      </div>
    </form>
  );
}
