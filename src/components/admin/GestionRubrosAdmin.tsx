'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Database,
  Edit2,
  Eye,
  EyeOff,
  Plus,
  RotateCcw,
  Tag,
  X,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useJob } from '@/context/JobContext';
import { RUBROS } from '@/data/rubros';
import { generarSlug } from '@/utils/texto';

export interface RubroDB {
  id: string;
  nombre: string;
  descripcion_corta: string | null;
  activo: boolean;
  orden: number;
}

export default function GestionRubrosAdmin() {
  const { esAdmin, recargarDatos } = useJob();
  const [rubros, setRubros] = useState<RubroDB[]>([]);
  const [cargando, setCargando] = useState(true);
  const [tablaVaciaEnDB, setTablaVaciaEnDB] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [okMsg, setOkMsg] = useState<string | null>(null);

  // Alta nueva etiqueta
  const [nuevoNombre, setNuevoNombre] = useState('');
  const [nuevaDesc, setNuevaDesc] = useState('');
  const [guardandoNuevo, setGuardandoNuevo] = useState(false);

  // Edición en línea
  const [editId, setEditId] = useState<string | null>(null);
  const [editNombre, setEditNombre] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editOrden, setEditOrden] = useState<number>(0);

  const cargarRubros = useCallback(async () => {
    setCargando(true);
    setErrorMsg(null);

    const { data, error } = await supabase
      .from('rubros')
      .select('id, nombre, descripcion_corta, activo, orden')
      .order('orden', { ascending: true })
      .order('nombre', { ascending: true });

    if (error) {
      setErrorMsg(`No se pudo leer la tabla rubros: ${error.message}`);
      // Muestra los rubros locales como referencia visual
      setRubros(
        RUBROS.map((r, idx) => ({
          id: r.id,
          nombre: r.nombre,
          descripcion_corta: r.descripcion,
          activo: true,
          orden: idx + 1,
        }))
      );
      setTablaVaciaEnDB(true);
    } else if (data && data.length > 0) {
      setRubros(data as RubroDB[]);
      setTablaVaciaEnDB(false);
    } else {
      // Tabla existe pero está vacía: mostramos los base como referencia
      setRubros(
        RUBROS.map((r, idx) => ({
          id: r.id,
          nombre: r.nombre,
          descripcion_corta: r.descripcion,
          activo: true,
          orden: idx + 1,
        }))
      );
      setTablaVaciaEnDB(true);
    }

    setCargando(false);
  }, []);

  useEffect(() => {
    void cargarRubros();
  }, [cargarRubros]);

  if (!esAdmin) return null;

  const sincronizarRubrosBase = async () => {
    setGuardandoNuevo(true);
    setErrorMsg(null);
    setOkMsg(null);

    const payload = RUBROS.map((r, idx) => ({
      id: r.id,
      nombre: r.nombre,
      descripcion_corta: r.descripcion,
      activo: true,
      orden: idx + 1,
    }));

    const { error } = await supabase.from('rubros').upsert(payload, { onConflict: 'id' });
    setGuardandoNuevo(false);

    if (error) {
      setErrorMsg(`Error al sincronizar rubros base: ${error.message}`);
      return;
    }

    setOkMsg('Rubros base sincronizados en la base de datos.');
    await cargarRubros();
    await recargarDatos();
  };

  const crearRubro = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nuevoNombre.trim()) return;
    setGuardandoNuevo(true);
    setErrorMsg(null);
    setOkMsg(null);

    const slugId = generarSlug(nuevoNombre.trim());
    if (!slugId) {
      setGuardandoNuevo(false);
      setErrorMsg('Ingresá un nombre válido con letras o números.');
      return;
    }

    if (rubros.some((r) => r.id === slugId)) {
      setGuardandoNuevo(false);
      setErrorMsg(`Ya existe una etiqueta con el identificador "${slugId}".`);
      return;
    }

    const siguienteOrden =
      rubros.length > 0 ? Math.max(...rubros.map((r) => r.orden)) + 1 : 1;

    const { error } = await supabase.from('rubros').insert({
      id: slugId,
      nombre: nuevoNombre.trim(),
      descripcion_corta: nuevaDesc.trim() || null,
      activo: true,
      orden: siguienteOrden,
    });

    setGuardandoNuevo(false);

    if (error) {
      setErrorMsg(`No se pudo agregar el rubro: ${error.message}`);
      return;
    }

    setOkMsg(`Etiqueta "${nuevoNombre.trim()}" agregada correctamente.`);
    setNuevoNombre('');
    setNuevaDesc('');
    await cargarRubros();
    await recargarDatos();
  };

  const iniciarEdicion = (r: RubroDB) => {
    setEditId(r.id);
    setEditNombre(r.nombre);
    setEditDesc(r.descripcion_corta || '');
    setEditOrden(r.orden);
    setErrorMsg(null);
    setOkMsg(null);
  };

  const guardarEdicion = async (id: string) => {
    if (!editNombre.trim()) return;
    setErrorMsg(null);

    const { error } = await supabase
      .from('rubros')
      .update({
        nombre: editNombre.trim(),
        descripcion_corta: editDesc.trim() || null,
        orden: Number(editOrden) || 0,
      })
      .eq('id', id);

    if (error) {
      setErrorMsg(`Error al editar rubro: ${error.message}`);
      return;
    }

    setEditId(null);
    setOkMsg('Rubro actualizado.');
    await cargarRubros();
    await recargarDatos();
  };

  const toggleActivo = async (r: RubroDB) => {
    setErrorMsg(null);
    const { error } = await supabase
      .from('rubros')
      .update({ activo: !r.activo })
      .eq('id', r.id);

    if (error) {
      setErrorMsg(`Error al cambiar visibilidad: ${error.message}`);
      return;
    }

    await cargarRubros();
    await recargarDatos();
  };

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500/15 text-orange-600">
            <Tag className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-slate-950">
              Gestión de Etiquetas y Rubros ({rubros.length})
            </h2>
            <p className="text-xs text-slate-500">
              Consultá las etiquetas existentes, agregá nuevos oficios o pausá categorías.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {tablaVaciaEnDB && (
            <button
              type="button"
              disabled={guardandoNuevo}
              onClick={() => void sincronizarRubrosBase()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-orange-600 disabled:opacity-50"
            >
              <Database className="h-3.5 w-3.5" />
              Guardar rubros base en DB
            </button>
          )}
          <button
            type="button"
            onClick={() => void cargarRubros()}
            title="Recargar etiquetas"
            className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Formulario rápido para agregar nueva etiqueta */}
      <form
        onSubmit={crearRubro}
        className="grid gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-12"
      >
        <input
          type="text"
          required
          placeholder="Nueva etiqueta (ej. Refrigeración Comercial)"
          value={nuevoNombre}
          onChange={(e) => setNuevoNombre(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:col-span-4 focus:border-blue-900 focus:outline-none"
        />
        <input
          type="text"
          placeholder="Descripción breve (ej. Cámaras, heladeras y exhibidoras)"
          value={nuevaDesc}
          onChange={(e) => setNuevaDesc(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:col-span-5 focus:border-blue-900 focus:outline-none"
        />
        <button
          type="submit"
          disabled={guardandoNuevo}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-950 px-3 py-2 text-xs font-extrabold text-white hover:bg-blue-900 disabled:opacity-50 sm:col-span-3"
        >
          <Plus className="h-3.5 w-3.5 text-orange-400" />
          {guardandoNuevo ? 'Creando...' : 'Agregar rubro'}
        </button>
      </form>

      {errorMsg && (
        <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <span>{errorMsg}</span>
        </div>
      )}

      {okMsg && (
        <p className="rounded-xl bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-800">
          {okMsg}
        </p>
      )}

      {/* Listado de referencia de rubros existentes */}
      <div className="space-y-2">
        <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">
          Rubros existentes (Referencia actual)
        </p>

        {cargando ? (
          <p className="py-4 text-center text-xs text-slate-500">Cargando rubros...</p>
        ) : (
          <div className="grid gap-2 sm:grid-cols-2">
            {rubros.map((r) => {
              const enEdicion = editId === r.id;

              return (
                <div
                  key={r.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border p-3 text-xs ${
                    r.activo
                      ? 'border-slate-200 bg-white'
                      : 'border-slate-200 bg-slate-100/80 opacity-65'
                  }`}
                >
                  {enEdicion ? (
                    <div className="flex-1 space-y-1.5">
                      <div className="flex gap-1.5">
                        <input
                          type="number"
                          value={editOrden}
                          onChange={(e) => setEditOrden(Number(e.target.value))}
                          title="Orden"
                          className="w-14 rounded border border-slate-300 px-2 py-1 text-xs"
                        />
                        <input
                          type="text"
                          value={editNombre}
                          onChange={(e) => setEditNombre(e.target.value)}
                          className="flex-1 rounded border border-slate-300 px-2 py-1 font-bold"
                        />
                      </div>
                      <input
                        type="text"
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        placeholder="Descripción corta"
                        className="w-full rounded border border-slate-300 px-2 py-1 text-[11px]"
                      />
                      <div className="flex gap-1.5 pt-1">
                        <button
                          type="button"
                          onClick={() => void guardarEdicion(r.id)}
                          className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white"
                        >
                          <Check className="h-3 w-3" /> Guardar
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditId(null)}
                          className="inline-flex items-center gap-1 rounded border border-slate-300 px-2 py-1 text-[11px] font-bold text-slate-600"
                        >
                          <X className="h-3 w-3" /> Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-bold text-slate-500">
                            #{r.orden}
                          </span>
                          <span className="truncate font-extrabold text-slate-950">{r.nombre}</span>
                          <span className="font-mono text-[10px] text-slate-400">({r.id})</span>
                        </div>
                        {r.descripcion_corta && (
                          <p className="mt-0.5 truncate text-[11px] text-slate-500">
                            {r.descripcion_corta}
                          </p>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          type="button"
                          onClick={() => iniciarEdicion(r)}
                          title="Editar etiqueta"
                          className="rounded-lg border border-slate-200 p-1.5 text-slate-600 hover:bg-slate-50"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => void toggleActivo(r)}
                          title={r.activo ? 'Ocultar etiqueta' : 'Activar etiqueta'}
                          className={`rounded-lg border p-1.5 ${
                            r.activo
                              ? 'border-slate-200 text-blue-900 hover:bg-blue-50'
                              : 'border-orange-200 bg-orange-50 text-orange-700'
                          }`}
                        >
                          {r.activo ? (
                            <Eye className="h-3.5 w-3.5" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}