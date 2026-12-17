import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'TokenWise — LLM Cost Optimizer',
  description:
    'Find out how much you can save on LLM API costs. Get instant model recommendations, caching and batch pricing savings, and a shareable report.',
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? 'https://tokenwise.app'),
  openGraph: {
    type: 'website',
    title: 'TokenWise — LLM Cost Optimizer',
    description: 'Cut your LLM API bill in minutes. Free, instant, no login required.',
    siteName: 'TokenWise',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'TokenWise — LLM Cost Optimizer',
    description: 'Cut your LLM API bill in minutes. Free, instant, no login required.',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${inter.className} bg-slate-950 text-slate-100 antialiased min-h-screen`}>
        {children}
      </body>
    </html>
  );
}
