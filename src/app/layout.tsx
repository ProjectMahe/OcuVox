import type { Metadata } from 'next';
import './globals.css';
import { cn } from '@/lib/utils';
import { AppStateProvider } from '@/context/StateContext';
import { Toaster } from '@/components/ui/toaster';
import { Header } from '@/components/layout/Header';

export const metadata: Metadata = {
  title: 'OcuVox Analyzer',
  description: 'An AI-powered tool for analyzing eye and voice health.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className={cn('min-h-screen bg-background font-body antialiased')}>
        <AppStateProvider>
          <div className="relative flex min-h-dvh flex-col">
            <Header />
            <main className="flex-1">{children}</main>
          </div>
          <Toaster />
        </AppStateProvider>
      </body>
    </html>
  );
}
