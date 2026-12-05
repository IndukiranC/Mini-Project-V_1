import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AppProvider } from '@/context/AppContext';
import { Header } from '@/components/common/Header';

export const metadata: Metadata = {
  title: 'Neuro-Play | AI-Based Cognitive & Memory Companion',
  description: 'Elderly-first cognitive gaming, longitudinal baseline tracking, and family memory assistant.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Neuro-Play',
  },
};

export const viewport: Viewport = {
  themeColor: '#1B4D3E',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="manifest" href="/manifest.json" />
        <link rel="icon" href="/icons/icon-192.svg" type="image/svg+xml" />
      </head>
      <body className="bg-elder-bg text-elder-text min-h-screen flex flex-col antialiased">
        <AppProvider>
          <Header />
          <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 md:p-8 flex flex-col">
            {children}
          </main>
          <script
            dangerouslySetInnerHTML={{
              __html: `
                if ('serviceWorker' in navigator) {
                  window.addEventListener('load', () => {
                    navigator.serviceWorker.register('/sw.js').catch(err => {
                      console.log('SW registration error:', err);
                    });
                  });
                }
              `,
            }}
          />
        </AppProvider>
      </body>
    </html>
  );
}
