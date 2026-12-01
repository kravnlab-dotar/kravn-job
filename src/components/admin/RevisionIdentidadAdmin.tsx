'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  BadgeCheck,
  CheckCircle2,
  ExternalLink,
  Eye,
  FileCheck2,
  Loader2,
  RotateCcw,
  ShieldCheck,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { obtenerUrlFirmadaDNI } from '@/lib/storage';
import { useJob } from '@/context/JobContext';
import { formatearTelefonoInternacional } from '@/utils/whatsapp';

interface PerfilRevision {
  id: string;
  nombre: string | null;
  email: string | null;
  dni: string | null;
  whatsapp: string | null;
  barrio: string | null;
  rol: 'vecino' | 'prestador' | 'admin';
  foto_rostro_url: string | null;
  dni_frente_path: string | null;
  dni_dorso_path: string | null;
  identidad_verificada: boolean;
  puntos_confianza: number;
  created_at: string;
}

interface EnlacesDNI {
  frente: string | null;
  dorso: string | null;
}

export default function RevisionIdentidadAdmin() {
  const { esAdmin, recargarDatos } = useJob();
  const [perfiles, setPerfiles] = useState<PerfilRevision[]>([]);
  const [cargandoLista, setCargandoLista] = useState(true);
  const [filtro, setFiltro] = useState<'pendientes' | 'verificados' | 'todos'>('pendientes');
  const [enlacesAbiertos, setEnlacesAbiertos] = useState<Record<string, EnlacesDNI>>({});
  const [cargandoDocId, setCargandoDocId] = useState<string | null>(null);
  const [procesandoId, setProcesandoId] = useState<string | null>(null);

  const cargarPerfiles = useCallback(async () => {
    if (!esAdmin) return;
    setCargandoLista(true);

    const { data, error } = await supabase
      .from('perfiles')
      .select(
        'id, nombre, email, dni, whatsapp, barrio, rol, foto_rostro_url, dni_frente_path, dni_dorso_path, identidad_verificada, puntos_confianza, created_at'
      )
      .neq('rol', 'admin')
      .order('created_at', { ascending: false });

    if (!error && data) {
      setPerfiles(data as PerfilRevision[]);
    }
    setCargandoLista(false);
  }, [esAdmin]);

  useEffect(() => {
    void cargarPerfiles();
  }, [cargarPerfiles]);

  if (!esAdmin) return null;

  const verDocumentosDNI = async (p: PerfilRevision) => {
    setCargandoDocId(p.id);
    const [urlFrente, urlDorso] = await Promise.all([
      p.dni_frente_path ? obtenerUrlFirmadaDNI(p.dni_frente_path) : Promise.resolve(null),
      p.dni_dorso_path ? obtenerUrlFirmadaDNI(p.dni_dorso_path) : Promise.resolve(null),
    ]);

    setEnlacesAbiertos((prev) => ({
      ...prev,
      [p.id]: { frente: urlFrente, dorso: urlDorso },
    }));
    setCargandoDocId(null);
  };

  const aprobarIdentidad = async (p: PerfilRevision) => {
    setProcesandoId(p.id);

    const { error } = await supabase
      .from('perfiles')
      .update({ identidad_verificada: true })
      .eq('id', p.id);

    if (!error) {
      // Si el usuario tiene ficha de prestador vinculada, sincroniza también su insignia
      await supabase
        .from('prestadores')
        .update({ verificado: true })
        .eq('user_id', p.id);

      await Promise.all([cargarPerfiles(), recargarDatos()]);
    }

    setProcesandoId(null);
  };

  const rechazarDocumentos = async (p: PerfilRevision) => {
    setProcesandoId(p.id);

    const { error } = await supabase
      .from('perfiles')
      .update({
        dni_frente_path: null,
        dni_dorso_path: null,
        identidad_verificada: false,
      })
      .eq('id', p.id);

    if (!error) {
      setEnlacesAbiertos((prev) => {
        const copia = { ...prev };
        delete copia[p.id];
        return copia;
      });
      await cargarPerfiles();
    }

    setProcesandoId(null);
  };

  const conDocumentosPendientes = perfiles.filter(
    (p) => !p.identidad_verificada && Boolean(p.dni_frente_path || p.dni_dorso_path)
  );

  const perfilesFiltrados = perfiles.filter((p) => {
    if (filtro === 'pendientes') {
      return !p.identidad_verificada && Boolean(p.dni_frente_path || p.dni_dorso_path);
    }
    if (filtro === 'verificados') {
      return p.identidad_verificada;
    }
    return true;
  });

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-950 text-orange-400">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-slate-950">
              Auditoría de Identidad y DNI ({conDocumentosPendientes.length} por revisar)
            </h2>
            <p className="text-xs text-slate-500">
              Contrastá selfie y DNI privado antes de otorgar el sello verificado (+25 pts).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setFiltro('pendientes')}
              className={`rounded-lg px-2.5 py-1 transition ${
                filtro === 'pendientes'
                  ? 'bg-orange-500 text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Con DNI pendiente ({conDocumentosPendientes.length})
            </button>
            <button
              type="button"
              onClick={() => setFiltro('verificados')}
              className={`rounded-lg px-2.5 py-1 transition ${
                filtro === 'verificados'
                  ? 'bg-blue-950 text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Verificados
            </button>
            <button
              type="button"
              onClick={() => setFiltro('todos')}
              className={`rounded-lg px-2.5 py-1 transition ${
                filtro === 'todos'
                  ? 'bg-blue-950 text-white'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              Todos ({perfiles.length})
            </button>
          </div>

          <button
            type="button"
            onClick={() => void cargarPerfiles()}
            title="Actualizar lista"
            className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {cargandoLista ? (
        <div className="py-6 text-center text-xs font-semibold text-slate-500">
          Cargando registros de identidad...
        </div>
      ) : perfilesFiltrados.length === 0 ? (
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-5 text-center text-xs text-slate-500">
          {filtro === 'pendientes'
            ? 'No hay documentos de DNI pendientes de revisión en este momento.'
            : 'No hay usuarios registrados en esta vista.'}
        </div>
      ) : (
        <div className="space-y-3">
          {perfilesFiltrados.map((p) => {
            const docs = enlacesAbiertos[p.id];
            const tieneDNI = Boolean(p.dni_frente_path || p.dni_dorso_path);

            return (
              <div
                key={p.id}
                className="space-y-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {p.foto_rostro_url ? (
                      <a
                        href={p.foto_rostro_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Ver selfie ampliada"
                      >
                        <img
                          src={p.foto_rostro_url}
                          alt={p.nombre || 'Rostro'}
                          className="h-12 w-12 rounded-xl border border-slate-300 object-cover"
                        />
                      </a>
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-200 text-xs font-extrabold text-slate-600">
                        Sin foto
                      </div>
                    )}

                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-extrabold text-slate-950">
                          {p.nombre || 'Sin nombre'}
                        </span>
                        <span className="rounded bg-slate-200 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-800">
                          {p.rol}
                        </span>
                        <span className="rounded bg-blue-950 px-2 py-0.5 text-[10px] font-extrabold text-white">
                          {p.puntos_confianza} pts
                        </span>
                        {p.identidad_verificada && (
                          <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-900">
                            <BadgeCheck className="h-3 w-3" />
                            Identidad Aprobada
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-xs text-slate-600">
                        DNI: <strong className="font-mono">{p.dni || 'No cargado'}</strong> ·
                        Móvil:{' '}
                        <strong className="font-mono">
                          {p.whatsapp ? formatearTelefonoInternacional(p.whatsapp) : '—'}
                        </strong>{' '}
                        · Barrio: {p.barrio || '—'}
                      </p>
                    </div>
                  </div>

                  {/* Botones de revisión y aprobación */}
                  <div className="flex flex-wrap items-center gap-2">
                    {tieneDNI && (
                      <button
                        type="button"
                        disabled={cargandoDocId === p.id}
                        onClick={() => void verDocumentosDNI(p)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-blue-900 bg-white px-3 py-1.5 text-xs font-bold text-blue-950 hover:bg-blue-50 disabled:opacity-50"
                      >
                        {cargandoDocId === p.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                        Ver DNI privado
                      </button>
                    )}

                    {!p.identidad_verificada && tieneDNI && (
                      <>
                        <button
                          type="button"
                          disabled={procesandoId === p.id}
                          onClick={() => void aprobarIdentidad(p)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Aprobar (+25 pts)
                        </button>

                        <button
                          type="button"
                          disabled={procesandoId === p.id}
                          onClick={() => void rechazarDocumentos(p)}
                          title="Limpia las fotos para que vuelva a subirlas nítidas"
                          className="inline-flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-50"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Pedir reenvío
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Enlaces temporales firmados (5 minutos) cuando el Admin pide ver DNI */}
                {docs && (
                  <div className="flex flex-wrap items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs">
                    <span className="inline-flex items-center gap-1 font-bold text-blue-950">
                      <FileCheck2 className="h-3.5 w-3.5 text-blue-800" />
                      Enlaces temporales (expiran en 5 min):
                    </span>
                    {docs.frente ? (
                      <a
                        href={docs.frente}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-extrabold text-orange-600 underline hover:text-orange-700"
                      >
                        Abrir DNI Frente <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="text-slate-500">Sin frente</span>
                    )}
                    {docs.dorso ? (
                      <a
                        href={docs.dorso}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-extrabold text-orange-600 underline hover:text-orange-700"
                      >
                        Abrir DNI Dorso <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="text-slate-500">Sin dorso</span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}