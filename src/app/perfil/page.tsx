'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Camera,
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Tag,
  UserCheck,
  Users,
} from 'lucide-react';
import { useJob } from '@/context/JobContext';
import { RUBROS } from '@/data/rubros';
import {
  eliminarDocumentosDNI,
  eliminarImagenPublicaPorUrl,
  subirDocumentoDNI,
  subirImagenMarketplace,
} from '@/lib/storage';

const EMAIL_SOPORTE = 'soporte@kravn.ar';

export default function PerfilUsuarioPage() {
  const {
    cargando,
    estaLogueado,
    perfil,
    esAdmin,
    prestadores,
    pedidos,
    rubros,
    abrirModalAuth,
    cerrarSesion,
    actualizarVerificacionPerfil,
  } = useJob();

  const listaRubros = rubros.length > 0 ? rubros : RUBROS;

  const [rubroOficioEdit, setRubroOficioEdit] = useState('');
  const [direccionEdit, setDireccionEdit] = useState('');
  const [barrioEdit, setBarrioEdit] = useState('');
  const [localidadEdit, setLocalidadEdit] = useState('Oberá');
  const [provinciaEdit, setProvinciaEdit] = useState('Misiones');
  const [paisEdit, setPaisEdit] = useState('Argentina');

  const [fotoRostro, setFotoRostro] = useState<File | null>(null);
  const [previewRostro, setPreviewRostro] = useState<string | null>(null);
  const [dniFrente, setDniFrente] = useState<File | null>(null);
  const [dniDorso, setDniDorso] = useState<File | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [mensajeOk, setMensajeOk] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (perfil) {
      setRubroOficioEdit(perfil.rubro_oficio || '');
      setDireccionEdit(perfil.direccion || '');
      setBarrioEdit(perfil.barrio || '');
      setLocalidadEdit(perfil.localidad || 'Oberá');
      setProvinciaEdit(perfil.provincia || 'Misiones');
      setPaisEdit(perfil.pais || 'Argentina');
    }
  }, [perfil]);

  const seleccionarFotoPerfil = (file: File | null) => {
    setFotoRostro(file);
    if (file) {
      setPreviewRostro(URL.createObjectURL(file));
    } else {
      setPreviewRostro(null);
    }
  };

  if (cargando && !perfil) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs font-semibold text-slate-500">
        Cargando tu perfil...
      </div>
    );
  }

  if (!estaLogueado) {
    return (
      <div className="mx-auto max-w-lg space-y-4 rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-950 text-orange-400">
          <UserCheck className="h-6 w-6" />
        </div>
        <h1 className="text-xl font-extrabold text-slate-950">Ingresá a tu perfil</h1>
        <p className="text-xs leading-relaxed text-slate-600">
          Iniciá sesión o creá tu cuenta gratuita para gestionar tu nivel de confianza, ver
          tarifas de referencia y contactar prestadores verificados.
        </p>
        <button
          type="button"
          onClick={() => abrirModalAuth()}
          className="inline-flex items-center justify-center rounded-xl bg-orange-500 px-5 py-2.5 text-xs font-extrabold text-white hover:bg-orange-600"
        >
          Ingresar o crear cuenta
        </button>
      </div>
    );
  }

  if (!perfil) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs font-semibold text-slate-500">
        Sincronizando datos de cuenta...
      </div>
    );
  }

  const avatarMostrar = previewRostro || perfil.foto_rostro_url;

  const guardarFotoAdmin = async () => {
    if (!fotoRostro) return;
    setGuardando(true);
    const fotoAnterior = perfil.foto_rostro_url;
    const url = await subirImagenMarketplace(fotoRostro, 'rostros');
    if (url) {
      const res = await actualizarVerificacionPerfil({ fotoRostroUrl: url });
      if (!res.error && fotoAnterior && fotoAnterior !== url) {
        await eliminarImagenPublicaPorUrl(fotoAnterior);
      }
      setFotoRostro(null);
      setPreviewRostro(null);
      setMensajeOk('Foto de perfil actualizada.');
    }
    setGuardando(false);
  };

  // ============================================================================
  // VISTA EXCLUSIVA PARA ADMINISTRADOR DE LA PLATAFORMA
  // ============================================================================
  if (esAdmin) {
    const pendientesAprobacion = prestadores.filter(
      (p) => p.activo && p.estado === 'pendiente'
    ).length;
    const activosAprobados = prestadores.filter(
      (p) => p.activo && p.estado === 'aprobado'
    ).length;
    const pedidosAbiertos = pedidos.filter((ped) => ped.estado === 'abierto').length;

    return (
      <div className="space-y-6">
        <section className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 p-6 text-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              {/* Espacio para Foto de Perfil Admin */}
              <div className="relative shrink-0">
                {avatarMostrar ? (
                  <img
                    src={avatarMostrar}
                    alt={perfil.nombre || 'Admin'}
                    className="h-20 w-20 rounded-2xl border-2 border-orange-500 object-cover"
                  />
                ) : (
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl border-2 border-dashed border-slate-600 bg-slate-900 text-2xl font-extrabold text-orange-400">
                    {(perfil.nombre || 'A').slice(0, 1).toUpperCase()}
                  </div>
                )}
                <label
                  title="Cambiar foto de perfil"
                  className="absolute -right-2 -bottom-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl bg-orange-500 text-white shadow-md hover:bg-orange-600"
                >
                  <Camera className="h-4 w-4" />
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => seleccionarFotoPerfil(e.target.files?.[0] ?? null)}
                  />
                </label>
              </div>

              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/20 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-orange-400">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Administrador Plataforma · Kravn Job
                </span>
                <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
                  Hola, {perfil.nombre || 'Administrador'}
                </h1>
                <p className="text-xs text-slate-300">
                  {perfil.email} · {perfil.localidad || 'Oberá'}, {perfil.provincia || 'Misiones'},{' '}
                  {perfil.pais || 'Argentina'}
                </p>
                {fotoRostro && (
                  <button
                    type="button"
                    disabled={guardando}
                    onClick={() => void guardarFotoAdmin()}
                    className="mt-1 inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1 text-xs font-extrabold text-white hover:bg-emerald-700"
                  >
                    {guardando ? 'Subiendo foto...' : 'Confirmar nueva foto de perfil'}
                  </button>
                )}
                {mensajeOk && <p className="text-xs font-bold text-emerald-400">{mensajeOk}</p>}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Link
                href="/panel"
                className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-orange-600"
              >
                <LayoutDashboard className="h-4 w-4" />
                Abrir Panel de Control (/panel)
              </Link>

              <button
                type="button"
                onClick={() => void cerrarSesion()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2.5 text-xs font-bold text-slate-200 hover:bg-slate-800"
              >
                <LogOut className="h-3.5 w-3.5" />
                Salir
              </button>
            </div>
          </div>
        </section>

        {/* Resumen operativo rápido */}
        <section className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500">Pendientes de aprobación</span>
              <Users className="h-4 w-4 text-orange-500" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-slate-950">{pendientesAprobacion}</p>
            <p className="mt-1 text-[11px] text-slate-500">
              Nuevos prestadores esperando revisión
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500">Oficios activos en catálogo</span>
              <BadgeCheck className="h-4 w-4 text-blue-800" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-blue-950">{activosAprobados}</p>
            <p className="mt-1 text-[11px] text-slate-500">Visibles al público en el directorio</p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500">Pedidos abiertos</span>
              <ClipboardList className="h-4 w-4 text-emerald-600" />
            </div>
            <p className="mt-2 text-2xl font-extrabold text-slate-950">{pedidosAbiertos}</p>
            <p className="mt-1 text-[11px] text-slate-500">Solicitudes de vecinos vigentes</p>
          </div>
        </section>

        <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5">
          <div>
            <h2 className="text-sm font-extrabold text-slate-950">Acciones rápidas de gestión</h2>
            <p className="text-xs text-slate-500">
              Canal oficial de soporte configurado: <strong>{EMAIL_SOPORTE}</strong>
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <Link
              href="/panel"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-950 px-4 py-2 text-xs font-extrabold text-white hover:bg-blue-900"
            >
              Moderar prestadores y auditar perfiles
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
            <Link
              href="/publicar"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
            >
              Cargar oficio manualmente
            </Link>
          </div>
        </section>
      </div>
    );
  }

  // ============================================================================
  // VISTA PARA USUARIOS (VECINOS Y PRESTADORES)
  // ============================================================================
  const dniEnmascarado = perfil.dni
    ? `${perfil.dni.slice(0, 2)}.***.${perfil.dni.slice(-3)}`
    : 'Sin registrar';

  const tieneAmbosDNI = Boolean(perfil.dni_frente_path && perfil.dni_dorso_path);

  const manejarGuardarCambios = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setMensajeOk(null);
    setGuardando(true);

    const fotoAnterior = perfil.foto_rostro_url;
    const frenteAnterior = perfil.dni_frente_path;
    const dorsoAnterior = perfil.dni_dorso_path;

    let fotoRostroUrl: string | undefined;
    let dniFrentePath: string | undefined;
    let dniDorsoPath: string | undefined;

    if (fotoRostro) {
      const url = await subirImagenMarketplace(fotoRostro, 'rostros');
      if (url) fotoRostroUrl = url;
    }
    if (dniFrente) {
      const path = await subirDocumentoDNI(dniFrente, 'frente', perfil.dni || 'usuario');
      if (path) dniFrentePath = path;
    }
    if (dniDorso) {
      const path = await subirDocumentoDNI(dniDorso, 'dorso', perfil.dni || 'usuario');
      if (path) dniDorsoPath = path;
    }

    const res = await actualizarVerificacionPerfil({
      direccion: direccionEdit,
      barrio: barrioEdit,
      localidad: localidadEdit,
      provincia: provinciaEdit,
      pais: paisEdit,
      rubroOficio: rubroOficioEdit,
      fotoRostroUrl,
      dniFrentePath,
      dniDorsoPath,
    });

    setGuardando(false);
    if (res.error) {
      setErrorMsg(res.error);
    } else {
      if (fotoRostroUrl && fotoAnterior && fotoAnterior !== fotoRostroUrl) {
        await eliminarImagenPublicaPorUrl(fotoAnterior);
      }
      await eliminarDocumentosDNI([
        dniFrentePath && frenteAnterior !== dniFrentePath ? frenteAnterior : null,
        dniDorsoPath && dorsoAnterior !== dniDorsoPath ? dorsoAnterior : null,
      ]);

      setFotoRostro(null);
      setPreviewRostro(null);
      setDniFrente(null);
      setDniDorso(null);
      setMensajeOk('Tu perfil y puntaje de confianza fueron actualizados.');
    }
  };

  const asuntoSoporte = encodeURIComponent(
    `Kravn Job - Consulta / Rectificación de Perfil (${perfil.nombre || perfil.email})`
  );

  return (
    <div className="space-y-6">
      {/* Manifiesto Educativo: Confianza, Ética de Trabajo y Reputación */}
      <section className="rounded-2xl border border-blue-900 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 p-6 text-white shadow-sm">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl space-y-2.5">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-orange-500/20 px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide text-orange-300">
              <ShieldCheck className="h-3.5 w-3.5 text-orange-400" />
              Cultura y Compromiso Kravn Job
            </span>
            <h1 className="text-xl font-extrabold tracking-tight sm:text-2xl">
              Acá la palabra, el oficio y la identidad valen
            </h1>
            <p className="text-xs leading-relaxed text-blue-100 sm:text-sm">
              Kravn Job nace para terminar con la informalidad y la desconfianza de los grupos
              anónimos. Cuidamos tres pilares: <strong>confianza</strong> (sabemos quién entra a un
              hogar y quién contrata), <strong>ética de trabajo</strong> (puntualidad, claridad y
              respeto por el presupuesto acordado) y <strong>reputación real</strong> (construida
              trabajo a trabajo, sin perfiles descartables).
            </p>
          </div>

          <div className="shrink-0 rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
              Tipo de cuenta
            </p>
            {perfil.rol === 'prestador' ? (
              <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-extrabold text-orange-300">
                <Briefcase className="h-4 w-4" />
                Prestador de Oficios
              </p>
            ) : (
              <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-extrabold text-emerald-300">
                <UserCheck className="h-4 w-4" />
                Vecino / Hogar
              </p>
            )}
          </div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Columna Izquierda: Foto de Perfil Destacada + Núcleo Civil Inmutable */}
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2">
          <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-slate-50 p-4 text-center">
            <div className="relative">
              {avatarMostrar ? (
                <img
                  src={avatarMostrar}
                  alt={perfil.nombre || 'Foto de perfil'}
                  className="h-24 w-24 rounded-2xl border-2 border-blue-950 object-cover shadow-xs"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-blue-950 text-2xl font-extrabold text-orange-400">
                  {(perfil.nombre || 'U').slice(0, 1).toUpperCase()}
                </div>
              )}

              <label
                title="Subir o cambiar foto de perfil"
                className="absolute -right-2 -bottom-2 flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl bg-orange-500 text-white shadow-md transition hover:bg-orange-600"
              >
                <Camera className="h-4 w-4" />
                <input
                  type="file"
                  accept="image/*"
                  capture="user"
                  className="hidden"
                  onChange={(e) => seleccionarFotoPerfil(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>

            <h2 className="mt-3 text-base font-extrabold text-slate-950">{perfil.nombre}</h2>
            <p className="text-xs text-slate-500">{perfil.email}</p>

            {perfil.identidad_verificada ? (
              <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-blue-100 px-2.5 py-0.5 text-[10px] font-extrabold text-blue-950">
                <BadgeCheck className="h-3.5 w-3.5 text-blue-700" />
                Identidad Verificada
              </span>
            ) : (
              <span className="mt-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800">
                {perfil.foto_rostro_url
                  ? 'Foto de perfil activa (+20 pts)'
                  : 'Subí tu foto de rostro y sumá +20 pts'}
              </span>
            )}
          </div>

          <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-500">Nombre titular:</span>
              <span className="font-bold text-slate-900">{perfil.nombre}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-500">DNI (privado):</span>
              <span className="font-mono font-bold text-slate-900">{dniEnmascarado}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-500">WhatsApp vinculado:</span>
              <span className="font-mono font-bold text-slate-900">{perfil.whatsapp || '—'}</span>
            </div>
          </div>

          <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-[11px] leading-relaxed text-amber-950">
            <Lock className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
            <div>
              <strong>Datos civiles protegidos:</strong> Nombre, DNI y WhatsApp no son editables
              libremente para garantizar seriedad y evitar cambios de identidad. Si necesitás
              rectificar un dato, escribinos por correo.
            </div>
          </div>

          <div className="rounded-xl border border-blue-200 bg-blue-50/70 p-3.5 text-xs">
            <p className="font-extrabold text-blue-950">Consultas y Soporte</p>
            <p className="mt-0.5 text-[11px] text-slate-600">
              Para rectificación de datos, verificación o asistencia técnica:
            </p>
            <a
              href={`mailto:${EMAIL_SOPORTE}?subject=${asuntoSoporte}`}
              className="mt-2 inline-flex items-center gap-1.5 font-extrabold text-orange-600 hover:text-orange-700 hover:underline"
            >
              <Mail className="h-3.5 w-3.5" />
              {EMAIL_SOPORTE}
            </a>
          </div>

          <button
            type="button"
            onClick={() => void cerrarSesion()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            Cerrar sesión
          </button>
        </section>

        {/* Columna Derecha: Puntaje, Domicilio, Foto de Rostro y DNI */}
        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-3">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-950">
                <Sparkles className="h-4 w-4 text-orange-500" />
                Tu Puntaje de Confianza
              </span>
              <span className="rounded-lg bg-blue-950 px-2.5 py-1 text-xs font-extrabold text-white">
                {perfil.puntos_confianza} / 100 pts
              </span>
            </div>

            <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-200">
              <div
                className="h-full bg-gradient-to-r from-orange-500 to-emerald-500 transition-all duration-300"
                style={{ width: `${perfil.puntos_confianza}%` }}
              />
            </div>

            <p className="mt-2 text-[11px] text-slate-600">
              Un mayor puntaje prioriza tus pedidos, habilita sorteos comunitarios y respalda tu
              reputación frente a vecinos y prestadores.
            </p>
          </div>

          <form onSubmit={manejarGuardarCambios} className="space-y-4">
            {/* Selector de Oficio / Rubro vinculado */}
            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <Tag className="h-3.5 w-3.5 text-orange-500" />
                Oficio o rubro principal{' '}
                {perfil.rol === 'prestador' ? '(Prestador)' : '(Opcional)'}
              </label>
              <select
                value={rubroOficioEdit}
                onChange={(e) => setRubroOficioEdit(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 focus:border-blue-800 focus:outline-none"
              >
                <option value="">— Seleccioná tu oficio o especialidad —</option>
                {listaRubros.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.nombre}
                  </option>
                ))}
              </select>
            </div>

            {/* Ubicación y Domicilio completo */}
            <div className="space-y-2.5">
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <MapPin className="h-3.5 w-3.5 text-blue-800" />
                Domicilio y ubicación habitual
              </label>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <input
                  type="text"
                  value={direccionEdit}
                  onChange={(e) => setDireccionEdit(e.target.value)}
                  placeholder="Dirección (Calle y altura)"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-blue-800 focus:outline-none"
                />
                <input
                  type="text"
                  value={barrioEdit}
                  onChange={(e) => setBarrioEdit(e.target.value)}
                  placeholder="Barrio o zona (ej. Centro, Villa Svea)"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-blue-800 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  value={localidadEdit}
                  onChange={(e) => setLocalidadEdit(e.target.value)}
                  placeholder="Localidad"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-blue-800 focus:outline-none"
                />
                <input
                  type="text"
                  value={provinciaEdit}
                  onChange={(e) => setProvinciaEdit(e.target.value)}
                  placeholder="Provincia"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-blue-800 focus:outline-none"
                />
                <input
                  type="text"
                  value={paisEdit}
                  onChange={(e) => setPaisEdit(e.target.value)}
                  placeholder="País"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs focus:border-blue-800 focus:outline-none"
                />
              </div>
            </div>

            {/* Selfie opcional (+20 pts) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">
                  Foto de perfil / rostro (visible en tu tarjeta)
                </span>
                {perfil.foto_rostro_url ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700">
                    <CheckCircle2 className="h-3.5 w-3.5" /> +20 pts sumados
                  </span>
                ) : (
                  <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
                    Suma +20 pts
                  </span>
                )}
              </div>

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3.5 py-2.5 text-xs hover:border-orange-500">
                <span className="text-slate-600">
                  {fotoRostro
                    ? `Lista para guardar: ${fotoRostro.name}`
                    : perfil.foto_rostro_url
                      ? 'Cambiar foto de perfil'
                      : 'Sacar selfie o subir foto clara de tu rostro'}
                </span>
                <Camera className="h-4 w-4 text-orange-600" />
                <input
                  type="file"
                  accept="image/*"
                  capture="user"
                  className="hidden"
                  onChange={(e) => seleccionarFotoPerfil(e.target.files?.[0] ?? null)}
                />
              </label>
            </div>

            {/* DNI Frente y Dorso (+50 pts) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">
                  Documentación de respaldo (DNI Frente y Dorso · Privado)
                </span>
                {tieneAmbosDNI ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-800">
                    <FileCheck2 className="h-3.5 w-3.5" />
                    {perfil.identidad_verificada ? '+50 pts aprobados' : 'En revisión (+25 pts)'}
                  </span>
                ) : (
                  <span className="rounded bg-orange-100 px-2 py-0.5 text-[10px] font-extrabold text-orange-800">
                    Suma hasta +50 pts
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:border-orange-500">
                  <Camera className="h-4 w-4 text-blue-900" />
                  {dniFrente
                    ? 'Frente listo'
                    : perfil.dni_frente_path
                      ? 'Frente cargado ✓'
                      : 'Subir DNI Frente'}
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={(e) => setDniFrente(e.target.files?.[0] ?? null)}
                  />
                </label>

                <label className="flex cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-2.5 text-xs font-semibold text-slate-700 hover:border-orange-500">
                  <Camera className="h-4 w-4 text-blue-900" />
                  {dniDorso
                    ? 'Dorso listo'
                    : perfil.dni_dorso_path
                      ? 'Dorso cargado ✓'
                      : 'Subir DNI Dorso'}
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    className="hidden"
                    onChange={(e) => setDniDorso(e.target.files?.[0] ?? null)}
                  />
                </label>
              </div>
            </div>

            {errorMsg && (
              <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                {errorMsg}
              </p>
            )}
            {mensajeOk && (
              <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                {mensajeOk}
              </p>
            )}

            <button
              type="submit"
              disabled={guardando}
              className="w-full rounded-xl bg-blue-950 py-2.5 text-xs font-extrabold text-white transition hover:bg-blue-900 disabled:opacity-60"
            >
              {guardando ? 'Guardando actualización...' : 'Guardar actualización de perfil'}
            </button>
          </form>

          <div className="border-t border-slate-100 pt-4">
            <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wide text-slate-500">
              ¿Cómo querés continuar ahora?
            </p>
            <div className="flex flex-wrap gap-2">
              {perfil.rol === 'prestador' ? (
                <Link
                  href="/publicar"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-orange-600"
                >
                  Completar mi ficha de oficio y tarifas
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              ) : (
                <Link
                  href="/"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-orange-600"
                >
                  Explorar oficios con tarifas desbloqueadas
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              )}

              <Link
                href="/pedido"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <MessageCircle className="h-3.5 w-3.5 text-blue-900" />
                Publicar Pedido Abierto
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}