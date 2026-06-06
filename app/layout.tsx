import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/react';
import { ThemeProvider } from '../components/ThemeProvider';
import { RegisterSW } from '../components/RegisterSW';
import './globals.css';

export const metadata: Metadata = {
  title: 'Flow Daily',
  description: 'Connect the dots. One puzzle a day.',
  manifest: '/manifest.json',
};
export const viewport: Viewport = { width: 'device-width', initialScale: 1, themeColor: '#6366F1' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="light" data-labels="on">
      <body>
        <ThemeProvider>{children}</ThemeProvider>
        <RegisterSW />
        <Analytics />
      </body>
    </html>
  );
}
