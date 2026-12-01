'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MessageCircle,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { useJob } from '@/context/JobContext';
import { EstadoSolicitud } from '@/types/marketplace';
import { formatearARS } from '@/utils/texto';
import { crearLinkWhatsApp } from '@/utils/whatsapp';

export default function SolicitudesPage() {
  const {
    solicitudes,
    prestadores,
    actualizarEstadoSolicitud,
    publicarResena,
  } = useJob();

  const [solicitudCalificandoId, setSolicitudCalificandoId] = useState<string | null>(null);
  const [puntaje, setPuntaje] = useState<number>(5);
  const [comentario, setComentario] = useState('');
  const [puntualidad, setPuntualidad] = useState(true);
  const [precioAcordado, setPrecioAcordado] = useState(true);

  const abrirModalResena = (solicitudId: string) => {
    setSolicitudCalificandoId(solicitudId);
    setPuntaje(5);
    setComentario('');
    setPuntualidad(true);
    setPrecioAcordado(true);
  };

  const handleGuardarResena = (e: React.FormEvent) => {
    e.preventDefault();
    const sol = solicitudes.find((s) => s.id === solicitudCalificandoId);
    if (!sol || !comentario.trim()) return;

    publicarResena({
      solicitudId: sol.id,
      prestadorId: sol.prestadorId,
      autorNombre: sol.clienteNombre,
      puntaje,
      comentario: comentario.trim(),
      puntualidad,
      precioAcordado,
    });

    setSolicitudCalificandoId(null);
  };

  const badgeEstado: Record<EstadoSolicitud, { label: string; clase: string }> = {
    enviada: { label: 'Enviada', clase: 'bg-blue-100 text-blue-900' },
    en_curso: { label: 'En curso', clase: 'bg-orange-100 text-orange-900' },
    completada: { label: 'Completada', clase: 'bg-blue-950 text-white' },
    cancelada: { label: 'Cancelada', clase: 'bg-slate-200 text-slate-700' },
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-950">
            Mis Solicitudes y Reseñas Verificadas
          </h1>
          <p className="text-sm text-slate-600">
            El circuito anti-fraude: solo cuando un trabajo pasa a{' '}
            <strong>Completada</strong> se habilita la calificación pública del prestador.
          </p>
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-extrabold text-blue-950">
          <ShieldCheck className="h-4 w-4 text-orange-500" />
          100% reseñas transaccionales
        </span>
      </div>

      <div className="space-y-4">
        {solicitudes.map((sol) => {
          const badge = badgeEstado[sol.estado];
          const prestador = prestadores.find((p) => p.id === sol.prestadorId);
          const estaCalificando = solicitudCalificandoId === sol.id;

          return (
            <div
              key={sol.id}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold uppercase text-slate-700">
                      {sol.rubroNombre}
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badge.clase}`}>
                      {badge.label}
                    </span>
                    <span className="text-[11px] text-slate-400">{sol.fechaCreacion}</span>
                  </div>

                  <h2 className="mt-1.5 text-lg font-extrabold text-slate-950">
                    {sol.prestadorNombre}
                  </h2>
                  <p className="text-xs text-slate-500">
                    Cliente: <strong>{sol.clienteNombre}</strong> ({sol.clienteWhatsapp})
                  </p>
                </div>

                {sol.presupuestoAcordado && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-right">
                    <p className="text-[10px] font-bold uppercase text-slate-500">
                      Referencia
                    </p>
                    <p className="text-sm font-extrabold text-blue-950">
                      {formatearARS(sol.presupuestoAcordado)}
                    </p>
                  </div>
                )}
              </div>

              <div className="space-y-1 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                {sol.packElegido && (
                  <p>
                    <strong>Servicio elegido:</strong> {sol.packElegido}
                  </p>
                )}
                <p>
                  <strong>Detalle:</strong> {sol.detalleTrabajo}
                </p>
              </div>

              {/* Controles de flujo */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                <div className="flex flex-wrap gap-2">
                  {sol.estado === 'enviada' && (
                    <button
                      type="button"
                      onClick={() => actualizarEstadoSolicitud(sol.id, 'en_curso')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-orange-600"
                    >
                      <Clock className="h-3.5 w-3.5" />
                      Marcar En Curso
                    </button>
                  )}

                  {(sol.estado === 'enviada' || sol.estado === 'en_curso') && (
                    <button
                      type="button"
                      onClick={() => actualizarEstadoSolicitud(sol.id, 'completada')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-950 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-blue-900"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5 text-orange-400" />
                      Marcar Trabajo Completado
                    </button>
                  )}

                  {sol.estado === 'completada' && !sol.tieneResena && !estaCalificando && (
                    <button
                      type="button"
                      onClick={() => abrirModalResena(sol.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2 text-xs font-extrabold text-white shadow-xs hover:bg-orange-600"
                    >
                      <Star className="h-3.5 w-3.5 fill-white" />
                      Dejar Reseña Verificada
                    </button>
                  )}

                  {sol.tieneResena && (
                    <span className="inline-flex items-center gap-1.5 rounded-xl border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-bold text-blue-900">
                      <CheckCircle2 className="h-3.5 w-3.5 text-orange-500" />
                      Reseña verificada publicada
                    </span>
                  )}
                </div>

                {prestador && (
                  <a
                    href={crearLinkWhatsApp(
                      prestador.whatsapp,
                      `Hola ${prestador.nombre}, te escribo por mi solicitud en Kravn Job: ${sol.detalleTrabajo}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#25D366] px-3.5 py-2 text-xs font-extrabold text-white hover:bg-[#1ebe5d]"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    WhatsApp
                  </a>
                )}
              </div>

              {/* Formulario inline de Reseña Verificada */}
              {estaCalificando && (
                <form
                  onSubmit={handleGuardarResena}
                  className="space-y-3 rounded-2xl border border-orange-300 bg-orange-50/70 p-4"
                >
                  <p className="text-xs font-extrabold uppercase text-blue-950">
                    Calificar trabajo de {sol.prestadorNombre}
                  </p>

                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-700">Puntaje:</span>
                    {[1, 2, 3, 4, 5].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setPuntaje(num)}
                        className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-extrabold transition ${
                          puntaje >= num
                            ? 'bg-orange-500 text-white'
                            : 'border border-slate-200 bg-white text-slate-400'
                        }`}
                      >
                        <Star className="h-3.5 w-3.5 fill-current" />
                        {num}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-4 text-xs text-slate-800">
                    <label className="flex cursor-pointer items-center gap-2 font-medium">
                      <input
                        type="checkbox"
                        checked={puntualidad}
                        onChange={(e) => setPuntualidad(e.target.checked)}
                        className="rounded border-slate-300 text-blue-900"
                      />
                      Llegó en el horario acordado
                    </label>

                    <label className="flex cursor-pointer items-center gap-2 font-medium">
                      <input
                        type="checkbox"
                        checked={precioAcordado}
                        onChange={(e) => setPrecioAcordado(e.target.checked)}
                        className="rounded border-slate-300 text-blue-900"
                      />
                      Respetó el presupuesto pactado
                    </label>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700">
                      Tu experiencia (ayuda a otros vecinos)
                    </label>
                    <textarea
                      required
                      rows={2}
                      placeholder="Ej. Muy prolijo, cumplió en tiempo y forma y dejó todo limpio."
                      value={comentario}
                      onChange={(e) => setComentario(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs"
                    />
                  </div>

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setSolicitudCalificandoId(null)}
                      className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700"
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-blue-950 px-4 py-2 text-xs font-extrabold text-white hover:bg-blue-900"
                    >
                      Publicar Reseña Verificada
                    </button>
                  </div>
                </form>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}