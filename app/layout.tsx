import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Bias Report',
  description: 'Analyze articles for potential bias using multiple AI models',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen">
        {children}
      </body>
    </html>
  );
}
