'use client';

import { useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  ChevronDown,
  ChevronUp,
  Clock,
  Flame,
  HelpCircle,
  Home,
  Lock,
  MapPin,
  MessageCircle,
  PlusCircle,
  Sparkles,
  Star,
  Tag,
  UserPlus,
} from 'lucide-react';
import { useJob } from '@/context/JobContext';
import { RUBROS } from '@/data/rubros';
import { formatearARS, normalizarTexto } from '@/utils/texto';
import { crearLinkWhatsApp } from '@/utils/whatsapp';
import BuscadorCatalogo from '@/components/ui/BuscadorCatalogo';
import SponsorBanner from '@/components/ui/SponsorBanner';
import CompartirAppButton from '@/components/ui/CompartirAppButton';
import Image from 'next/image';

const PASOS_EDUCATIVOS = {
  vecino: [
    {
      paso: '1',
      titulo: 'Explorá rubros o publicá tu pedido',
      detalle:
        'Buscá por oficio y barrio, o cargá un Pedido Abierto en 1 minuto para que te respondan quienes tienen disponibilidad.',
    },
    {
      paso: '2',
      titulo: 'Ingresá gratis y hablá directo',
      detalle:
        'Con tu cuenta gratuita desbloqueás tarifas de referencia y el botón directo al WhatsApp del trabajador, sin intermediarios.',
    },
    {
      paso: '3',
      titulo: 'Cerrá el trabajo y calificá',
      detalle:
        'Al finalizar, dejás tu reseña verificada. Solo opinan vecinos que realmente contrataron, evitando recomendaciones falsas.',
    },
  ],
  prestador: [
    {
      paso: '1',
      titulo: 'Armá tu ficha y tarifas base',
      detalle:
        'Publicá tu oficio, zonas de cobertura y precios orientativos (visita o trabajos estándar) para filtrar consultas improductivas.',
    },
    {
      paso: '2',
      titulo: 'Recibí pedidos masticados',
      detalle:
        'Los vecinos te contactan directo a tu WhatsApp o publican pedidos con barrio y detalle claro listo para cotizar.',
    },
    {
      paso: '3',
      titulo: 'Sumá reputación y compartí',
      detalle:
        'Cada trabajo completado suma reseñas reales y te permite descargar tu tarjeta digital para subir a tus Estados de WhatsApp.',
    },
  ],
};

export default function DirectorioPage() {
  const {
    prestadores,
    pedidos,
    rubros,
    obtenerPromedioPrestador,
    estaLogueado,
    abrirModalAuth,
  } = useJob();

  const listaRubros = rubros.length > 0 ? rubros : RUBROS;

  const [rolGuia, setRolGuia] = useState<'vecino' | 'prestador'>('vecino');
  const [mostrarGuia, setMostrarGuia] = useState(true);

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
      const rubroObj = listaRubros.find((r) => r.id === p.rubroId);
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
      {/* HERO AJUSTABLE SIN RECORTES + TARJETAS PISANDO LA BASE */}
      <section className="relative">
        {/* En móvil va de borde a borde (-mx-4 -mt-6); en escritorio se ajusta exacto al contenedor sin salirse */}
        <div className="relative -mx-4 -mt-6 overflow-hidden sm:mx-0 sm:mt-0 sm:rounded-2xl">
          <Image
            src="/kravn-job-servicios-varios-hero.png"
            alt="Kravn Job · Servicios y oficios locales"
            width={1280}
            height={667}
            priority
            sizes="(max-width: 1024px) 100vw, 1024px"
            className="block h-auto w-full"
          />
          {/* Degradado sutil inferior para fundir la foto con las tarjetas */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-slate-50 via-slate-50/40 to-transparent sm:h-16" />
        </div>

        {/* Tarjetas Duales pisando la parte inferior de la imagen */}
        <div className="relative z-10 -mt-4 grid gap-4 sm:-mt-6 lg:-mt-0 lg:grid-cols-2">
          {/* Tarjeta 1: Para Vecinos / Hogares */}
          <div className="flex flex-col justify-between rounded-2xl border border-blue-900 bg-gradient-to-br from-slate-950 via-blue-950 to-blue-900 p-6 text-white shadow-xl">
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-700/60 bg-blue-900/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-orange-300">
                <Home className="h-3.5 w-3.5 text-orange-400" />
                Para Vecinos y Hogares
              </span>
              <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                Resolvé arreglos y servicios en tu casa sin dar vueltas
              </h1>
              <p className="text-xs leading-relaxed text-blue-100 sm:text-sm">
                Tarifas de referencia a la vista, tiempos de respuesta reales y reseñas
                únicamente de vecinos que ya contrataron.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Link
                href="/pedido"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-orange-600"
              >
                <PlusCircle className="h-4 w-4" />
                Publicar Pedido Abierto ({pedidosAbiertosCount})
              </Link>
              <a
                href="#directorio-oficios"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-blue-400/40 bg-blue-950/70 px-3.5 py-2.5 text-xs font-bold text-blue-100 transition hover:bg-blue-900"
              >
                Explorar rubros
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            </div>
          </div>

          {/* Tarjeta 2: Para Oficios y Prestadores */}
          <div className="flex flex-col justify-between rounded-2xl border border-orange-500/40 bg-gradient-to-br from-blue-950 via-slate-900 to-slate-950 p-6 text-white shadow-xl">
            <div className="space-y-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-white">
                <Briefcase className="h-3.5 w-3.5" />
                Para Oficios y Prestadores
              </span>
              <h2 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                Conseguí trabajos cerca tuyo sin perderte en grupos de Facebook
              </h2>
              <p className="text-xs leading-relaxed text-slate-200 sm:text-sm">
                Mostrá tus tarifas base, recibí consultas claras en tu WhatsApp y construí
                reputación verificada sin pagar comisiones por trabajo.
              </p>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2.5">
              <Link
                href="/publicar"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-extrabold text-blue-950 shadow-sm transition hover:bg-orange-50"
              >
                <UserPlus className="h-4 w-4 text-orange-600" />
                Publicar mi oficio gratis
              </Link>
              <Link
                href="/pedido"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-orange-400/50 bg-orange-500/15 px-3.5 py-2.5 text-xs font-bold text-orange-200 transition hover:bg-orange-500/25"
              >
                Ver pedidos de clientes ({pedidosAbiertosCount})
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* BLOQUE EDUCATIVO: Cómo funciona para ambas partes */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-950 text-orange-400">
              <HelpCircle className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-extrabold text-slate-950">
                ¿Cómo funciona Kravn Job?
              </h2>
              <p className="text-[11px] text-slate-500">
                Elegí tu perfil para ver cómo aprovechar la plataforma en 3 pasos
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => {
                  setRolGuia('vecino');
                  setMostrarGuia(true);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                  rolGuia === 'vecino'
                    ? 'bg-blue-950 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                Busco un servicio
              </button>
              <button
                type="button"
                onClick={() => {
                  setRolGuia('prestador');
                  setMostrarGuia(true);
                }}
                className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                  rolGuia === 'prestador'
                    ? 'bg-orange-500 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                Ofrezco mi oficio
              </button>
            </div>

            <button
              type="button"
              onClick={() => setMostrarGuia((prev) => !prev)}
              aria-label={mostrarGuia ? 'Ocultar guía' : 'Mostrar guía'}
              className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-2.5 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-slate-50"
            >
              {mostrarGuia ? (
                <>
                  Ocultar <ChevronUp className="h-3.5 w-3.5" />
                </>
              ) : (
                <>
                  Ver pasos <ChevronDown className="h-3.5 w-3.5" />
                </>
              )}
            </button>
          </div>
        </div>

        {mostrarGuia && (
          <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 sm:grid-cols-3">
            {PASOS_EDUCATIVOS[rolGuia].map((item) => (
              <div
                key={item.paso}
                className="space-y-1.5 rounded-xl border border-slate-200/80 bg-slate-50 p-3.5"
              >
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white ${
                      rolGuia === 'vecino' ? 'bg-blue-950' : 'bg-orange-500'
                    }`}
                  >
                    {item.paso}
                  </span>
                  <h3 className="text-xs font-extrabold text-slate-950">{item.titulo}</h3>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-600">{item.detalle}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Buscador + Selector desplegable de Rubros + Filtros rápidos */}
      <section
        id="directorio-oficios"
        className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4"
      >
        <div className="grid items-center gap-2.5 sm:grid-cols-12">
          <div className="sm:col-span-7">
            <BuscadorCatalogo valor={busqueda} onChange={setBusqueda} />
          </div>

          <div className="relative sm:col-span-5">
            <Tag className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-orange-500" />
            <select
              aria-label="Filtrar por rubro o servicio"
              value={rubroFiltro}
              onChange={(e) => setRubroFiltro(e.target.value)}
              className="w-full appearance-none rounded-xl border border-slate-300 bg-slate-50 py-2.5 pr-9 pl-10 text-xs font-extrabold text-slate-900 transition hover:border-blue-900 focus:border-blue-950 focus:bg-white focus:outline-none"
            >
              <option value="todos">
                Todos los rubros ({prestadoresActivos.length})
              </option>
              {listaRubros.map((rubro) => {
                const count = prestadoresActivos.filter(
                  (p) => p.rubroId === rubro.id
                ).length;
                return (
                  <option key={rubro.id} value={rubro.id}>
                    {rubro.nombre} ({count})
                  </option>
                );
              })}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
          </div>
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

          {(rubroFiltro !== 'todos' ||
            soloVerificados ||
            soloUrgencias ||
            soloVisitaGratis ||
            busqueda.trim() !== '') && (
            <button
              type="button"
              onClick={limpiarFiltros}
              className="ml-auto text-[11px] font-extrabold text-orange-600 hover:underline"
            >
              Limpiar filtros
            </button>
          )}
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
            const rubro = listaRubros.find((r) => r.id === prestador.rubroId);
            const rubroLabel = rubro ? rubro.nombre : prestador.rubroId || 'Servicios';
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
                          <span className="inline-flex items-center gap-1 rounded border border-blue-200 bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-900">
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

                  {/* Servicio paquetizado con Muro Blando */}
                  {packDestacado && (
                    <div className="rounded-xl border border-orange-200 bg-orange-50/60 p-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[11px] font-extrabold uppercase text-orange-700">
                          Servicio referencia
                        </span>
                        {estaLogueado ? (
                          <span className="text-sm font-extrabold text-blue-950">
                            Desde {formatearARS(packDestacado.precioDesde)}
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              abrirModalAuth(
                                'Creá tu cuenta gratis en 10 segundos para ver las tarifas de referencia.'
                              )
                            }
                            className="inline-flex items-center gap-1 text-xs font-extrabold text-orange-600 underline hover:text-orange-700"
                          >
                            <Lock className="h-3 w-3" />
                            Ver tarifa (gratis)
                          </button>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs font-semibold text-slate-800">
                        {packDestacado.titulo}
                      </p>
                    </div>
                  )}
                </div>

                {/* Acciones: Ver perfil + WhatsApp con Muro Blando */}
                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Link
                    href={`/prestador/${prestador.slug}`}
                    className="inline-flex items-center justify-center rounded-xl border border-blue-950 bg-white px-3 py-2.5 text-xs font-extrabold text-blue-950 transition hover:bg-blue-50"
                  >
                    Ver perfil y tarifas
                  </Link>

                  {estaLogueado ? (
                    <a
                      href={crearLinkWhatsApp(prestador.whatsapp, mensajeWA)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#25D366] px-3 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#1ebe5d]"
                    >
                      <MessageCircle className="h-4 w-4" />
                      WhatsApp
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        abrirModalAuth(
                          `Creá tu cuenta gratis para ver el WhatsApp directo de ${prestador.nombre}.`
                        )
                      }
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-slate-800"
                    >
                      <Lock className="h-3.5 w-3.5 text-orange-400" />
                      Desbloquear WA
                    </button>
                  )}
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