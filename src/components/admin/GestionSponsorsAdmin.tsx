'use client';

import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  Check,
  Edit2,
  Eye,
  EyeOff,
  ImagePlus,
  Megaphone,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { eliminarImagenPublicaPorUrl, subirImagenMarketplace } from '@/lib/storage';
import { useJob } from '@/context/JobContext';
import { RUBROS } from '@/data/rubros';
import InputMovilAR from '@/components/ui/InputMovilAR';
import { esMovilValidoAR, formatearTelefonoInternacional } from '@/utils/whatsapp';

interface SponsorDB {
  id: string;
  nombre: string;
  badge: string;
  zona: string;
  titulo_oferta: string;
  descripcion: string;
  whatsapp: string;
  rubros: string[];
  imagen_url: string | null;
  es_promo_espacio: boolean;
  activo: boolean;
  orden: number;
}

const IMAGEN_FALLBACK = '/sponsors/_general/sponsor-publicita-tu-negocio.webp';

export default function GestionSponsorsAdmin() {
  const { esAdmin, rubros, recargarDatos } = useJob();
  const listaRubros = rubros.length > 0 ? rubros : RUBROS;

  const [sponsorsDB, setSponsorsDB] = useState<SponsorDB[]>([]);
  const [cargando, setCargando] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [okMsg, setOkMsg] = useState<string | null>(null);

  // Formulario nuevo auspiciante
  const [mostrarFormNuevo, setMostrarFormNuevo] = useState(false);
  const [nombre, setNombre] = useState('');
  const [badge, setBadge] = useState('Auspiciante Local');
  const [zona, setZona] = useState('Oberá · Misiones');
  const [tituloOferta, setTituloOferta] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [rubrosSeleccionados, setRubrosSeleccionados] = useState<string[]>(['_general']);
  const [esPromoEspacio, setEsPromoEspacio] = useState(false);
  const [archivoImagen, setArchivoImagen] = useState<File | null>(null);
  const [previewImagen, setPreviewImagen] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);

  // Edición en línea
  const [editId, setEditId] = useState<string | null>(null);
  const [editNombre, setEditNombre] = useState('');
  const [editBadge, setEditBadge] = useState('');
  const [editZona, setEditZona] = useState('');
  const [editTitulo, setEditTitulo] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editWhatsapp, setEditWhatsapp] = useState('');
  const [editRubros, setEditRubros] = useState<string[]>(['_general']);
  const [editArchivo, setEditArchivo] = useState<File | null>(null);
  const [editPreview, setEditPreview] = useState<string | null>(null);

  const cargarSponsors = useCallback(async () => {
    setCargando(true);
    setErrorMsg(null);

    const { data, error } = await supabase
      .from('sponsors')
      .select('*')
      .order('orden', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      setErrorMsg(`No se pudo leer la tabla sponsors: ${error.message}`);
    } else if (data) {
      setSponsorsDB(data as SponsorDB[]);
    }

    setCargando(false);
  }, []);

  useEffect(() => {
    void cargarSponsors();
  }, [cargarSponsors]);

  if (!esAdmin) return null;

  const toggleRubroLista = (
    rubroId: string,
    actual: string[],
    setter: React.Dispatch<React.SetStateAction<string[]>>
  ) => {
    if (rubroId === '_general') {
      setter(['_general']);
      return;
    }

    const sinGeneral = actual.filter((r) => r !== '_general');
    const existe = sinGeneral.includes(rubroId);
    const nuevaLista = existe
      ? sinGeneral.filter((r) => r !== rubroId)
      : [...sinGeneral, rubroId];

    setter(nuevaLista.length > 0 ? nuevaLista : ['_general']);
  };

  const seleccionarArchivoNuevo = (file: File | null) => {
    setArchivoImagen(file);
    if (file) {
      setPreviewImagen(URL.createObjectURL(file));
    } else {
      setPreviewImagen(null);
    }
  };

  const crearSponsor = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setOkMsg(null);

    if (!nombre.trim() || !tituloOferta.trim() || !descripcion.trim()) {
      setErrorMsg('Completá el nombre del comercio, el título de la oferta y la descripción.');
      return;
    }

    if (!esMovilValidoAR(whatsapp)) {
      setErrorMsg('Completá un WhatsApp válido en formato +54 (cód) número.');
      return;
    }

    setGuardando(true);

    let imagenUrl: string | null = null;
    if (archivoImagen) {
      imagenUrl = await subirImagenMarketplace(archivoImagen, 'sponsors');
      if (!imagenUrl) {
        setGuardando(false);
        setErrorMsg('No se pudo subir la imagen al bucket público.');
        return;
      }
    }

    const { error } = await supabase.from('sponsors').insert({
      nombre: nombre.trim(),
      badge: badge.trim() || 'Auspiciante Local',
      zona: zona.trim() || 'Oberá · Misiones',
      titulo_oferta: tituloOferta.trim(),
      descripcion: descripcion.trim(),
      whatsapp: formatearTelefonoInternacional(whatsapp),
      rubros: rubrosSeleccionados.length > 0 ? rubrosSeleccionados : ['_general'],
      imagen_url: imagenUrl,
      es_promo_espacio: esPromoEspacio,
      activo: true,
      orden: 0,
    });

    setGuardando(false);

    if (error) {
      if (imagenUrl) await eliminarImagenPublicaPorUrl(imagenUrl);
      setErrorMsg(`Error al guardar publicidad: ${error.message}`);
      return;
    }

    setNombre('');
    setBadge('Auspiciante Local');
    setZona('Oberá · Misiones');
    setTituloOferta('');
    setDescripcion('');
    setWhatsapp('');
    setRubrosSeleccionados(['_general']);
    setEsPromoEspacio(false);
    setArchivoImagen(null);
    setPreviewImagen(null);
    setMostrarFormNuevo(false);
    setOkMsg('Publicidad publicada correctamente.');

    await cargarSponsors();
    await recargarDatos();
  };

  const iniciarEdicion = (s: SponsorDB) => {
    setEditId(s.id);
    setEditNombre(s.nombre);
    setEditBadge(s.badge);
    setEditZona(s.zona);
    setEditTitulo(s.titulo_oferta);
    setEditDesc(s.descripcion);
    setEditWhatsapp(formatearTelefonoInternacional(s.whatsapp));
    setEditRubros(s.rubros && s.rubros.length > 0 ? s.rubros : ['_general']);
    setEditArchivo(null);
    setEditPreview(null);
    setErrorMsg(null);
    setOkMsg(null);
  };

  const guardarEdicion = async (s: SponsorDB) => {
    if (!editNombre.trim() || !editTitulo.trim() || !editDesc.trim()) {
      setErrorMsg('Nombre, título y descripción son obligatorios.');
      return;
    }

    if (!esMovilValidoAR(editWhatsapp)) {
      setErrorMsg('Revisá el formato del WhatsApp (+54...).');
      return;
    }

    setGuardando(true);
    setErrorMsg(null);

    let nuevaUrl = s.imagen_url;
    if (editArchivo) {
      const subida = await subirImagenMarketplace(editArchivo, 'sponsors');
      if (!subida) {
        setGuardando(false);
        setErrorMsg('No se pudo subir la nueva imagen.');
        return;
      }
      nuevaUrl = subida;
    }

    const { error } = await supabase
      .from('sponsors')
      .update({
        nombre: editNombre.trim(),
        badge: editBadge.trim() || 'Auspiciante Local',
        zona: editZona.trim() || 'Oberá · Misiones',
        titulo_oferta: editTitulo.trim(),
        descripcion: editDesc.trim(),
        whatsapp: formatearTelefonoInternacional(editWhatsapp),
        rubros: editRubros.length > 0 ? editRubros : ['_general'],
        imagen_url: nuevaUrl,
      })
      .eq('id', s.id);

    setGuardando(false);

    if (error) {
      setErrorMsg(`Error al actualizar publicidad: ${error.message}`);
      return;
    }

    if (editArchivo && s.imagen_url && s.imagen_url !== nuevaUrl) {
      await eliminarImagenPublicaPorUrl(s.imagen_url);
    }

    setEditId(null);
    setEditArchivo(null);
    setEditPreview(null);
    setOkMsg('Publicidad actualizada.');
    await cargarSponsors();
    await recargarDatos();
  };

  const toggleActivo = async (s: SponsorDB) => {
    setErrorMsg(null);
    const { error } = await supabase
      .from('sponsors')
      .update({ activo: !s.activo })
      .eq('id', s.id);

    if (error) {
      setErrorMsg(`Error al cambiar visibilidad: ${error.message}`);
      return;
    }

    await cargarSponsors();
    await recargarDatos();
  };

  const eliminarSponsor = async (s: SponsorDB) => {
    setErrorMsg(null);
    const { error } = await supabase.from('sponsors').delete().eq('id', s.id);

    if (error) {
      setErrorMsg(`No se pudo eliminar: ${error.message}`);
      return;
    }

    if (s.imagen_url) {
      await eliminarImagenPublicaPorUrl(s.imagen_url);
    }

    setOkMsg(`Publicidad de "${s.nombre}" eliminada.`);
    await cargarSponsors();
    await recargarDatos();
  };

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-950 text-orange-400">
            <Megaphone className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-extrabold text-slate-950">
              Gestión de Publicidades y Auspiciantes ({sponsorsDB.length})
            </h2>
            <p className="text-xs text-slate-500">
              Cargá comercios por rubro con foto rectangular (800×450 px · bordes 2 pts).
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setMostrarFormNuevo((prev) => !prev);
              setErrorMsg(null);
              setOkMsg(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-3.5 py-2 text-xs font-extrabold text-white hover:bg-orange-600"
          >
            {mostrarFormNuevo ? (
              <>
                <X className="h-3.5 w-3.5" /> Cerrar formulario
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" /> Nueva publicidad
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => void cargarSponsors()}
            title="Recargar publicidades"
            className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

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

      {/* Formulario de alta con vista previa 50/50 */}
      {mostrarFormNuevo && (
        <form
          onSubmit={crearSponsor}
          className="space-y-4 rounded-2xl border-2 border-blue-900 bg-slate-50/70 p-4 text-xs"
        >
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="font-bold text-slate-700">Nombre del comercio</label>
              <input
                type="text"
                required
                placeholder="Ej. Electro Oberá"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700">Etiqueta superior (Badge)</label>
              <input
                type="text"
                placeholder="Ej. Auspiciante Local"
                value={badge}
                onChange={(e) => setBadge(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700">Zona / Dirección</label>
              <input
                type="text"
                placeholder="Ej. Av. Libertad · Oberá"
                value={zona}
                onChange={(e) => setZona(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="font-bold text-slate-700">Título destacado de la oferta</label>
              <input
                type="text"
                required
                placeholder="Ej. 10% OFF en materiales eléctricos y luminarias"
                value={tituloOferta}
                onChange={(e) => setTituloOferta(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
              />
            </div>

            <div>
              <label className="mb-1 block font-bold text-slate-700">WhatsApp del comercio</label>
              <InputMovilAR value={whatsapp} onChange={setWhatsapp} required variante="light" />
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700">Descripción breve</label>
            <textarea
              required
              rows={2}
              placeholder="Ej. Presupuestos en el acto y envíos sin cargo en Oberá para clientes y prestadores."
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2"
            />
          </div>

          {/* Selección de rubros donde aparece */}
          <div className="space-y-1.5">
            <label className="font-bold text-slate-700">
              ¿En qué rubros se muestra esta publicidad?
            </label>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() =>
                  toggleRubroLista('_general', rubrosSeleccionados, setRubrosSeleccionados)
                }
                className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                  rubrosSeleccionados.includes('_general')
                    ? 'bg-blue-950 text-white'
                    : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                Portada General (Todos los rubros)
              </button>

              {listaRubros.map((r) => {
                const activo = rubrosSeleccionados.includes(r.id);
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() =>
                      toggleRubroLista(r.id, rubrosSeleccionados, setRubrosSeleccionados)
                    }
                    className={`rounded-full px-3 py-1 text-[11px] font-bold transition ${
                      activo
                        ? 'bg-orange-500 text-white'
                        : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    {r.nombre}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Carga de imagen + Vista previa exacta */}
          <div className="grid gap-4 rounded-xl border border-slate-200 bg-white p-3.5 md:grid-cols-2 md:items-center">
            <div className="space-y-2">
              <p className="font-extrabold text-slate-900">
                Imagen rectangular (800×450 px · relación 16:9)
              </p>
              <p className="text-[11px] text-slate-500">
                Se optimiza automáticamente a WebP liviano y se encuadra con bordes redondeados de 2 pts.
              </p>

              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-blue-900 bg-blue-50/60 px-3.5 py-2 text-xs font-extrabold text-blue-950 hover:bg-blue-100">
                <ImagePlus className="h-4 w-4 text-orange-500" />
                {archivoImagen ? `Seleccionada: ${archivoImagen.name}` : 'Elegir imagen (JPG / PNG / WebP)'}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => seleccionarArchivoNuevo(e.target.files?.[0] ?? null)}
                />
              </label>

              <label className="flex cursor-pointer items-center gap-2 pt-1 text-[11px] text-slate-600">
                <input
                  type="checkbox"
                  checked={esPromoEspacio}
                  onChange={(e) => setEsPromoEspacio(e.target.checked)}
                />
                Es placa institucional propia de Kravn Job (botón dirige a contratación de pauta)
              </label>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wide text-slate-400">
                Vista previa del espacio gráfico
              </span>
              <div className="overflow-hidden rounded-[2px] border border-slate-300 bg-slate-100">
                <img
                  src={previewImagen || IMAGEN_FALLBACK}
                  alt="Vista previa sponsor"
                  className="aspect-[16/9] w-full rounded-[2px] object-cover"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={guardando}
            className="w-full rounded-xl bg-blue-950 py-2.5 text-xs font-extrabold text-white hover:bg-blue-900 disabled:opacity-50"
          >
            {guardando ? 'Optimizando imagen y guardando...' : 'Publicar auspiciante'}
          </button>
        </form>
      )}

      {/* Listado de publicidades cargadas */}
      {cargando ? (
        <p className="py-4 text-center text-xs text-slate-500">Cargando publicidades...</p>
      ) : sponsorsDB.length === 0 ? (
        <div className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-center text-xs text-slate-500">
          Todavía no hay auspiciantes pagos cargados. Se está mostrando tu placa genérica{' '}
          <strong>Publicitá tu negocio</strong> por defecto.
        </div>
      ) : (
        <div className="space-y-3">
          {sponsorsDB.map((s) => {
            const enEdicion = editId === s.id;

            return (
              <div
                key={s.id}
                className={`rounded-xl border p-3.5 text-xs ${
                  s.activo
                    ? 'border-slate-200 bg-slate-50/50'
                    : 'border-slate-200 bg-slate-100/80 opacity-65'
                }`}
              >
                {enEdicion ? (
                  <div className="space-y-3">
                    <div className="grid gap-2.5 sm:grid-cols-3">
                      <input
                        type="text"
                        value={editNombre}
                        onChange={(e) => setEditNombre(e.target.value)}
                        placeholder="Comercio"
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-bold"
                      />
                      <input
                        type="text"
                        value={editBadge}
                        onChange={(e) => setEditBadge(e.target.value)}
                        placeholder="Badge"
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
                      />
                      <input
                        type="text"
                        value={editZona}
                        onChange={(e) => setEditZona(e.target.value)}
                        placeholder="Zona"
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
                      />
                    </div>

                    <div className="grid gap-2.5 sm:grid-cols-2">
                      <input
                        type="text"
                        value={editTitulo}
                        onChange={(e) => setEditTitulo(e.target.value)}
                        placeholder="Título oferta"
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
                      />
                      <InputMovilAR
                        value={editWhatsapp}
                        onChange={setEditWhatsapp}
                        variante="light"
                      />
                    </div>

                    <textarea
                      rows={2}
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5"
                    />

                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => toggleRubroLista('_general', editRubros, setEditRubros)}
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          editRubros.includes('_general')
                            ? 'bg-blue-950 text-white'
                            : 'border border-slate-300 bg-white text-slate-700'
                        }`}
                      >
                        General
                      </button>
                      {listaRubros.map((r) => (
                        <button
                          key={r.id}
                          type="button"
                          onClick={() => toggleRubroLista(r.id, editRubros, setEditRubros)}
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                            editRubros.includes(r.id)
                              ? 'bg-orange-500 text-white'
                              : 'border border-slate-300 bg-white text-slate-700'
                          }`}
                        >
                          {r.nombre}
                        </button>
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white p-2.5">
                      <label className="inline-flex cursor-pointer items-center gap-1.5 font-bold text-blue-950">
                        <ImagePlus className="h-4 w-4 text-orange-500" />
                        {editArchivo ? `Nueva: ${editArchivo.name}` : 'Reemplazar imagen'}
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0] ?? null;
                            setEditArchivo(f);
                            setEditPreview(f ? URL.createObjectURL(f) : null);
                          }}
                        />
                      </label>

                      {(editPreview || s.imagen_url) && (
                        <img
                          src={editPreview || s.imagen_url || IMAGEN_FALLBACK}
                          alt="Preview"
                          className="h-14 w-24 rounded-[2px] border border-slate-200 object-cover"
                        />
                      )}
                    </div>

                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={guardando}
                        onClick={() => void guardarEdicion(s)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 font-extrabold text-white"
                      >
                        <Check className="h-3.5 w-3.5" />
                        {guardando ? 'Guardando...' : 'Guardar cambios'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditId(null)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-bold text-slate-600"
                      >
                        <X className="h-3.5 w-3.5" /> Cancelar
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                      <img
                        src={s.imagen_url || IMAGEN_FALLBACK}
                        alt={s.nombre}
                        className="h-16 w-28 shrink-0 rounded-[2px] border border-slate-200 object-cover"
                      />
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-extrabold text-slate-950">{s.nombre}</span>
                          <span className="rounded bg-blue-950 px-2 py-0.5 text-[10px] font-bold text-white">
                            {s.badge}
                          </span>
                          {s.rubros.map((rId) => (
                            <span
                              key={rId}
                              className="rounded bg-orange-100 px-2 py-0.5 text-[10px] font-bold text-orange-900"
                            >
                              {rId === '_general'
                                ? 'General'
                                : listaRubros.find((r) => r.id === rId)?.nombre || rId}
                            </span>
                          ))}
                        </div>
                        <p className="font-semibold text-orange-600">{s.titulo_oferta}</p>
                        <p className="text-[11px] text-slate-500">
                          WA: <strong className="font-mono">{s.whatsapp}</strong> · {s.zona}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => iniciarEdicion(s)}
                        title="Editar publicidad"
                        className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:bg-slate-50"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void toggleActivo(s)}
                        title={s.activo ? 'Pausar publicidad' : 'Activar publicidad'}
                        className={`rounded-lg border p-1.5 ${
                          s.activo
                            ? 'border-slate-200 bg-white text-blue-900 hover:bg-blue-50'
                            : 'border-orange-200 bg-orange-50 text-orange-700'
                        }`}
                      >
                        {s.activo ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => void eliminarSponsor(s)}
                        title="Eliminar publicidad"
                        className="rounded-lg border border-rose-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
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