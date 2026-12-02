'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  BadgeCheck,
  Briefcase,
  Calendar,
  CheckCircle2,
  ClipboardList,
  Edit3,
  ExternalLink,
  Eye,
  FileCheck2,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Phone,
  RotateCcw,
  Save,
  ShieldCheck,
  Sparkles,
  User,
  X,
  XCircle,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { eliminarDocumentosDNI, obtenerUrlFirmadaDNI } from '@/lib/storage';
import { useJob } from '@/context/JobContext';
import { formatearTelefonoInternacional } from '@/utils/whatsapp';

interface PerfilRevision {
  id: string;
  nombre: string | null;
  email: string | null;
  dni: string | null;
  whatsapp: string | null;
  direccion: string | null;
  barrio: string | null;
  localidad: string | null;
  provincia: string | null;
  pais: string | null;
  rol: 'vecino' | 'prestador' | 'admin';
  foto_rostro_url: string | null;
  dni_frente_path: string | null;
  dni_dorso_path: string | null;
  identidad_verificada: boolean;
  puntos_confianza: number;
  datos_bloqueados: boolean;
  terminos_aceptados_at: string | null;
  created_at: string;
}

interface EnlacesDNI {
  frente: string | null;
  dorso: string | null;
}

interface ActividadUsuario {
  prestador: {
    id: string;
    slug: string;
    nombre: string;
    rubro: string;
    estado: string;
    verificado: boolean;
    trabajos_completados: number;
  } | null;
  pedidosCount: number;
  solicitudesCount: number;
}

export default function RevisionIdentidadAdmin() {
  const { esAdmin, recargarDatos } = useJob();
  const [perfiles, setPerfiles] = useState<PerfilRevision[]>([]);
  const [cargandoLista, setCargandoLista] = useState(true);
  const [filtro, setFiltro] = useState<'pendientes' | 'verificados' | 'todos'>('todos');
  const [enlacesAbiertos, setEnlacesAbiertos] = useState<Record<string, EnlacesDNI>>({});
  const [cargandoDocId, setCargandoDocId] = useState<string | null>(null);
  const [procesandoId, setProcesandoId] = useState<string | null>(null);

  // Estado del Modal de Perfil Completo 360°
  const [perfilDetalle, setPerfilDetalle] = useState<PerfilRevision | null>(null);
  const [actividadDetalle, setActividadDetalle] = useState<ActividadUsuario | null>(null);
  const [cargandoDetalle, setCargandoDetalle] = useState(false);

  // Estado de edición / rectificación Admin
  const [editandoDatos, setEditandoDatos] = useState(false);
  const [editNombre, setEditNombre] = useState('');
  const [editDni, setEditDni] = useState('');
  const [editWhatsapp, setEditWhatsapp] = useState('');
  const [editDireccion, setEditDireccion] = useState('');
  const [editBarrio, setEditBarrio] = useState('');
  const [editLocalidad, setEditLocalidad] = useState('Oberá');
  const [editProvincia, setEditProvincia] = useState('Misiones');
  const [editPais, setEditPais] = useState('Argentina');
  const [editRol, setEditRol] = useState<'vecino' | 'prestador' | 'admin'>('vecino');
  const [guardandoEdicion, setGuardandoEdicion] = useState(false);
  const [feedbackEdicion, setFeedbackEdicion] = useState<string | null>(null);

  const cargarPerfiles = useCallback(async () => {
    if (!esAdmin) return;
    setCargandoLista(true);

    const { data, error } = await supabase
      .from('perfiles')
      .select('*')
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

  const abrirPerfilCompleto = async (p: PerfilRevision) => {
    setPerfilDetalle(p);
    setEditandoDatos(false);
    setFeedbackEdicion(null);
    setEditNombre(p.nombre || '');
    setEditDni(p.dni || '');
    setEditWhatsapp(p.whatsapp || '');
    setEditDireccion(p.direccion || '');
    setEditBarrio(p.barrio || '');
    setEditLocalidad(p.localidad || 'Oberá');
    setEditProvincia(p.provincia || 'Misiones');
    setEditPais(p.pais || 'Argentina');
    setEditRol(p.rol);
    setCargandoDetalle(true);

    const [urlFrente, urlDorso, resPrest, resPed, resSol] = await Promise.all([
      p.dni_frente_path ? obtenerUrlFirmadaDNI(p.dni_frente_path) : Promise.resolve(null),
      p.dni_dorso_path ? obtenerUrlFirmadaDNI(p.dni_dorso_path) : Promise.resolve(null),
      supabase
        .from('prestadores')
        .select('id, slug, nombre, rubro, estado, verificado, trabajos_completados')
        .eq('user_id', p.id)
        .maybeSingle(),
      supabase
        .from('pedidos_abiertos')
        .select('id', { count: 'exact', head: true })
        .eq('cliente_id', p.id),
      supabase
        .from('solicitudes')
        .select('id', { count: 'exact', head: true })
        .eq('cliente_id', p.id),
    ]);

    setEnlacesAbiertos((prev) => ({
      ...prev,
      [p.id]: { frente: urlFrente, dorso: urlDorso },
    }));

    setActividadDetalle({
      prestador: resPrest.data ?? null,
      pedidosCount: resPed.count ?? 0,
      solicitudesCount: resSol.count ?? 0,
    });
    setCargandoDetalle(false);
  };

  const guardarRectificacionAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!perfilDetalle) return;
    setGuardandoEdicion(true);
    setFeedbackEdicion(null);

    const dniLimpio = editDni.replace(/\D/g, '') || null;
    const whatsappFormateado = editWhatsapp.trim()
      ? formatearTelefonoInternacional(editWhatsapp)
      : null;

    const { data, error } = await supabase
      .from('perfiles')
      .update({
        nombre: editNombre.trim() || null,
        dni: dniLimpio,
        whatsapp: whatsappFormateado,
        direccion: editDireccion.trim() || null,
        barrio: editBarrio.trim() || null,
        localidad: editLocalidad.trim() || 'Oberá',
        provincia: editProvincia.trim() || 'Misiones',
        pais: editPais.trim() || 'Argentina',
        rol: editRol,
      })
      .eq('id', perfilDetalle.id)
      .select('*')
      .single();

    setGuardandoEdicion(false);

    if (error) {
      setFeedbackEdicion(`Error al guardar: ${error.message}`);
      return;
    }

    if (data) {
      const actualizado = data as PerfilRevision;
      setPerfilDetalle(actualizado);
      setPerfiles((prev) => prev.map((item) => (item.id === actualizado.id ? actualizado : item)));
      setEditandoDatos(false);
      setFeedbackEdicion('Datos rectificados y puntos recalculados correctamente.');
      await recargarDatos();
    }
  };

  const aprobarIdentidad = async (p: PerfilRevision) => {
    setProcesandoId(p.id);

    const { data, error } = await supabase
      .from('perfiles')
      .update({ identidad_verificada: true })
      .eq('id', p.id)
      .select('*')
      .single();

    if (!error) {
      await supabase.from('prestadores').update({ verificado: true }).eq('user_id', p.id);
      if (data && perfilDetalle?.id === p.id) {
        setPerfilDetalle(data as PerfilRevision);
      }
      await Promise.all([cargarPerfiles(), recargarDatos()]);
    }

    setProcesandoId(null);
  };

  const rechazarDocumentos = async (p: PerfilRevision) => {
    setProcesandoId(p.id);

    await eliminarDocumentosDNI([p.dni_frente_path, p.dni_dorso_path]);

    const { data, error } = await supabase
    .from('perfiles')
    .update({
        dni_frente_path: null,
        dni_dorso_path: null,
        identidad_verificada: false,
    })
    .eq('id', p.id)
    .select('*')
    .single();

    if (!error) {
      setEnlacesAbiertos((prev) => {
        const copia = { ...prev };
        delete copia[p.id];
        return copia;
      });
      if (data && perfilDetalle?.id === p.id) {
        setPerfilDetalle(data as PerfilRevision);
      }
      await cargarPerfiles();
    }

    setProcesandoId(null);
  };

  const conDocumentosPendientes = perfiles.filter(
    (p) =>
      p.rol !== 'admin' &&
      !p.identidad_verificada &&
      Boolean(p.dni_frente_path || p.dni_dorso_path)
  );

  const perfilesFiltrados = perfiles.filter((p) => {
    if (filtro === 'pendientes') {
      return (
        p.rol !== 'admin' &&
        !p.identidad_verificada &&
        Boolean(p.dni_frente_path || p.dni_dorso_path)
      );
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
              Padrón de Usuarios y Auditoría de Identidad ({perfiles.length})
            </h2>
            <p className="text-xs text-slate-500">
              Inspeccioná perfiles completos, revisá DNI privado y rectificá datos bloqueados.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <div className="flex rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-bold">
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
          No hay usuarios registrados en esta vista.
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
                      <img
                        src={p.foto_rostro_url}
                        alt={p.nombre || 'Rostro'}
                        className="h-12 w-12 rounded-xl border border-slate-300 object-cover"
                      />
                    ) : (
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-950 text-sm font-extrabold text-orange-400">
                        {(p.nombre || 'U').slice(0, 1).toUpperCase()}
                      </div>
                    )}

                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-extrabold text-slate-950">
                          {p.nombre || 'Sin nombre'}
                        </span>
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                            p.rol === 'admin'
                              ? 'bg-orange-500 text-white'
                              : 'bg-slate-200 text-slate-800'
                          }`}
                        >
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
                        · Zona: {[p.barrio, p.localidad].filter(Boolean).join(', ') || '—'} · Email:{' '}
                        {p.email || '—'}
                      </p>
                    </div>
                  </div>

                  {/* Acciones de Auditoría */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => void abrirPerfilCompleto(p)}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-950 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-blue-900"
                    >
                      <User className="h-3.5 w-3.5 text-orange-400" />
                      Ver perfil completo
                    </button>

                    {tieneDNI && (
                      <button
                        type="button"
                        disabled={cargandoDocId === p.id}
                        onClick={() => void verDocumentosDNI(p)}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-100 disabled:opacity-50"
                      >
                        {cargandoDocId === p.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                        DNI rápido
                      </button>
                    )}

                    {!p.identidad_verificada && tieneDNI && (
                      <button
                        type="button"
                        disabled={procesandoId === p.id}
                        onClick={() => void aprobarIdentidad(p)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-700 disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Aprobar (+25 pts)
                      </button>
                    )}
                  </div>
                </div>

                {docs && (
                  <div className="flex flex-wrap items-center gap-3 rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs">
                    <span className="inline-flex items-center gap-1 font-bold text-blue-950">
                      <FileCheck2 className="h-3.5 w-3.5 text-blue-800" />
                      Enlaces temporales (5 min):
                    </span>
                    {docs.frente ? (
                      <a
                        href={docs.frente}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-extrabold text-orange-600 underline"
                      >
                        DNI Frente <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="text-slate-500">Sin frente</span>
                    )}
                    {docs.dorso ? (
                      <a
                        href={docs.dorso}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-extrabold text-orange-600 underline"
                      >
                        DNI Dorso <ExternalLink className="h-3 w-3" />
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

      {/* ========================================================================
          MODAL DE PERFIL COMPLETO 360° (SOLO ADMIN)
      ======================================================================== */}
      {perfilDetalle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/80 p-4 backdrop-blur-xs">
          <div className="relative my-auto max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setPerfilDetalle(null)}
              aria-label="Cerrar ficha"
              className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-5 w-5" />
            </button>

            {/* Encabezado de Ficha */}
            <div className="flex flex-wrap items-center gap-3.5 border-b border-slate-100 pb-4">
              {perfilDetalle.foto_rostro_url ? (
                <a
                  href={perfilDetalle.foto_rostro_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Ampliar foto de rostro"
                >
                  <img
                    src={perfilDetalle.foto_rostro_url}
                    alt={perfilDetalle.nombre || 'Perfil'}
                    className="h-16 w-16 rounded-2xl border border-slate-200 object-cover"
                  />
                </a>
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-950 text-xl font-extrabold text-orange-400">
                  {(perfilDetalle.nombre || 'U').slice(0, 1).toUpperCase()}
                </div>
              )}

              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-extrabold text-slate-950">
                    {perfilDetalle.nombre || 'Sin nombre'}
                  </h3>
                  <span className="rounded bg-blue-950 px-2 py-0.5 text-[10px] font-extrabold uppercase text-white">
                    {perfilDetalle.rol}
                  </span>
                  <span className="rounded bg-orange-100 px-2 py-0.5 text-[10px] font-extrabold text-orange-900">
                    {perfilDetalle.puntos_confianza} / 100 pts
                  </span>
                </div>
                <p className="font-mono text-[11px] text-slate-400">ID: {perfilDetalle.id}</p>
              </div>
            </div>

            {/* Datos Civiles Completos o Formulario de Rectificación */}
            <div className="mt-4 space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide text-slate-700">
                  <Lock className="h-3.5 w-3.5 text-orange-500" />
                  Núcleo Civil Registrado (Vista sin censura)
                </span>

                <button
                  type="button"
                  onClick={() => {
                    setEditandoDatos((prev) => !prev);
                    setFeedbackEdicion(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-50"
                >
                  <Edit3 className="h-3.5 w-3.5 text-blue-900" />
                  {editandoDatos ? 'Cancelar edición' : 'Editar datos bloqueados'}
                </button>
              </div>

              {editandoDatos ? (
                <form
                  onSubmit={guardarRectificacionAdmin}
                  className="space-y-3 rounded-xl border border-orange-200 bg-orange-50/50 p-4 text-xs"
                >
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="font-bold text-slate-700">Nombre y Apellido</label>
                      <input
                        type="text"
                        required
                        value={editNombre}
                        onChange={(e) => setEditNombre(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700">DNI (solo números)</label>
                      <input
                        type="text"
                        value={editDni}
                        onChange={(e) => setEditDni(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700">WhatsApp (+54)</label>
                      <input
                        type="text"
                        value={editWhatsapp}
                        onChange={(e) => setEditWhatsapp(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-mono"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700">Rol de cuenta</label>
                      <select
                        value={editRol}
                        onChange={(e) =>
                          setEditRol(e.target.value as 'vecino' | 'prestador' | 'admin')
                        }
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5"
                      >
                        <option value="vecino">Vecino / Hogar</option>
                        <option value="prestador">Prestador de Oficios</option>
                        <option value="admin">Administrador</option>
                      </select>
                    </div>
                    <div>
                      <label className="font-bold text-slate-700">Dirección</label>
                      <input
                        type="text"
                        value={editDireccion}
                        onChange={(e) => setEditDireccion(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5"
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700">Barrio / Zona</label>
                      <input
                        type="text"
                        value={editBarrio}
                        onChange={(e) => setEditBarrio(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5"
                      />
                    </div>
                    <div className="grid grid-cols-3 gap-2 sm:col-span-2">
                      <div>
                        <label className="font-bold text-slate-700">Localidad</label>
                        <input
                          type="text"
                          value={editLocalidad}
                          onChange={(e) => setEditLocalidad(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-slate-700">Provincia</label>
                        <input
                          type="text"
                          value={editProvincia}
                          onChange={(e) => setEditProvincia(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
                        />
                      </div>
                      <div>
                        <label className="font-bold text-slate-700">País</label>
                        <input
                          type="text"
                          value={editPais}
                          onChange={(e) => setEditPais(e.target.value)}
                          className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
                        />
                      </div>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={guardandoEdicion}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-blue-950 px-4 py-2 text-xs font-extrabold text-white hover:bg-blue-900 disabled:opacity-50"
                  >
                    <Save className="h-3.5 w-3.5" />
                    {guardandoEdicion ? 'Guardando...' : 'Guardar rectificación Admin'}
                  </button>
                </form>
              ) : (
                <div className="grid gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:grid-cols-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-blue-900" />
                    <span className="text-slate-500">DNI completo:</span>
                    <strong className="font-mono text-slate-950">
                      {perfilDetalle.dni || 'Sin registrar'}
                    </strong>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="h-4 w-4 text-emerald-600" />
                    <span className="text-slate-500">Móvil:</span>
                    <strong className="font-mono text-slate-950">
                      {perfilDetalle.whatsapp
                        ? formatearTelefonoInternacional(perfilDetalle.whatsapp)
                        : 'Sin registrar'}
                    </strong>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-4 w-4 text-slate-500" />
                    <span className="text-slate-500">Email:</span>
                    <strong className="truncate text-slate-950">
                      {perfilDetalle.email || '—'}
                    </strong>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-slate-500" />
                    <span className="text-slate-500">Alta:</span>
                    <strong className="text-slate-950">
                      {new Date(perfilDetalle.created_at).toLocaleDateString('es-AR')}
                    </strong>
                  </div>
                  <div className="flex items-center gap-2 sm:col-span-2">
                    <MapPin className="h-4 w-4 shrink-0 text-orange-500" />
                    <span className="text-slate-500">Domicilio:</span>
                    <strong className="text-slate-950">
                      {[
                        perfilDetalle.direccion,
                        perfilDetalle.barrio,
                        perfilDetalle.localidad,
                        perfilDetalle.provincia,
                        perfilDetalle.pais,
                      ]
                        .filter(Boolean)
                        .join(', ') || '—'}
                    </strong>
                  </div>
                  <div className="flex items-center gap-2 sm:col-span-2">
                    <BadgeCheck className="h-4 w-4 shrink-0 text-emerald-600" />
                    <span className="text-slate-500">Términos y Privacidad:</span>
                    <strong className="text-slate-950">
                      {perfilDetalle.terminos_aceptados_at
                        ? `Aceptados el ${new Date(perfilDetalle.terminos_aceptados_at).toLocaleString('es-AR')}`
                        : 'Registro previo sin marca'}
                    </strong>
                  </div>
                  <div className="flex items-center gap-2 sm:col-span-2">
                    <Sparkles className="h-4 w-4 shrink-0 text-orange-500" />
                    <span className="text-slate-500">Estado:</span>
                    <strong className="text-slate-950">
                      {perfilDetalle.identidad_verificada ? 'Verificado por Admin' : 'Sin aprobar'}
                    </strong>
                  </div>
                </div>
              )}

              {feedbackEdicion && (
                <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                  {feedbackEdicion}
                </p>
              )}

              {/* Documentación Privada (DNI Frente y Dorso) */}
              <div className="space-y-2 rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wide text-slate-700">
                    Documentación Privada (Bucket DNI)
                  </span>
                  {!perfilDetalle.identidad_verificada &&
                    Boolean(perfilDetalle.dni_frente_path || perfilDetalle.dni_dorso_path) && (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={procesandoId === perfilDetalle.id}
                          onClick={() => void aprobarIdentidad(perfilDetalle)}
                          className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-extrabold text-white hover:bg-emerald-700"
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Aprobar (+25 pts)
                        </button>
                        <button
                          type="button"
                          disabled={procesandoId === perfilDetalle.id}
                          onClick={() => void rechazarDocumentos(perfilDetalle)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700 hover:bg-red-100"
                        >
                          <XCircle className="h-3.5 w-3.5" />
                          Pedir reenvío
                        </button>
                      </div>
                    )}
                </div>

                {cargandoDetalle ? (
                  <p className="text-xs text-slate-500">Generando enlaces firmados...</p>
                ) : (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-center text-xs">
                      <p className="mb-1.5 font-bold text-slate-700">DNI Frente</p>
                      {enlacesAbiertos[perfilDetalle.id]?.frente ? (
                        <a
                          href={enlacesAbiertos[perfilDetalle.id].frente!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block space-y-1.5"
                        >
                          <img
                            src={enlacesAbiertos[perfilDetalle.id].frente!}
                            alt="DNI Frente"
                            className="mx-auto h-28 w-full rounded-lg object-cover"
                          />
                          <span className="inline-flex items-center gap-1 font-bold text-orange-600 underline">
                            Ampliar imagen <ExternalLink className="h-3 w-3" />
                          </span>
                        </a>
                      ) : (
                        <p className="py-6 text-slate-400">No adjuntado</p>
                      )}
                    </div>

                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 text-center text-xs">
                      <p className="mb-1.5 font-bold text-slate-700">DNI Dorso</p>
                      {enlacesAbiertos[perfilDetalle.id]?.dorso ? (
                        <a
                          href={enlacesAbiertos[perfilDetalle.id].dorso!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block space-y-1.5"
                        >
                          <img
                            src={enlacesAbiertos[perfilDetalle.id].dorso!}
                            alt="DNI Dorso"
                            className="mx-auto h-28 w-full rounded-lg object-cover"
                          />
                          <span className="inline-flex items-center gap-1 font-bold text-orange-600 underline">
                            Ampliar imagen <ExternalLink className="h-3 w-3" />
                          </span>
                        </a>
                      ) : (
                        <p className="py-6 text-slate-400">No adjuntado</p>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* Actividad y Huella en Kravn Job */}
              <div className="space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
                <span className="inline-flex items-center gap-1.5 font-extrabold uppercase tracking-wide text-slate-700">
                  <ClipboardList className="h-3.5 w-3.5 text-blue-900" />
                  Actividad en la plataforma
                </span>

                {cargandoDetalle || !actividadDetalle ? (
                  <p className="text-slate-500">Consultando historial...</p>
                ) : (
                  <div className="space-y-2 pt-1">
                    {actividadDetalle.prestador ? (
                      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-blue-200 bg-white p-2.5">
                        <div className="flex items-center gap-2">
                          <Briefcase className="h-4 w-4 text-orange-500" />
                          <span>
                            Oficio publicado: <strong>{actividadDetalle.prestador.nombre}</strong> (
                            {actividadDetalle.prestador.rubro}) · Estado:{' '}
                            <strong>{actividadDetalle.prestador.estado}</strong> ·{' '}
                            {actividadDetalle.prestador.trabajos_completados} trabajos
                          </span>
                        </div>
                        <Link
                          href={`/prestador/${actividadDetalle.prestador.slug}`}
                          className="font-bold text-blue-900 underline"
                        >
                          Ver ficha pública
                        </Link>
                      </div>
                    ) : (
                      <p className="text-slate-600">Sin ficha de prestador publicada.</p>
                    )}

                    <p className="text-slate-700">
                      Pedidos abiertos creados: <strong>{actividadDetalle.pedidosCount}</strong> ·
                      Solicitudes directas enviadas: <strong>{actividadDetalle.solicitudesCount}</strong>
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}