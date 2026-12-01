'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowRight,
  BadgeCheck,
  Briefcase,
  Camera,
  CheckCircle2,
  FileCheck2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { useJob } from '@/context/JobContext';
import { subirDocumentoDNI, subirImagenMarketplace } from '@/lib/storage';

const EMAIL_SOPORTE = 'soporte@kravn.ar';

export default function PerfilUsuarioPage() {
  const {
    cargando,
    estaLogueado,
    perfil,
    esAdmin,
    abrirModalAuth,
    cerrarSesion,
    actualizarVerificacionPerfil,
  } = useJob();

  const [barrioEdit, setBarrioEdit] = useState('');
  const [fotoRostro, setFotoRostro] = useState<File | null>(null);
  const [dniFrente, setDniFrente] = useState<File | null>(null);
  const [dniDorso, setDniDorso] = useState<File | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [mensajeOk, setMensajeOk] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (perfil?.barrio) {
      setBarrioEdit(perfil.barrio);
    }
  }, [perfil?.barrio]);

  if (cargando && !perfil) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-xs font-semibold text-slate-500">
        Cargando tu perfil de confianza...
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

  const dniEnmascarado = perfil.dni
    ? `${perfil.dni.slice(0, 2)}.***.${perfil.dni.slice(-3)}`
    : 'Sin registrar';

  const tieneAmbosDNI = Boolean(perfil.dni_frente_path && perfil.dni_dorso_path);

  const manejarGuardarCambios = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setMensajeOk(null);
    setGuardando(true);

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
      barrio: barrioEdit,
      fotoRostroUrl,
      dniFrentePath,
      dniDorsoPath,
    });

    setGuardando(false);
    if (res.error) {
      setErrorMsg(res.error);
    } else {
      setFotoRostro(null);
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

          {/* Insignia de Rol diferenciada */}
          <div className="shrink-0 rounded-2xl border border-white/15 bg-white/5 px-4 py-3 text-right">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
              Tipo de cuenta
            </p>
            {esAdmin ? (
              <p className="mt-0.5 inline-flex items-center gap-1.5 text-sm font-extrabold text-orange-400">
                <ShieldCheck className="h-4 w-4" />
                Administrador Plataforma
              </p>
            ) : perfil.rol === 'prestador' ? (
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
        {/* Columna Izquierda: Núcleo Civil Inmutable + Soporte */}
        <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-2">
          <div className="flex items-center gap-3">
            {perfil.foto_rostro_url ? (
              <img
                src={perfil.foto_rostro_url}
                alt={perfil.nombre || 'Perfil'}
                className="h-14 w-14 rounded-2xl border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-950 text-lg font-extrabold text-orange-400">
                {(perfil.nombre || 'U').slice(0, 1).toUpperCase()}
              </div>
            )}

            <div>
              <h2 className="text-base font-extrabold text-slate-950">{perfil.nombre}</h2>
              <p className="text-xs text-slate-500">{perfil.email}</p>
              {perfil.identidad_verificada && (
                <span className="mt-1 inline-flex items-center gap-1 rounded bg-blue-50 px-2 py-0.5 text-[10px] font-extrabold text-blue-900">
                  <BadgeCheck className="h-3 w-3 text-blue-700" />
                  Identidad Verificada
                </span>
              )}
            </div>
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

          {/* Bloque oficial de Consultas y Soporte */}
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

        {/* Columna Derecha: Puntaje de Confianza, Fotos y Próximo Paso */}
        <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-3">
          {/* Medidor de Puntos */}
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

          {/* Formulario para completar zona, foto de rostro y DNI */}
          <form onSubmit={manejarGuardarCambios} className="space-y-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                <MapPin className="h-3.5 w-3.5 text-blue-800" />
                Barrio o zona habitual en Oberá
              </label>
              <input
                type="text"
                value={barrioEdit}
                onChange={(e) => setBarrioEdit(e.target.value)}
                placeholder="Ej. Centro, Villa Svea, Yerbal Viejo..."
                className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-xs focus:border-blue-800 focus:outline-none"
              />
            </div>

            {/* Selfie opcional (+20 pts) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">
                  Foto de rostro (Selfie visible en tu perfil)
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
                    ? `Seleccionada: ${fotoRostro.name}`
                    : perfil.foto_rostro_url
                      ? 'Actualizar foto de rostro'
                      : 'Sacar selfie o subir foto clara de tu rostro'}
                </span>
                <Camera className="h-4 w-4 text-orange-600" />
                <input
                  type="file"
                  accept="image/*"
                  capture="user"
                  className="hidden"
                  onChange={(e) => setFotoRostro(e.target.files?.[0] ?? null)}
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
              {guardando ? 'Guardando respaldo...' : 'Guardar actualización de perfil'}
            </button>
          </form>

          {/* Siguiente paso guiado según el rol */}
          <div className="border-t border-slate-100 pt-4">
            <p className="mb-2.5 text-[11px] font-bold uppercase tracking-wide text-slate-500">
              ¿Cómo querés continuar ahora?
            </p>
            <div className="flex flex-wrap gap-2">
              {esAdmin && (
                <Link
                  href="/panel"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-950 px-4 py-2.5 text-xs font-extrabold text-orange-400 hover:bg-slate-800"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Ir al Panel de Administración
                </Link>
              )}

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