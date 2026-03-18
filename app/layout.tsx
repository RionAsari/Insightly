import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { ThemeToggle } from './components/ThemeToggle';
import { LoadingProvider } from './contexts/LoadingContext';
import { TransitionLoader } from './components/TransitionLoader';
import { Suspense } from 'react';

export const metadata: Metadata = {
  title: 'Insightly — Dark Pool Prediction Market on Somnia',
  description: 'The first privacy-preserving prediction market on Somnia EVM. Fast, secure, and transparent betting with STT collateral. Your position is hidden. The odds are real.',
  keywords: ['prediction market', 'Somnia', 'STT', 'dark pool', 'privacy', 'DeFi', 'EVM'],
  openGraph: {
    title: 'Insightly — Dark Pool Prediction Market',
    description: 'Trade without broadcasting. Commit-reveal prediction market on Somnia EVM.',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link href="https://fonts.googleapis.com/icon?family=Material+Icons+Outlined" rel="stylesheet" />
        <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css" rel="stylesheet" />
      </head>
      <body>
        <LoadingProvider>
          <Suspense fallback={null}>
            <TransitionLoader />
          </Suspense>
          <Providers>
            <Navbar />
            <main>
              {children}
            </main>
            <Footer />
            <ThemeToggle />
          </Providers>
        </LoadingProvider>
      </body>
    </html>
  );
}
