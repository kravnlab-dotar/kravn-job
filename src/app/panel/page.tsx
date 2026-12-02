'use client';

import Link from 'next/link';
import {
  BadgeCheck,
  Check,
  Pause,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useJob } from '@/context/JobContext';
import RevisionIdentidadAdmin from '@/components/admin/RevisionIdentidadAdmin';
import GestionRubrosAdmin from '@/components/admin/GestionRubrosAdmin';
import GestionSponsorsAdmin from '@/components/admin/GestionSponsorsAdmin';
import GeneradorQRAdmin from '@/components/admin/GeneradorQRAdmin';
import EstadisticasQRAdmin from '@/components/admin/EstadisticasQRAdmin';

export default function PanelAdminPage() {
  const {
    prestadores,
    pedidos,
    solicitudes,
    resenas,
    rubros,
    cambiarEstadoPrestador,
    toggleVerificarPrestador,
    eliminarPrestadorSoft,
    cambiarEstadoPedido,
    resetDemo,
    esAdmin,
    cargando,
  } = useJob();

  if (!cargando && !esAdmin) {
    return (
      <div className="mx-auto max-w-md space-y-3 rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <h1 className="text-lg font-extrabold text-slate-950">Acceso restringido</h1>
        <p className="text-xs text-slate-600">
          Esta consola es exclusiva para la administración de Kravn Job.
        </p>
      </div>
    );
  }

  const activos = prestadores.filter((p) => p.activo);
  const pendientesCount = activos.filter((p) => p.estado === 'pendiente').length;
  const aprobadosCount = activos.filter((p) => p.estado === 'aprobado').length;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-950">
            Panel de Moderación y Control
          </h1>
          <p className="text-xs text-slate-600">
            Curaduría de prestadores, verificación de identidad y seguimiento de pedidos.
          </p>
        </div>

        <button
          type="button"
          onClick={resetDemo}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
        >
          <RotateCcw className="h-3.5 w-3.5 text-orange-500" />
          Reiniciar datos Demo
        </button>
      </div>

      {/* KPIs rápidos */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-bold uppercase text-slate-500">Activos online</p>
          <p className="mt-1 text-2xl font-extrabold text-blue-950">{aprobadosCount}</p>
        </div>
        <div className="rounded-2xl border border-orange-200 bg-orange-50/70 p-4">
          <p className="text-[11px] font-bold uppercase text-orange-900">Pendientes alta</p>
          <p className="mt-1 text-2xl font-extrabold text-orange-600">{pendientesCount}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-bold uppercase text-slate-500">Pedidos abiertos</p>
          <p className="mt-1 text-2xl font-extrabold text-slate-950">
            {pedidos.filter((p) => p.estado === 'abierto').length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4">
          <p className="text-[11px] font-bold uppercase text-slate-500">
            Solicitudes / Reseñas
          </p>
          <p className="mt-1 text-2xl font-extrabold text-slate-950">
            {solicitudes.length} / {resenas.length}
          </p>
        </div>
      </div>

      {/* Auditoría de DNI privado y puntaje de confianza */}
      <RevisionIdentidadAdmin />

      {/* Gestión de etiquetas de rubros de servicios */}
      <GestionRubrosAdmin />

      {/* Gestión de publicidades y auspiciantes comerciales */}
      <GestionSponsorsAdmin />

      {/* Kit QR para calcos, tarjetas y difusión física en comercios */}
      <GeneradorQRAdmin />

      {/* Estadísticas de escaneos y registros por punto QR */}
      <EstadisticasQRAdmin />

      {/* Gestión de Prestadores */}
      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-base font-extrabold text-slate-950">
          Plantel de Prestadores ({activos.length})
        </h2>

        <div className="space-y-3">
          {activos.map((p) => {
            const rubro = rubros.find((r) => r.id === p.rubroId);
            return (
              <div
                key={p.id}
                className="flex flex-col justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="rounded bg-blue-950 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                      {rubro?.nombre || p.rubroId}
                    </span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        p.estado === 'aprobado'
                          ? 'bg-blue-100 text-blue-950'
                          : p.estado === 'pendiente'
                          ? 'bg-orange-100 text-orange-900'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {p.estado.toUpperCase()}
                    </span>
                    {p.verificado && (
                      <span className="inline-flex items-center gap-0.5 rounded bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-900">
                        <BadgeCheck className="h-3 w-3" />
                        Verificado
                      </span>
                    )}
                  </div>

                  <Link
                    href={`/prestador/${p.slug}`}
                    className="block text-sm font-extrabold text-slate-950 hover:text-orange-600"
                  >
                    {p.nombre}
                  </Link>
                  <p className="text-xs text-slate-600">
                    WhatsApp: <strong>{p.whatsapp}</strong> · Zona: {p.barrioZona}
                  </p>
                </div>

                {/* Acciones de moderación */}
                <div className="flex flex-wrap items-center gap-1.5">
                  {p.estado !== 'aprobado' && (
                    <button
                      type="button"
                      onClick={() => cambiarEstadoPrestador(p.id, 'aprobado')}
                      className="inline-flex items-center gap-1 rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-orange-600"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Aprobar
                    </button>
                  )}

                  {p.estado === 'aprobado' && (
                    <button
                      type="button"
                      onClick={() => cambiarEstadoPrestador(p.id, 'pausado')}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                    >
                      <Pause className="h-3.5 w-3.5" />
                      Pausar
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => toggleVerificarPrestador(p.id)}
                    className={`inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                      p.verificado
                        ? 'bg-blue-100 text-blue-950 hover:bg-blue-200'
                        : 'border border-blue-300 bg-white text-blue-900 hover:bg-blue-50'
                    }`}
                  >
                    <BadgeCheck className="h-3.5 w-3.5" />
                    {p.verificado ? 'Quitar badge' : 'Verificar'}
                  </button>

                  <button
                    type="button"
                    onClick={() => eliminarPrestadorSoft(p.id)}
                    title="Baja lógica (Soft Delete)"
                    className="rounded-lg border border-rose-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pedidos Abiertos */}
      <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="text-base font-extrabold text-slate-950">
          Control de Pedidos Abiertos ({pedidos.length})
        </h2>

        <div className="space-y-2.5">
          {pedidos.map((ped) => {
            const rubro = rubros.find((r) => r.id === ped.rubroId);
            return (
              <div
                key={ped.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 p-3.5 text-xs"
              >
                <div>
                  <span className="font-bold text-orange-600">
                    {rubro?.nombre || ped.rubroId}
                  </span>{' '}
                  · <strong className="text-slate-950">{ped.titulo}</strong>
                  <p className="text-slate-500">
                    {ped.clienteNombre} ({ped.clienteWhatsapp}) · {ped.barrioZona} ·{' '}
                    {ped.postulacionesCount} postulados
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      ped.estado === 'abierto'
                        ? 'bg-blue-950 text-white'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {ped.estado}
                  </span>

                  {ped.estado === 'abierto' && (
                    <button
                      type="button"
                      onClick={() => cambiarEstadoPedido(ped.id, 'cerrado')}
                      className="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-100"
                    >
                      Cerrar pedido
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}