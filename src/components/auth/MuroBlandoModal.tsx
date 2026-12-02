'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  LockOpen,
  MailCheck,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useJob } from '@/context/JobContext';
import { supabase } from '@/lib/supabase';
import { subirDocumentoDNI, subirImagenMarketplace } from '@/lib/storage';
import InputMovilAR from '@/components/ui/InputMovilAR';
import { esMovilValidoAR } from '@/utils/whatsapp';

export function MuroBlandoModal() {
  const router = useRouter();
  const {
    modalAuthAbierto,
    motivoModalAuth,
    cerrarModalAuth,
    iniciarSesion,
    registrarCuentaRapida,
  } = useJob();

  const [modo, setModo] = useState<'registro' | 'login'>('registro');
  const [pasoRegistro, setPasoRegistro] = useState<1 | 2>(1);
  const [pendienteConfirmacionEmail, setPendienteConfirmacionEmail] = useState(false);
  const [reenviandoEmail, setReenviandoEmail] = useState(false);
  const [mensajeReenvio, setMensajeReenvio] = useState<string | null>(null);

  // Paso 1: Núcleo civil inmutable y ubicación
  const [rol, setRol] = useState<'vecino' | 'prestador'>('vecino');
  const [nombre, setNombre] = useState('');
  const [dni, setDni] = useState('');
  const [direccion, setDireccion] = useState('');
  const [barrio, setBarrio] = useState('');
  const [localidad, setLocalidad] = useState('Oberá');
  const [provincia, setProvincia] = useState('Misiones');
  const [pais, setPais] = useState('Argentina');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);

  // Paso 2: Respaldo visual, documental y aceptación legal
  const [fotoRostro, setFotoRostro] = useState<File | null>(null);
  const [dniFrente, setDniFrente] = useState<File | null>(null);
  const [dniDorso, setDniDorso] = useState<File | null>(null);
  const [aceptoTerminos, setAceptoTerminos] = useState(false);

  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!modalAuthAbierto) return null;

  const dniLimpio = dni.replace(/\D/g, '');
  const puntosEstimados =
    30 + (fotoRostro ? 20 : 0) + (dniFrente && dniDorso ? 50 : dniFrente || dniDorso ? 25 : 0);

  const manejarCerrar = () => {
    setPendienteConfirmacionEmail(false);
    setPasoRegistro(1);
    setError(null);
    setMensajeReenvio(null);
    cerrarModalAuth();
  };

  const avanzarAPaso2 = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (dniLimpio.length < 7 || dniLimpio.length > 8) {
      setError('Ingresá un número de DNI válido (7 u 8 dígitos sin puntos).');
      return;
    }
    if (!esMovilValidoAR(whatsapp)) {
      setError(
        'Completá el móvil en formato +54 (cód) número con 10 dígitos totales (sin 0 ni 15).'
      );
      return;
    }
    setPasoRegistro(2);
  };

  const manejarLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    const res = await iniciarSesion(email, password);
    setEnviando(false);
    if (res.error) {
      if (res.error.toLowerCase().includes('email not confirmed')) {
        setError('Tu correo todavía no fue verificado. Revisá tu bandeja de entrada o Spam.');
      } else {
        setError(res.error);
      }
    }
  };

  const reenviarCorreoVerificacion = async () => {
    if (!email.trim()) return;
    setReenviandoEmail(true);
    setMensajeReenvio(null);
    setError(null);

    const redirectTo =
      typeof window !== 'undefined'
        ? `${window.location.origin}/perfil`
        : 'https://job.kravn.ar/perfil';

    const { error: resendError } = await supabase.auth.resend({
      type: 'signup',
      email: email.trim(),
      options: { emailRedirectTo: redirectTo },
    });

    setReenviandoEmail(false);
    if (resendError) {
      setError(`No se pudo reenviar: ${resendError.message}`);
    } else {
      setMensajeReenvio('Te reenviamos el enlace de confirmación. Revisá también la carpeta Spam.');
    }
  };

  const finalizarRegistro = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (rol === 'prestador' && (!dniFrente || !dniDorso)) {
      setError(
        'Para ofrecer servicios en Kravn Job es obligatorio adjuntar foto del DNI frente y dorso.'
      );
      return;
    }

    if (!aceptoTerminos) {
      setError(
        'Debés aceptar los Términos y Condiciones y la Política de Privacidad para crear tu cuenta.'
      );
      return;
    }

    setEnviando(true);

    let fotoRostroUrl: string | null = null;
    let dniFrentePath: string | null = null;
    let dniDorsoPath: string | null = null;

    if (fotoRostro) {
      fotoRostroUrl = await subirImagenMarketplace(fotoRostro, 'rostros');
    }
    if (dniFrente) {
      dniFrentePath = await subirDocumentoDNI(dniFrente, 'frente', dniLimpio);
    }
    if (dniDorso) {
      dniDorsoPath = await subirDocumentoDNI(dniDorso, 'dorso', dniLimpio);
    }

    const res = await registrarCuentaRapida({
      nombre,
      dni: dniLimpio,
      direccion,
      barrio,
      localidad,
      provincia,
      pais,
      email,
      whatsapp,
      password,
      rol,
      fotoRostroUrl,
      dniFrentePath,
      dniDorsoPath,
      terminosAceptados: aceptoTerminos,
    });

    setEnviando(false);
    if (res.error) {
      setError(res.error);
    } else if (res.requiereConfirmacionEmail) {
      setPendienteConfirmacionEmail(true);
    } else {
      setPasoRegistro(1);
      router.push('/perfil');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/60 p-4 backdrop-blur-xs">
      <div className="relative my-auto w-full max-w-md rounded-2xl border-2 border-blue-900 bg-white p-6 text-slate-900 shadow-2xl">
        <button
          type="button"
          onClick={manejarCerrar}
          aria-label="Cerrar"
          className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-900"
        >
          <X className="h-5 w-5" />
        </button>

        {/* ====================================================================
            PANTALLA POST-REGISTRO: VERIFICACIÓN DE CASILLA DE EMAIL
        ==================================================================== */}
        {pendienteConfirmacionEmail ? (
          <div className="space-y-4 py-2 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border-2 border-blue-900 bg-blue-50 text-blue-950">
              <MailCheck className="h-7 w-7 text-orange-500" />
            </div>

            <div className="space-y-1.5">
              <span className="inline-block rounded-full bg-orange-100 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-orange-800">
                Último paso de seguridad
              </span>
              <h3 className="text-xl font-extrabold text-slate-950">
                Verificá tu casilla de correo
              </h3>
              <p className="text-xs leading-relaxed text-slate-600">
                Enviamos un enlace de activación desde <strong>Kravn Job</strong> a:
              </p>
              <p className="rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-2 font-mono text-xs font-extrabold text-blue-950">
                {email}
              </p>
            </div>

            <div className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-left text-xs leading-relaxed text-slate-700">
              <p className="font-bold text-slate-900">¿Cómo activar tu cuenta?</p>
              <ol className="list-decimal space-y-1 pl-4 text-[11px] text-slate-600">
                <li>Abrí tu correo y buscá el mensaje de <strong>Kravn Job</strong>.</li>
                <li>Si no aparece en Recibidos en 1 minuto, revisá <strong>Spam / Promociones</strong>.</li>
                <li>Tocá el botón <strong>Confirmar mi cuenta</strong> para ingresar directo.</li>
              </ol>
            </div>

            {mensajeReenvio && (
              <p className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
                {mensajeReenvio}
              </p>
            )}

            {error && (
              <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                {error}
              </p>
            )}

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setPendienteConfirmacionEmail(false);
                  setModo('login');
                  setError(null);
                }}
                className="w-full rounded-xl bg-blue-950 py-2.5 text-xs font-extrabold text-white transition hover:bg-blue-900"
              >
                Ya confirmé mi correo · Iniciar sesión
              </button>

              <button
                type="button"
                disabled={reenviandoEmail}
                onClick={() => void reenviarCorreoVerificacion()}
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${reenviandoEmail ? 'animate-spin' : ''}`} />
                {reenviandoEmail ? 'Reenviando...' : 'Reenviar correo de confirmación'}
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-extrabold text-blue-950">
              <LockOpen className="h-3.5 w-3.5 text-orange-500" />
              Identidad y Confianza Local
            </div>

            <h3 className="text-xl font-extrabold tracking-tight text-slate-950">
              {modo === 'registro'
                ? pasoRegistro === 1
                  ? 'Creá tu perfil verificado'
                  : 'Respaldo de identidad y condiciones'
                : 'Ingresá a Kravn Job'}
            </h3>

            <p className="mt-1 text-xs leading-relaxed text-slate-600">{motivoModalAuth}</p>

            {modo === 'registro' && pasoRegistro === 1 && (
              <div className="mt-2.5 rounded-xl border border-blue-200 bg-blue-50/80 px-3 py-2 text-[11px] leading-relaxed text-blue-950">
                En <strong>Kravn Job</strong> cuidamos la{' '}
                <strong>confianza, la ética de trabajo y la reputación real</strong>. Pedimos
                identidad y correo verificable para proteger tanto a quien abre su casa como a
                quien vive de su oficio.
              </div>
            )}

            {/* Selector Crear Cuenta / Ya tengo cuenta */}
            <div className="mt-4 grid grid-cols-2 rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-bold">
              <button
                type="button"
                onClick={() => {
                  setModo('registro');
                  setPasoRegistro(1);
                  setError(null);
                }}
                className={`rounded-lg py-2 transition ${
                  modo === 'registro'
                    ? 'bg-orange-500 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                Crear cuenta gratis
              </button>
              <button
                type="button"
                onClick={() => {
                  setModo('login');
                  setError(null);
                }}
                className={`rounded-lg py-2 transition ${
                  modo === 'login'
                    ? 'bg-blue-950 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                Ya tengo cuenta
              </button>
            </div>

            {modo === 'login' ? (
              <form onSubmit={manejarLogin} className="mt-4 space-y-3">
                <input
                  type="email"
                  required
                  placeholder="Correo electrónico"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-950 placeholder-slate-400 focus:border-blue-900 focus:bg-white focus:outline-none"
                />

                <div className="relative">
                  <input
                    type={mostrarPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    placeholder="Contraseña"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2.5 pr-10 pl-3.5 text-sm text-slate-950 placeholder-slate-400 focus:border-blue-900 focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarPassword((prev) => !prev)}
                    aria-label={mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-700"
                  >
                    {mostrarPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                {error && (
                  <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={enviando}
                  className="w-full rounded-xl bg-blue-950 py-2.5 text-sm font-extrabold text-white transition hover:bg-blue-900 disabled:opacity-60"
                >
                  {enviando ? 'Ingresando...' : 'Entrar y desbloquear'}
                </button>
              </form>
            ) : pasoRegistro === 1 ? (
              <form onSubmit={avanzarAPaso2} className="mt-3.5 space-y-2.5">
                {/* Rol inicial */}
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setRol('vecino')}
                    className={`rounded-xl border-2 px-3 py-2 text-left text-xs transition ${
                      rol === 'vecino'
                        ? 'border-blue-950 bg-blue-50/80 text-blue-950'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <p className="font-extrabold">Busco servicios</p>
                    <p className="text-[10px] opacity-80">Soy vecino / hogar</p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRol('prestador')}
                    className={`rounded-xl border-2 px-3 py-2 text-left text-xs transition ${
                      rol === 'prestador'
                        ? 'border-orange-500 bg-orange-50/80 text-slate-950'
                        : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    <p className="font-extrabold">Ofrezco mi oficio</p>
                    <p className="text-[10px] opacity-80">Trabajador / prestador</p>
                  </button>
                </div>

                <input
                  type="text"
                  required
                  placeholder="Nombre y Apellido real (como en el DNI)"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-950 placeholder-slate-400 focus:border-blue-900 focus:bg-white focus:outline-none"
                />

                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    required
                    placeholder="DNI (sin puntos)"
                    value={dni}
                    onChange={(e) => setDni(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-950 placeholder-slate-400 focus:border-blue-900 focus:bg-white focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Barrio / Zona"
                    value={barrio}
                    onChange={(e) => setBarrio(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-950 placeholder-slate-400 focus:border-blue-900 focus:bg-white focus:outline-none"
                  />
                </div>

                <input
                  type="text"
                  required
                  placeholder="Dirección (Calle y altura)"
                  value={direccion}
                  onChange={(e) => setDireccion(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-950 placeholder-slate-400 focus:border-blue-900 focus:bg-white focus:outline-none"
                />

                <div className="grid grid-cols-3 gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Localidad"
                    value={localidad}
                    onChange={(e) => setLocalidad(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-950 placeholder-slate-400 focus:border-blue-900 focus:bg-white focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder="Provincia"
                    value={provincia}
                    onChange={(e) => setProvincia(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-950 placeholder-slate-400 focus:border-blue-900 focus:bg-white focus:outline-none"
                  />
                  <input
                    type="text"
                    required
                    placeholder="País"
                    value={pais}
                    onChange={(e) => setPais(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-950 placeholder-slate-400 focus:border-blue-900 focus:bg-white focus:outline-none"
                  />
                </div>

                <div>
                  <InputMovilAR value={whatsapp} onChange={setWhatsapp} required variante="light" />
                  <p className="mt-1 px-1 text-[10px] text-slate-500">
                    Móvil sin 0 ni 15 · Ej: +54 (3755) 410654
                  </p>
                </div>

                <input
                  type="email"
                  required
                  placeholder="Correo electrónico real (te enviaremos confirmación)"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm text-slate-950 placeholder-slate-400 focus:border-blue-900 focus:bg-white focus:outline-none"
                />

                <div className="relative">
                  <input
                    type={mostrarPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    placeholder="Contraseña (mínimo 6 caracteres)"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-slate-50 py-2 pr-10 pl-3.5 text-sm text-slate-950 placeholder-slate-400 focus:border-blue-900 focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarPassword((prev) => !prev)}
                    aria-label={mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-700"
                  >
                    {mostrarPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>

                <p className="flex items-start gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-[11px] text-slate-600">
                  <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-900" />
                  Tu DNI y dirección exacta son privados. Nombre, DNI y WhatsApp quedan fijados para evitar perfiles falsos.
                </p>

                {error && (
                  <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-2.5 text-sm font-extrabold text-white shadow-xs transition hover:bg-orange-600"
                >
                  Continuar (Paso 2 de 2)
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            ) : (
              <form onSubmit={finalizarRegistro} className="mt-4 space-y-3">
                {/* Barra de puntos de confianza en vivo */}
                <div className="rounded-xl border border-blue-200 bg-blue-50/60 p-3">
                  <div className="flex items-center justify-between text-xs font-extrabold">
                    <span className="inline-flex items-center gap-1.5 text-blue-950">
                      <Sparkles className="h-3.5 w-3.5 text-orange-500" />
                      Nivel de Confianza Inicial
                    </span>
                    <span className="text-blue-950">{puntosEstimados} / 100 pts</span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-blue-200/70">
                    <div
                      className="h-full bg-gradient-to-r from-orange-500 to-emerald-500 transition-all duration-300"
                      style={{ width: `${puntosEstimados}%` }}
                    />
                  </div>
                </div>

                {/* Foto de perfil / rostro (Opcional +20 pts) */}
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-300 bg-slate-50 p-3 transition hover:border-blue-900">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-slate-900">
                        Foto de perfil / rostro
                      </span>
                      <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-800">
                        +20 pts · Opcional
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500">
                      {fotoRostro
                        ? `Listo: ${fotoRostro.name}`
                        : 'Genera confianza inmediata al contactar'}
                    </p>
                  </div>
                  {fotoRostro ? (
                    <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
                  ) : (
                    <Camera className="h-5 w-5 shrink-0 text-orange-500" />
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    capture="user"
                    className="hidden"
                    onChange={(e) => setFotoRostro(e.target.files?.[0] ?? null)}
                  />
                </label>

                {/* Fotos DNI Frente y Dorso (+50 pts) */}
                <div className="space-y-2 rounded-xl border border-slate-300 bg-slate-50 p-3">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-slate-900">
                      <ShieldCheck className="h-4 w-4 text-blue-900" />
                      Fotos del DNI (Privado)
                    </span>
                    <span className="rounded bg-orange-100 px-1.5 py-0.5 text-[10px] font-extrabold text-orange-800">
                      +50 pts · {rol === 'prestador' ? 'Obligatorio' : 'Opcional'}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-600">
                    Solo las revisa el equipo de Kravn Job para validar tu identidad. Nunca son públicas.
                  </p>

                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <label className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-slate-400 bg-white px-2 py-2.5 text-center text-[11px] hover:border-blue-900">
                      {dniFrente ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          <span className="font-bold text-emerald-700">Frente cargado</span>
                        </>
                      ) : (
                        <>
                          <Camera className="h-4 w-4 text-blue-900" />
                          <span className="font-bold text-slate-700">Foto DNI Frente</span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        className="hidden"
                        onChange={(e) => setDniFrente(e.target.files?.[0] ?? null)}
                      />
                    </label>

                    <label className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-slate-400 bg-white px-2 py-2.5 text-center text-[11px] hover:border-blue-900">
                      {dniDorso ? (
                        <>
                          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                          <span className="font-bold text-emerald-700">Dorso cargado</span>
                        </>
                      ) : (
                        <>
                          <Camera className="h-4 w-4 text-blue-900" />
                          <span className="font-bold text-slate-700">Foto DNI Dorso</span>
                        </>
                      )}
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

                {/* Aceptación explícita */}
                <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] leading-relaxed text-slate-700">
                  <input
                    type="checkbox"
                    checked={aceptoTerminos}
                    onChange={(e) => setAceptoTerminos(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 accent-blue-950"
                  />
                  <span>
                    Declaro ser mayor de 18 años y acepto los{' '}
                    <Link
                      href="/terminos"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-extrabold text-blue-950 underline hover:text-orange-600"
                    >
                      Términos y Condiciones
                    </Link>{' '}
                    y autorizo el tratamiento de mis datos de acuerdo a la{' '}
                    <Link
                      href="/privacidad"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-extrabold text-blue-950 underline hover:text-orange-600"
                    >
                      Política de Privacidad
                    </Link>
                    .
                  </span>
                </label>

                {error && (
                  <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                    {error}
                  </p>
                )}

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setPasoRegistro(1)}
                    className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Atrás
                  </button>
                  <button
                    type="submit"
                    disabled={enviando || !aceptoTerminos}
                    className="flex-1 rounded-xl bg-orange-500 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {enviando ? 'Creando cuenta...' : `Registrarme con ${puntosEstimados} pts`}
                  </button>
                </div>
              </form>
            )}
          </>
        )}
      </div>
    </div>
  );
}