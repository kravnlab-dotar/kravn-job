'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { BarChart3, QrCode, RotateCcw, Store, UserCheck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useJob } from '@/context/JobContext';

interface MetricaPuntoQR {
  refSlug: string;
  escaneos: number;
  registros: number;
  ultimoEscaneo: string | null;
}

function formatearFechaCorta(iso: string | null): string {
  if (!iso) return '—';
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return '—';
  return fecha.toLocaleDateString('es-AR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function EstadisticasQRAdmin() {
  const { esAdmin } = useJob();
  const [metricas, setMetricas] = useState<MetricaPuntoQR[]>([]);
  const [cargando, setCargando] = useState(true);

  const cargarEstadisticas = useCallback(async () => {
    setCargando(true);

    const [resEscaneos, resPerfiles] = await Promise.all([
      supabase
        .from('qr_escaneos')
        .select('ref_slug, created_at')
        .order('created_at', { ascending: false })
        .limit(5000),
      supabase
        .from('perfiles')
        .select('origen_ref')
        .not('origen_ref', 'is', null),
    ]);

    const mapa = new Map<string, MetricaPuntoQR>();

    (resEscaneos.data ?? []).forEach((row) => {
      const slug = String(row.ref_slug || '').trim();
      if (!slug) return;
      const actual = mapa.get(slug) ?? {
        refSlug: slug,
        escaneos: 0,
        registros: 0,
        ultimoEscaneo: null,
      };
      actual.escaneos += 1;
      if (!actual.ultimoEscaneo && row.created_at) {
        actual.ultimoEscaneo = String(row.created_at);
      }
      mapa.set(slug, actual);
    });

    (resPerfiles.data ?? []).forEach((row) => {
      const slug = String(row.origen_ref || '').trim();
      if (!slug) return;
      const actual = mapa.get(slug) ?? {
        refSlug: slug,
        escaneos: 0,
        registros: 0,
        ultimoEscaneo: null,
      };
      actual.registros += 1;
      mapa.set(slug, actual);
    });

    const ordenadas = Array.from(mapa.values()).sort(
      (a, b) => b.escaneos - a.escaneos || b.registros - a.registros
    );

    setMetricas(ordenadas);
    setCargando(false);
  }, []);

  useEffect(() => {
    if (esAdmin) {
      void cargarEstadisticas();
    }
  }, [esAdmin, cargarEstadisticas]);

  if (!esAdmin) return null;

  const totalEscaneos = metricas.reduce((acc, m) => acc + m.escaneos, 0);
  const totalRegistros = metricas.reduce((acc, m) => acc + m.registros, 0);

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500/15 text-orange-600">
            <BarChart3 className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-slate-950">
              Estadísticas de QR y Difusión Física
            </h2>
            <p className="text-xs text-slate-500">
              Seguimiento por calco de comercio o enlace compartido con parámetro <code>?ref=</code>.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs">
            <span className="inline-flex items-center gap-1 font-bold text-blue-950">
              <QrCode className="h-3.5 w-3.5 text-orange-500" />
              {totalEscaneos} escaneos
            </span>
            <span className="text-slate-300">|</span>
            <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
              <UserCheck className="h-3.5 w-3.5" />
              {totalRegistros} registros
            </span>
          </div>

          <button
            type="button"
            onClick={() => void cargarEstadisticas()}
            title="Actualizar estadísticas QR"
            className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {cargando ? (
        <p className="py-4 text-center text-xs text-slate-500">Cargando métricas de QR...</p>
      ) : metricas.length === 0 ? (
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-center text-xs text-slate-500">
          Todavía no se registraron escaneos con etiqueta <code>?ref=</code>. Apenas alguien
          escanee una calco de mostrador o entre desde un enlace etiquetado, aparecerá acá.
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase text-slate-600">
              <tr>
                <th className="px-3.5 py-2.5">Punto / Calco (?ref=)</th>
                <th className="px-3.5 py-2.5 text-center">Escaneos</th>
                <th className="px-3.5 py-2.5 text-center">Cuentas creadas</th>
                <th className="px-3.5 py-2.5 text-center">Conversión</th>
                <th className="px-3.5 py-2.5 text-right">Último escaneo</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {metricas.map((m) => {
                const conv =
                  m.escaneos > 0 ? Math.round((m.registros / m.escaneos) * 100) : 0;

                return (
                  <tr key={m.refSlug} className="hover:bg-slate-50/80">
                    <td className="px-3.5 py-2.5">
                      <span className="inline-flex items-center gap-1.5 font-mono font-extrabold text-blue-950">
                        <Store className="h-3.5 w-3.5 text-orange-500" />
                        {m.refSlug}
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 text-center font-extrabold text-slate-900">
                      {m.escaneos}
                    </td>
                    <td className="px-3.5 py-2.5 text-center font-extrabold text-emerald-700">
                      {m.registros}
                    </td>
                    <td className="px-3.5 py-2.5 text-center">
                      <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[11px] font-bold text-blue-900">
                        {conv}%
                      </span>
                    </td>
                    <td className="px-3.5 py-2.5 text-right text-[11px] text-slate-500">
                      {formatearFechaCorta(m.ultimoEscaneo)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}