import { Suspense } from 'react';
import type { Metadata, Viewport } from 'next';
import './globals.css';
import { JobProvider } from '@/context/JobContext';
import Navbar from '@/components/layout/Navbar';
import InstalarAppBanner from '@/components/pwa/InstalarAppBanner';
import { MuroBlandoModal } from '@/components/auth/MuroBlandoModal';

export const metadata: Metadata = {
  title: 'Kravn Job · Oficios y Servicios Locales Verificados',
  description:
    'Encontrá electricistas, jardineros, plomeros y servicios presenciales con precios claros y reseñas verificadas.',
  manifest: '/manifest.json',
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Kravn Job',
  },
  icons: {
    icon: '/icons/icon-192.png',
    apple: '/icons/icon-192.png',
  },
};

export const viewport: Viewport = {
  themeColor: '#0f172a',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased">
        <JobProvider>
          <InstalarAppBanner />
          <Suspense fallback={<div className="h-14 border-b border-slate-200 bg-white" />}>
            <Navbar />
          </Suspense>
          <main className="mx-auto max-w-5xl px-4 py-6">{children}</main>
          <MuroBlandoModal />
        </JobProvider>
      </body>
    </html>
  );
}