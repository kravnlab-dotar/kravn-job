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
          <footer className="mt-10 border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
            <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4">
              <span>
                <strong className="text-slate-800">Kravn Job</strong> · Oficios y Servicios Locales Verificados
              </span>
              <span>
                Consultas y Soporte:{' '}
                <a
                  href="mailto:soporte@kravn.ar"
                  className="font-bold text-blue-950 hover:text-orange-600 hover:underline"
                >
                  soporte@kravn.ar
                </a>
              </span>
            </div>
          </footer>
          <MuroBlandoModal />
        </JobProvider>
      </body>
    </html>
  );
}