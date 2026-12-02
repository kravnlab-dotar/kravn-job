'use client';

import { Megaphone, MessageCircle, Store } from 'lucide-react';
import { CONTACTO_PUBLICIDAD_WA, SPONSORS_LOCALES } from '@/data/sponsors';
import { crearLinkWhatsApp } from '@/utils/whatsapp';
import { useJob } from '@/context/JobContext';

export interface SponsorConfig {
  id?: string;
  nombre: string;
  badge: string;
  zona: string;
  tituloOferta: string;
  descripcion: string;
  whatsapp: string;
  rubros?: string[];
  imagenUrl?: string;
  esPromoEspacio?: boolean;
}

interface Props {
  indice?: number;
  compacto?: boolean;
  rubroId?: string;
}

const IMAGEN_DEFAULT = '/sponsors/_general/sponsor-publicita-tu-negocio.webp';

export default function SponsorBanner({
  indice = 0,
  compacto = false,
  rubroId,
}: Props) {
  const { sponsors } = useJob();
  const lista = sponsors.length > 0 ? sponsors : (SPONSORS_LOCALES as SponsorConfig[]);

  const filtradosPorRubro =
    rubroId && rubroId !== 'todos'
      ? lista.filter((s) => s.rubros?.includes(rubroId))
      : [];

  const poolGenerales = lista.filter(
    (s) => !s.rubros || s.rubros.length === 0 || s.rubros.includes('_general')
  );

  const candidatos =
    filtradosPorRubro.length > 0
      ? filtradosPorRubro
      : poolGenerales.length > 0
        ? poolGenerales
        : (SPONSORS_LOCALES as SponsorConfig[]);

  const sponsor = candidatos[indice % candidatos.length];
  const imagenSrc = sponsor.imagenUrl || IMAGEN_DEFAULT;

  const linkSponsorWA = crearLinkWhatsApp(
    sponsor.whatsapp,
    `Hola ${sponsor.nombre}, vi su promoción en Kravn Job (${sponsor.tituloOferta}).`
  );

  const linkAnunciarWA = crearLinkWhatsApp(
    CONTACTO_PUBLICIDAD_WA,
    'Hola, quiero consultar por espacios publicitarios / auspicio comercial en Kravn Job.'
  );

  const destinoPrincipalWA = sponsor.esPromoEspacio ? linkAnunciarWA : linkSponsorWA;

  if (compacto) {
    return (
      <aside className="rounded-md border-2 border-red-600 bg-yellow-100/90 p-2.5 text-slate-950 shadow-xs">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="space-y-1.5 px-1">
            <span className="inline-flex items-center gap-1 rounded-[3px] bg-red-600 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white">
              <Store className="h-3 w-3" />
              {sponsor.badge}
            </span>
            <p className="text-sm font-extrabold text-slate-950">
              {sponsor.nombre}: <span className="text-red-700">{sponsor.tituloOferta}</span>
            </p>
            <p className="text-[11px] font-medium text-slate-800">{sponsor.descripcion}</p>

            <div className="flex flex-wrap items-center gap-2 pt-0.5">
              {sponsor.esPromoEspacio ? (
                <a
                  href={linkAnunciarWA}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#25D366] px-3.5 py-2 text-xs font-extrabold text-white shadow-2xs transition hover:bg-[#1ebe5d]"
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Publicitar mi negocio
                </a>
              ) : (
                <>
                  <a
                    href={linkSponsorWA}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md bg-[#25D366] px-3.5 py-2 text-xs font-extrabold text-white shadow-2xs transition hover:bg-[#1ebe5d]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Consultar comercio
                  </a>
                  <a
                    href={linkAnunciarWA}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-md border border-red-400 bg-white/80 px-3 py-2 text-[11px] font-bold text-red-800 hover:bg-white"
                  >
                    Anunciá acá
                  </a>
                </>
              )}
            </div>
          </div>

          <a
            href={destinoPrincipalWA}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full shrink-0 overflow-hidden rounded-[4px] border border-red-300 bg-white sm:w-52"
          >
            <img
              src={imagenSrc}
              alt={`${sponsor.nombre} · ${sponsor.tituloOferta}`}
              className="aspect-[16/9] w-full rounded-[4px] object-cover"
              loading="lazy"
            />
          </a>
        </div>
      </aside>
    );
  }

  return (
    <aside className="rounded-md border-2 border-red-600 bg-yellow-100/90 p-2.5 shadow-xs">
      <div className="grid gap-3 md:grid-cols-2 md:items-center">
        {/* Mitad izquierda (50%): Datos del auspiciante y CTA */}
        <div className="space-y-2 px-1.5 py-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-[3px] bg-red-600 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white">
              <Store className="h-3 w-3 text-yellow-200" />
              {sponsor.badge}
            </span>
            <span className="text-[11px] font-bold text-slate-700">{sponsor.zona}</span>
          </div>

          <h3 className="text-base font-extrabold leading-snug text-slate-950">
            {sponsor.nombre} ·{' '}
            <span className="text-red-700">{sponsor.tituloOferta}</span>
          </h3>

          <p className="text-xs font-medium leading-relaxed text-slate-800">
            {sponsor.descripcion}
          </p>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {sponsor.esPromoEspacio ? (
              <a
                href={linkAnunciarWA}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#25D366] px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#1ebe5d]"
              >
                <MessageCircle className="h-4 w-4" />
                Consultar espacio publicitario
              </a>
            ) : (
              <>
                <a
                  href={linkSponsorWA}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md bg-[#25D366] px-4 py-2 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#1ebe5d]"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp del comercio
                </a>

                <a
                  href={linkAnunciarWA}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-red-400 bg-white/85 px-3 py-2 text-[11px] font-bold text-red-900 transition hover:bg-white"
                >
                  <Megaphone className="h-3.5 w-3.5 text-red-600" />
                  Tu comercio acá
                </a>
              </>
            )}
          </div>
        </div>

        {/* Mitad derecha (50%): Imagen rectangular 800x450 con contenedor redondeado 4px y margen ajustado */}
        <a
          href={destinoPrincipalWA}
          target="_blank"
          rel="noopener noreferrer"
          className="block overflow-hidden rounded-[4px] border border-red-300 bg-white transition hover:opacity-95"
        >
          <img
            src={imagenSrc}
            alt={`${sponsor.nombre} · ${sponsor.tituloOferta}`}
            className="aspect-[16/9] w-full rounded-[4px] object-cover"
            loading="lazy"
          />
        </a>
      </div>
    </aside>
  );
}