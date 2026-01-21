import UrlForm from '@/components/UrlForm';
import ReportLists from '@/components/ReportLists';

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Main content area */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 pb-32">
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-semibold text-[#ececec] mb-4">
            Bias Report
          </h1>
          <p className="text-lg text-[#b4b4b4] max-w-xl mx-auto">
            Analyze any article for bias using Claude and Grok
          </p>
        </div>
        <div className="w-full max-w-3xl mx-auto">
          <ReportLists />
        </div>
      </div>

      {/* Fixed bottom input area */}
      <div className="fixed bottom-0 left-0 right-0 bg-gradient-to-t from-[#212121] via-[#212121] to-transparent pt-8 pb-6">
        <div className="max-w-3xl mx-auto px-4">
          <UrlForm />
          <p className="text-center text-xs text-[#8e8e8e] mt-4">
            Enter a URL to get bias analysis from multiple AI perspectives
          </p>
        </div>
      </div>
    </div>
  );
}
