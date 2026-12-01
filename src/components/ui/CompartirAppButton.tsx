'use client';

import { useEffect, useState } from 'react';
import { Check, Copy, MessageCircle, Share2 } from 'lucide-react';

interface Props {
  variante?: 'navbar' | 'bloque';
}

export default function CompartirAppButton({ variante = 'navbar' }: Props) {
  const [copiado, setCopiado] = useState(false);
  const [originUrl, setOriginUrl] = useState('https://job.kravn.ar');

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.origin) {
      setOriginUrl(window.location.origin);
    }
  }, []);

  const textoInvitacion =
    'Mirá Kravn Job: una app local para encontrar electricistas, jardineros, plomeros y servicios verificados con precios claros.';

  const handleCompartirNativo = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: 'Kravn Job · Oficios y Servicios Locales',
          text: textoInvitacion,
          url: originUrl,
        });
        return;
      } catch {
        // Si el usuario cancela, no hace falta error
      }
    }
    handleCopiar();
  };

  const handleCopiar = async () => {
    try {
      await navigator.clipboard.writeText(`${textoInvitacion} ${originUrl}`);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      // Fallback silencioso
    }
  };

  const linkWhatsAppShare = `https://wa.me/?text=${encodeURIComponent(
    `${textoInvitacion} ${originUrl}`
  )}`;

  if (variante === 'navbar') {
    return (
      <button
        type="button"
        onClick={handleCompartirNativo}
        className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-orange-600"
      >
        {copiado ? (
          <>
            <Check className="h-3.5 w-3.5" />
            ¡Copiado!
          </>
        ) : (
          <>
            <Share2 className="h-3.5 w-3.5" />
            Compartir
          </>
        )}
      </button>
    );
  }

  return (
    <section className="rounded-2xl border border-orange-200 bg-gradient-to-r from-orange-50 via-white to-blue-50 p-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <span className="inline-block rounded-full bg-orange-500 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white">
            Recomendá la app en tu barrio
          </span>
          <h2 className="text-base font-extrabold text-slate-950">
            ¿Conocés a un vecino que busca ayuda o a un buen trabajador?
          </h2>
          <p className="text-xs text-slate-600">
            Compartí Kravn Job en tus grupos de WhatsApp para que más oficios y vecinos se
            conecten directo.
          </p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <a
            href={linkWhatsAppShare}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#1ebe5d]"
          >
            <MessageCircle className="h-4 w-4" />
            Enviar por WhatsApp
          </a>

          <button
            type="button"
            onClick={handleCopiar}
            className="inline-flex items-center gap-1.5 rounded-xl border border-blue-900 bg-blue-950 px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-blue-900"
          >
            {copiado ? (
              <>
                <Check className="h-4 w-4 text-orange-400" />
                ¡Enlace copiado!
              </>
            ) : (
              <>
                <Copy className="h-4 w-4 text-orange-400" />
                Copiar link
              </>
            )}
          </button>
        </div>
      </div>
    </section>
  );
}