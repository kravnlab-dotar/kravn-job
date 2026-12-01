'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  BadgeCheck,
  Clock,
  Flame,
  MapPin,
  MessageCircle,
  PlusCircle,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { useJob } from '@/context/JobContext';
import { RUBROS } from '@/data/rubros';
import { formatearARS, normalizarTexto } from '@/utils/texto';
import { crearLinkWhatsApp } from '@/utils/whatsapp';
import BuscadorCatalogo from '@/components/ui/BuscadorCatalogo';
import SponsorBanner from '@/components/ui/SponsorBanner';
import CompartirAppButton from '@/components/ui/CompartirAppButton';

export default function DirectorioPage() {
  const { prestadores, pedidos, obtenerPromedioPrestador } = useJob();

  const [busqueda, setBusqueda] = useState('');
  const [rubroFiltro, setRubroFiltro] = useState<string>('todos');
  const [soloUrgencias, setSoloUrgencias] = useState(false);
  const [soloVerificados, setSoloVerificados] = useState(false);
  const [soloVisitaGratis, setSoloVisitaGratis] = useState(false);

  const prestadoresActivos = prestadores.filter(
    (p) => p.activo && p.estado === 'aprobado'
  );

  const termino = normalizarTexto(busqueda.trim());

  const prestadoresFiltrados = prestadoresActivos.filter((p) => {
    if (rubroFiltro !== 'todos' && p.rubroId !== rubroFiltro) return false;
    if (soloUrgencias && !p.atiendeUrgencias) return false;
    if (soloVerificados && !p.verificado) return false;
    if (soloVisitaGratis && p.valorVisita !== null) return false;

    if (termino) {
      const rubroObj = RUBROS.find((r) => r.id === p.rubroId);
      const rubroNombre = rubroObj ? rubroObj.nombre : '';
      const packsTexto = p.packs
        .map((pk) => pk.titulo + ' ' + pk.descripcion)
        .join(' ');
      const indexado = normalizarTexto(
        [p.nombre, rubroNombre, p.barrioZona, p.descripcion, packsTexto].join(' ')
      );
      if (!indexado.includes(termino)) return false;
    }

    return true;
  });

  const pedidosAbiertosCount = pedidos.filter((ped) => ped.estado === 'abierto').length;

  const limpiarFiltros = () => {
    setBusqueda('');
    setRubroFiltro('todos');
    setSoloUrgencias(false);
    setSoloVerificados(false);
    setSoloVisitaGratis(false);
  };

  return (
    <div className="space-y-6">
      {/* Hero Azul Profundo + CTA Naranja Vivo */}
      <section className="rounded-2xl border border-blue-900 bg-gradient-to-br from-slate-950 via-blue-950 to-blue-900 p-6 text-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="max-w-xl space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-900/90 border border-blue-700/60 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-orange-300">
              <ShieldCheck className="h-3.5 w-3.5 text-orange-400" />
              Oficios y servicios locales verificados
            </span>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Resolvé arreglos y servicios en tu casa sin dar vueltas
            </h1>
            <p className="text-xs text-blue-100 sm:text-sm">
              Tarifas de referencia a la vista, tiempos de respuesta reales y reseñas
              únicamente de vecinos que ya contrataron.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row md:flex-col">
            <Link
              href="/pedido"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-xs font-extrabold text-white shadow-sm transition hover:bg-orange-600 sm:text-sm"
            >
              <PlusCircle className="h-4 w-4" />
              Publicar Pedido Abierto ({pedidosAbiertosCount})
            </Link>
            <Link
              href="/publicar"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-blue-400/40 bg-blue-950/70 px-4 py-2.5 text-xs font-bold text-blue-100 transition hover:bg-blue-900"
            >
              ¿Tenés un oficio? Sumate gratis
            </Link>
          </div>
        </div>
      </section>

      {/* Buscador + Filtros rápidos */}
      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4">
        <BuscadorCatalogo valor={busqueda} onChange={setBusqueda} />

        {/* Píldoras de rubros */}
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setRubroFiltro('todos')}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
              rubroFiltro === 'todos'
                ? 'bg-blue-950 text-white'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
            }`}
          >
            Todos los rubros ({prestadoresActivos.length})
          </button>

          {RUBROS.map((rubro) => {
            const count = prestadoresActivos.filter((p) => p.rubroId === rubro.id).length;
            if (count === 0) return null;
            const activo = rubroFiltro === rubro.id;
            return (
              <button
                key={rubro.id}
                type="button"
                onClick={() => setRubroFiltro(rubro.id)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                  activo
                    ? 'bg-orange-500 text-white'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                {rubro.nombre} ({count})
              </button>
            );
          })}
        </div>

        {/* Filtros de confianza y urgencia */}
        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2.5">
          <span className="mr-1 text-[11px] font-bold uppercase tracking-wide text-slate-500">
            Filtrar por:
          </span>

          <button
            type="button"
            onClick={() => setSoloVerificados((prev) => !prev)}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition ${
              soloVerificados
                ? 'bg-blue-950 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <BadgeCheck className="h-3.5 w-3.5 text-orange-500" />
            Identidad verificada
          </button>

          <button
            type="button"
            onClick={() => setSoloUrgencias((prev) => !prev)}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition ${
              soloUrgencias
                ? 'bg-orange-500 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Flame className="h-3.5 w-3.5" />
            Urgencias 24hs
          </button>

          <button
            type="button"
            onClick={() => setSoloVisitaGratis((prev) => !prev)}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold transition ${
              soloVisitaGratis
                ? 'bg-blue-800 text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-orange-500" />
            Presupuesto sin cargo
          </button>
        </div>
      </section>

      {/* Banner Sponsor Comercial Local #1 */}
      <SponsorBanner indice={0} />

      {/* Grilla de Prestadores */}
      {prestadoresFiltrados.length === 0 ? (
        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm font-bold text-slate-800">
            No encontramos prestadores con esa combinación de filtros.
          </p>
          <p className="text-xs text-slate-500">
            Podés limpiar los filtros o publicar un Pedido Abierto para que te contacten.
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <button
              type="button"
              onClick={limpiarFiltros}
              className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
            >
              Limpiar filtros
            </button>
            <Link
              href="/pedido"
              className="rounded-xl bg-orange-500 px-4 py-2 text-xs font-extrabold text-white hover:bg-orange-600"
            >
              Publicar Pedido Abierto
            </Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {prestadoresFiltrados.map((prestador) => {
            const rubro = RUBROS.find((r) => r.id === prestador.rubroId);
            const rubroLabel = rubro ? rubro.nombre : 'Servicios';
            const { promedio, total } = obtenerPromedioPrestador(prestador.id);
            const packDestacado = prestador.packs[0];

            const mensajeWA =
              'Hola ' +
              prestador.nombre +
              ', te vi en Kravn Job (' +
              rubroLabel +
              '). Quería consultarte por un trabajo.';

            return (
              <article
                key={prestador.id}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-blue-400"
              >
                <div className="space-y-3.5">
                  {/* Cabecera tarjeta */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded bg-blue-950 px-2 py-0.5 text-[11px] font-bold uppercase text-white">
                          {rubroLabel}
                        </span>
                        {prestador.verificado && (
                          <span className="inline-flex items-center gap-1 rounded bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-900 border border-blue-200">
                            <BadgeCheck className="h-3 w-3 text-blue-700" />
                            Verificado
                          </span>
                        )}
                        {prestador.atiendeUrgencias && (
                          <span className="inline-flex items-center gap-1 rounded bg-orange-100 px-2 py-0.5 text-[11px] font-bold text-orange-900">
                            <Flame className="h-3 w-3 text-orange-600" />
                            Urgencias
                          </span>
                        )}
                      </div>

                      <Link
                        href={`/prestador/${prestador.slug}`}
                        className="mt-1.5 block text-lg font-extrabold text-slate-950 hover:text-orange-600"
                      >
                        {prestador.nombre}
                      </Link>
                    </div>

                    {/* Puntaje */}
                    <div className="shrink-0 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-right">
                      <div className="flex items-center justify-end gap-1 text-sm font-extrabold text-slate-950">
                        <Star className="h-3.5 w-3.5 fill-orange-500 text-orange-500" />
                        {promedio.toFixed(1)}
                      </div>
                      <p className="text-[10px] text-slate-500">
                        {total > 0 ? `${total} reseñas` : 'Nuevo'}
                      </p>
                    </div>
                  </div>

                  {/* Descripción */}
                  <p className="line-clamp-2 text-xs text-slate-600">
                    {prestador.descripcion}
                  </p>

                  {/* Zona + Respuesta + Visita */}
                  <div className="space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                    <div className="flex items-center gap-1.5">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-blue-800" />
                      <span>
                        <strong>Zona:</strong> {prestador.barrioZona}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 shrink-0 text-blue-800" />
                      <span>
                        <strong>Responde:</strong> {prestador.tiempoRespuesta} ·{' '}
                        <strong>{prestador.trabajosCompletados}</strong> trabajos hechos
                      </span>
                    </div>
                    <p className="pt-0.5 text-[11px] text-slate-600">
                      <strong>Visita / presupuesto:</strong> {prestador.textoVisita}
                    </p>
                  </div>

                  {/* Servicio paquetizado con precio claro */}
                  {packDestacado && (
                    <div className="rounded-xl border border-orange-200 bg-orange-50/60 p-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[11px] font-extrabold uppercase text-orange-700">
                          Servicio referencia
                        </span>
                        <span className="text-sm font-extrabold text-blue-950">
                          Desde {formatearARS(packDestacado.precioDesde)}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs font-semibold text-slate-800">
                        {packDestacado.titulo}
                      </p>
                    </div>
                  )}
                </div>

                {/* Acciones: Ver perfil (Azul profundo) + WhatsApp (Verde manzana) */}
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Link
                    href={`/prestador/${prestador.slug}`}
                    className="inline-flex items-center justify-center rounded-xl border border-blue-950 bg-white px-3 py-2.5 text-xs font-extrabold text-blue-950 transition hover:bg-blue-50"
                  >
                    Ver perfil y tarifas
                  </Link>

                  <a
                    href={crearLinkWhatsApp(prestador.whatsapp, mensajeWA)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-3 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#1ebe5d]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Bloque visible para compartir la app por WhatsApp / link */}
      <CompartirAppButton variante="bloque" />
    </div>
  );
}