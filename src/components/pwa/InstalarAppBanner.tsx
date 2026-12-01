'use client';

import { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function InstalarAppBanner() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [esIOS, setEsIOS] = useState(false);
  const [yaInstalada, setYaInstalada] = useState(false);
  const [oculto, setOculto] = useState(false);
  const [mostrarGuiaIOS, setMostrarGuiaIOS] = useState(false);

  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    const enModoStandalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone);

    if (enModoStandalone) {
      setYaInstalada(true);
      return;
    }

    if (sessionStorage.getItem('kravn_job_pwa_dismissed') === '1') {
      setOculto(true);
    }

    const ua = window.navigator.userAgent.toLowerCase();
    const detectadoIOS = /iphone|ipad|ipod/.test(ua);
    setEsIOS(detectadoIOS);

    const handleBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);
    return () => window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
  }, []);

  const handleInstalarAndroid = async () => {
    if (!deferredPrompt) return;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setYaInstalada(true);
    }
    setDeferredPrompt(null);
  };

  const handleCerrar = () => {
    setOculto(true);
    sessionStorage.setItem('kravn_job_pwa_dismissed', '1');
  };

  if (yaInstalada || oculto) return null;
  if (!deferredPrompt && !esIOS) return null;

  return (
    <div className="border-b border-blue-900 bg-slate-950 px-4 py-2.5 text-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 text-xs">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-orange-500 bg-blue-950 font-extrabold text-white">
            KJ
          </span>
          <div>
            <p className="font-bold text-white">Tené Kravn Job a mano en tu celular</p>
            <p className="text-[11px] text-blue-200">
              Agregá el ícono a tu pantalla de inicio (ocupa menos de 1 MB).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {deferredPrompt && (
            <button
              type="button"
              onClick={handleInstalarAndroid}
              className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-orange-600"
            >
              <Download className="h-3.5 w-3.5" />
              Instalar App
            </button>
          )}

          {esIOS && (
            <button
              type="button"
              onClick={() => setMostrarGuiaIOS((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-orange-600"
            >
              <Share className="h-3.5 w-3.5" />
              Cómo instalar
            </button>
          )}

          <button
            type="button"
            onClick={handleCerrar}
            aria-label="Cerrar aviso de instalación"
            className="rounded-lg p-1 text-blue-200 hover:bg-blue-900"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {mostrarGuiaIOS && esIOS && (
        <div className="mx-auto mt-2 max-w-5xl rounded-xl border border-blue-800 bg-blue-950 p-3 text-xs text-blue-100">
          <strong>En iPhone / Safari:</strong> 1. Tocá el ícono{' '}
          <span className="font-bold text-orange-400">Compartir</span> en la barra inferior del
          navegador. 2. Elegí{' '}
          <span className="font-bold text-orange-400">&ldquo;Agregar a inicio&rdquo;</span> y
          confirmá.
        </div>
      )}
    </div>
  );
}