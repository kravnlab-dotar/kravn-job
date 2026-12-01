'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  BadgeCheck,
  CheckCircle2,
  Clock,
  Flame,
  Lock,
  MapPin,
  MessageCircle,
  Send,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useJob } from '@/context/JobContext';
import { RUBROS } from '@/data/rubros';
import { formatearARS } from '@/utils/texto';
import { crearLinkWhatsApp } from '@/utils/whatsapp';
import TarjetaPrestadorCanvas from '@/components/ui/TarjetaPrestadorCanvas';
import SponsorBanner from '@/components/ui/SponsorBanner';

function PerfilPrestadorContenido() {
  const params = useParams();
  const router = useRouter();
  const slug = typeof params?.slug === 'string' ? params.slug : '';

  const {
    prestadores,
    resenas,
    crearSolicitud,
    obtenerPromedioPrestador,
    estaLogueado,
    abrirModalAuth,
  } = useJob();

  const prestador = prestadores.find((p) => p.slug === slug && p.activo);

  const [packSeleccionado, setPackSeleccionado] = useState<string>('');
  const [clienteNombre, setClienteNombre] = useState('');
  const [clienteWhatsapp, setClienteWhatsapp] = useState('');
  const [detalleTrabajo, setDetalleTrabajo] = useState('');
  const [solicitudCreada, setSolicitudCreada] = useState(false);

  if (!prestador) {
    return (
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <p className="text-base font-bold text-slate-900">No encontramos ese perfil</p>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-950 px-4 py-2 text-xs font-bold text-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver al directorio
        </Link>
      </div>
    );
  }

  const rubro = RUBROS.find((r) => r.id === prestador.rubroId);
  const rubroLabel = rubro ? rubro.nombre : 'Servicios';
  const { promedio, total } = obtenerPromedioPrestador(prestador.id);
  const resenasPrestador = resenas.filter((r) => r.prestadorId === prestador.id);

  const handleEnviarSolicitud = (e: React.FormEvent) => {
    e.preventDefault();
    if (!estaLogueado) {
      abrirModalAuth(
        'Iniciá sesión gratis en 10 segundos para registrar tu pedido y habilitar la reseña verificada.'
      );
      return;
    }
    if (!clienteNombre.trim() || !clienteWhatsapp.trim() || !detalleTrabajo.trim()) return;

    const packObj = prestador.packs.find((pk) => pk.id === packSeleccionado);

    crearSolicitud({
      prestadorId: prestador.id,
      prestadorNombre: prestador.nombre,
      rubroNombre: rubroLabel,
      clienteNombre: clienteNombre.trim(),
      clienteWhatsapp: clienteWhatsapp.trim(),
      detalleTrabajo: detalleTrabajo.trim(),
      packElegido: packObj?.titulo,
      presupuestoAcordado: packObj?.precioDesde,
    });

    setSolicitudCreada(true);
  };

  const mensajeDirectoWA =
    'Hola ' +
    prestador.nombre +
    ', te contacto desde Kravn Job (' +
    rubroLabel +
    '). ' +
    (detalleTrabajo
      ? 'Necesito: ' + detalleTrabajo
      : 'Quería pedirte presupuesto.');

  return (
    <div className="space-y-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-blue-950"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Volver al directorio
      </Link>

      {/* Cabecera del Perfil */}
      <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-blue-950 px-2.5 py-0.5 text-xs font-bold uppercase text-white">
                {rubroLabel}
              </span>
              {prestador.verificado && (
                <span className="inline-flex items-center gap-1 rounded border border-blue-200 bg-blue-50 px-2.5 py-0.5 text-xs font-bold text-blue-900">
                  <BadgeCheck className="h-3.5 w-3.5 text-blue-700" />
                  Identidad y WhatsApp Verificados
                </span>
              )}
              {prestador.atiendeUrgencias && (
                <span className="inline-flex items-center gap-1 rounded bg-orange-100 px-2.5 py-0.5 text-xs font-bold text-orange-900">
                  <Flame className="h-3.5 w-3.5 text-orange-600" />
                  Atiende urgencias
                </span>
              )}
            </div>

            <h1 className="text-2xl font-extrabold text-slate-950 sm:text-3xl">
              {prestador.nombre}
            </h1>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-blue-800" />
                {prestador.barrioZona}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-blue-800" />
                Responde: {prestador.tiempoRespuesta}
              </span>
            </div>
          </div>

          {/* Métricas de confianza */}
          <div className="grid grid-cols-3 gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-3 text-center">
            <div>
              <p className="flex items-center justify-center gap-1 text-base font-extrabold text-slate-950">
                <Star className="h-4 w-4 fill-orange-500 text-orange-500" />
                {promedio.toFixed(1)}
              </p>
              <p className="text-[10px] text-slate-500">{total} reseñas</p>
            </div>
            <div className="border-x border-slate-200 px-2">
              <p className="text-base font-extrabold text-blue-950">
                {prestador.trabajosCompletados}
              </p>
              <p className="text-[10px] text-slate-500">Trabajos</p>
            </div>
            <div>
              <p className="text-base font-extrabold text-orange-600">
                {prestador.porcentajeCumplimiento}%
              </p>
              <p className="text-[10px] text-slate-500">Cumple precio</p>
            </div>
          </div>
        </div>

        <p className="text-sm leading-relaxed text-slate-700">{prestador.descripcion}</p>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-800">
          <strong>Política de visita y presupuesto:</strong> {prestador.textoVisita}
        </div>

        {/* Herramienta viral para el prestador */}
        <div className="border-t border-slate-100 pt-4">
          <p className="mb-2 text-[11px] font-bold uppercase tracking-wide text-slate-500">
            Vidriera compartible del prestador
          </p>
          <TarjetaPrestadorCanvas
            prestador={prestador}
            rubroNombre={rubroLabel}
            promedio={promedio}
            totalResenas={total}
          />
        </div>
      </section>

      {/* Sponsor compacto contextual */}
      <SponsorBanner indice={1} compacto />

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Columna izquierda: Tarifario Paquetizado + Reseñas Verificadas */}
        <div className="space-y-6 lg:col-span-3">
          {/* Packs con precio claro */}
          <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
            <div>
              <h2 className="text-base font-extrabold text-slate-950">
                Servicios Paquetizados (Tarifas de Referencia)
              </h2>
              <p className="text-xs text-slate-500">
                Valores orientativos claros para evitar sorpresas. Tocá uno para seleccionarlo.
              </p>
            </div>

            <div className="space-y-3">
              {prestador.packs.map((pack) => {
                const elegido = packSeleccionado === pack.id;
                return (
                  <div
                    key={pack.id}
                    onClick={() => setPackSeleccionado(elegido ? '' : pack.id)}
                    className={`cursor-pointer rounded-xl border p-4 transition ${
                      elegido
                        ? 'border-orange-500 bg-orange-50/70 ring-1 ring-orange-500'
                        : 'border-slate-200 bg-slate-50/50 hover:border-blue-400'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-950">{pack.titulo}</h3>
                      {estaLogueado ? (
                        <span className="rounded-lg bg-blue-950 px-2.5 py-1 text-xs font-extrabold text-white">
                          Desde {formatearARS(pack.precioDesde)}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            abrirModalAuth(
                              'Creá tu cuenta gratis para desbloquear las tarifas de referencia.'
                            );
                          }}
                          className="inline-flex items-center gap-1 rounded-lg bg-orange-100 px-2.5 py-1 text-xs font-extrabold text-orange-800 hover:bg-orange-200"
                        >
                          <Lock className="h-3 w-3" />
                          Ver tarifa (gratis)
                        </button>
                      )}
                    </div>
                    <p className="mt-1 text-xs text-slate-600">{pack.descripcion}</p>
                    <p className="mt-2 text-[11px] text-slate-500">
                      Modalidad: {pack.unidad} · Tiempo est.: {pack.tiempoEstimado}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Reseñas Verificadas */}
          <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-slate-950">
                  Reseñas de Trabajos Verificados ({resenasPrestador.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Solo pueden calificar quienes completaron una solicitud registrada en la app.
                </p>
              </div>
              <ShieldCheck className="h-5 w-5 text-blue-800" />
            </div>

            {resenasPrestador.length === 0 ? (
              <p className="rounded-xl bg-slate-50 p-4 text-xs text-slate-600">
                Este prestador aún no tiene reseñas cerradas en la plataforma.
              </p>
            ) : (
              <div className="space-y-3">
                {resenasPrestador.map((res) => (
                  <div
                    key={res.id}
                    className="space-y-2 rounded-xl border border-slate-100 bg-slate-50 p-4"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-950">
                        {res.autorNombre}
                      </span>
                      <span className="inline-flex items-center gap-1 text-xs font-extrabold text-orange-600">
                        <Star className="h-3.5 w-3.5 fill-orange-500 text-orange-500" />
                        {res.puntaje}.0
                      </span>
                    </div>
                    <p className="text-xs text-slate-700">{res.comentario}</p>
                    <div className="flex flex-wrap gap-2 text-[10px] font-bold text-blue-900">
                      {res.puntualidad && (
                        <span className="rounded bg-blue-100 px-2 py-0.5">
                          ✓ Llegó puntual
                        </span>
                      )}
                      {res.precioAcordado && (
                        <span className="rounded bg-blue-100 px-2 py-0.5">
                          ✓ Respetó presupuesto
                        </span>
                      )}
                      <span className="ml-auto text-slate-400">{res.fecha}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Columna derecha: Contacto Directo + Registro de Solicitud */}
        <div className="lg:col-span-2">
          <div className="sticky top-20 space-y-4 rounded-2xl border border-blue-200 bg-white p-5 shadow-xs">
            <h2 className="text-base font-extrabold text-slate-950">
              Contactar o Registrar Trabajo
            </h2>
            <p className="text-xs text-slate-600">
              Registrá tu pedido para habilitar la calificación verificada al terminar, o
              escribile directo por WhatsApp.
            </p>

            {solicitudCreada ? (
              <div className="space-y-3 rounded-xl border border-blue-300 bg-blue-50 p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-blue-950">
                  <CheckCircle2 className="h-5 w-5 text-orange-500" />
                  ¡Solicitud registrada!
                </div>
                <p className="text-xs text-blue-900">
                  Ya quedó asentada en <strong>Mis Solicitudes</strong> para que cuando termine
                  el trabajo puedas dejar tu reseña verificada.
                </p>
                <div className="flex flex-col gap-2 pt-1">
                  <a
                    href={crearLinkWhatsApp(prestador.whatsapp, mensajeDirectoWA)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-extrabold text-white hover:bg-[#1ebe5d]"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Abrir chat en WhatsApp ahora
                  </a>
                  <button
                    type="button"
                    onClick={() => router.push('/solicitudes')}
                    className="rounded-xl border border-blue-900 bg-white px-4 py-2 text-xs font-bold text-blue-950 hover:bg-blue-100"
                  >
                    Ir a Mis Solicitudes
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleEnviarSolicitud} className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700">Tu nombre</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. Cristian K."
                    value={clienteNombre}
                    onChange={(e) => setClienteNombre(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-blue-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    Tu WhatsApp
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="Ej. 3755 412345"
                    value={clienteWhatsapp}
                    onChange={(e) => setClienteWhatsapp(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-blue-800 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700">
                    ¿Qué necesitás resolver? (Barrio + detalle)
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Ej. En Villa Svea, necesito revisar un toma que hace chispa y cambiar dos térmicas."
                    value={detalleTrabajo}
                    onChange={(e) => setDetalleTrabajo(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-blue-800 focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-xs font-extrabold text-white transition hover:bg-orange-600"
                >
                  <Send className="h-3.5 w-3.5" />
                  Registrar pedido y contactar
                </button>
              </form>
            )}

            <div className="border-t border-slate-100 pt-3">
              {estaLogueado ? (
                <a
                  href={crearLinkWhatsApp(prestador.whatsapp, mensajeDirectoWA)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-[#1ebe5d]"
                >
                  <MessageCircle className="h-4 w-4" />
                  Consulta rápida por WhatsApp
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    abrirModalAuth(
                      `Ingresá gratis en 10 segundos para ver el WhatsApp directo de ${prestador.nombre}.`
                    )
                  }
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-slate-800"
                >
                  <Lock className="h-4 w-4 text-orange-400" />
                  Desbloquear WhatsApp directo
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PerfilPrestadorPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs font-semibold text-slate-500">
          Cargando perfil del prestador...
        </div>
      }
    >
      <PerfilPrestadorContenido />
    </Suspense>
  );
}