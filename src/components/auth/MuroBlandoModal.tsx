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
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { useJob } from '@/context/JobContext';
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
    if (res.error) setError(res.error);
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
    } else {
      setPasoRegistro(1);
      router.push('/perfil');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/80 p-4 backdrop-blur-xs">
      <div className="relative my-auto w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 text-white shadow-2xl">
        <button
          type="button"
          onClick={cerrarModalAuth}
          aria-label="Cerrar"
          className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-orange-500/15 px-3 py-1 text-xs font-semibold text-orange-400">
          <LockOpen className="h-3.5 w-3.5" />
          Identidad y Confianza Local
        </div>

        <h3 className="text-xl font-bold tracking-tight">
          {modo === 'registro'
            ? pasoRegistro === 1
              ? 'Creá tu perfil verificado'
              : 'Respaldo de identidad y condiciones'
            : 'Ingresá a Kravn Job'}
        </h3>

        <p className="mt-1 text-xs leading-relaxed text-slate-300">{motivoModalAuth}</p>

        {modo === 'registro' && pasoRegistro === 1 && (
          <div className="mt-2.5 rounded-xl border border-blue-800/60 bg-blue-950/60 px-3 py-2 text-[11px] leading-relaxed text-blue-100">
            En <strong>Kravn Job</strong> cuidamos la{' '}
            <strong>confianza, la ética de trabajo y la reputación real</strong>. Pedimos
            identidad verificable para proteger tanto a quien abre la puerta de su casa como a
            quien vive de su oficio.
          </div>
        )}

        {/* Selector Crear Cuenta / Ya tengo cuenta */}
        <div className="mt-4 grid grid-cols-2 rounded-xl bg-slate-950 p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => {
              setModo('registro');
              setPasoRegistro(1);
              setError(null);
            }}
            className={`rounded-lg py-2 transition ${
              modo === 'registro' ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-white'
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
              modo === 'login' ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-white'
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
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-orange-500 focus:outline-none"
            />

            <div className="relative">
              <input
                type={mostrarPassword ? 'text' : 'password'}
                required
                minLength={6}
                placeholder="Contraseña"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2.5 pr-10 pl-3.5 text-sm text-white placeholder-slate-400 focus:border-orange-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setMostrarPassword((prev) => !prev)}
                aria-label={mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-white"
              >
                {mostrarPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            {error && <p className="rounded-lg bg-red-500/15 px-3 py-2 text-xs text-red-300">{error}</p>}

            <button
              type="submit"
              disabled={enviando}
              className="w-full rounded-xl bg-orange-500 py-2.5 text-sm font-bold text-white transition hover:bg-orange-600 disabled:opacity-60"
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
                className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                  rol === 'vecino'
                    ? 'border-orange-500 bg-orange-500/15 text-white'
                    : 'border-slate-800 bg-slate-950 text-slate-400'
                }`}
              >
                <p className="font-bold">Busco servicios</p>
                <p className="text-[10px] opacity-80">Soy vecino / hogar</p>
              </button>
              <button
                type="button"
                onClick={() => setRol('prestador')}
                className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                  rol === 'prestador'
                    ? 'border-orange-500 bg-orange-500/15 text-white'
                    : 'border-slate-800 bg-slate-950 text-slate-400'
                }`}
              >
                <p className="font-bold">Ofrezco mi oficio</p>
                <p className="text-[10px] opacity-80">Trabajador / prestador</p>
              </button>
            </div>

            <input
              type="text"
              required
              placeholder="Nombre y Apellido real (como en el DNI)"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder-slate-400 focus:border-orange-500 focus:outline-none"
            />

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                inputMode="numeric"
                required
                placeholder="DNI (sin puntos)"
                value={dni}
                onChange={(e) => setDni(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder-slate-400 focus:border-orange-500 focus:outline-none"
              />
              <input
                type="text"
                required
                placeholder="Barrio / Zona"
                value={barrio}
                onChange={(e) => setBarrio(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder-slate-400 focus:border-orange-500 focus:outline-none"
              />
            </div>

            <input
              type="text"
              required
              placeholder="Dirección (Calle y altura)"
              value={direccion}
              onChange={(e) => setDireccion(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder-slate-400 focus:border-orange-500 focus:outline-none"
            />

            <div className="grid grid-cols-3 gap-2">
              <input
                type="text"
                required
                placeholder="Localidad"
                value={localidad}
                onChange={(e) => setLocalidad(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white placeholder-slate-400 focus:border-orange-500 focus:outline-none"
              />
              <input
                type="text"
                required
                placeholder="Provincia"
                value={provincia}
                onChange={(e) => setProvincia(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white placeholder-slate-400 focus:border-orange-500 focus:outline-none"
              />
              <input
                type="text"
                required
                placeholder="País"
                value={pais}
                onChange={(e) => setPais(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-2.5 py-2 text-xs text-white placeholder-slate-400 focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div>
              <InputMovilAR value={whatsapp} onChange={setWhatsapp} required variante="dark" />
              <p className="mt-1 px-1 text-[10px] text-slate-400">
                Móvil sin 0 ni 15 · Ej: +54 (3755) 410654
              </p>
            </div>

            <input
              type="email"
              required
              placeholder="Correo electrónico"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-sm text-white placeholder-slate-400 focus:border-orange-500 focus:outline-none"
            />

            <div className="relative">
              <input
                type={mostrarPassword ? 'text' : 'password'}
                required
                minLength={6}
                placeholder="Contraseña (mínimo 6 caracteres)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 py-2 pr-10 pl-3.5 text-sm text-white placeholder-slate-400 focus:border-orange-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setMostrarPassword((prev) => !prev)}
                aria-label={mostrarPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-white"
              >
                {mostrarPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>

            <p className="flex items-start gap-1.5 rounded-lg bg-slate-950/90 px-3 py-2 text-[11px] text-slate-400">
              <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-orange-400" />
              Tu DNI y dirección exacta son privados. Nombre, DNI y WhatsApp quedan fijados para evitar perfiles falsos.
            </p>

            {error && <p className="rounded-lg bg-red-500/15 px-3 py-2 text-xs text-red-300">{error}</p>}

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 py-2.5 text-sm font-bold text-white transition hover:bg-orange-600"
            >
              Continuar (Paso 2 de 2)
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <form onSubmit={finalizarRegistro} className="mt-4 space-y-3">
            {/* Barra de puntos de confianza en vivo */}
            <div className="rounded-xl border border-slate-800 bg-slate-950 p-3">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="inline-flex items-center gap-1.5 text-orange-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  Nivel de Confianza Inicial
                </span>
                <span className="text-white">{puntosEstimados} / 100 pts</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-orange-500 to-emerald-400 transition-all duration-300"
                  style={{ width: `${puntosEstimados}%` }}
                />
              </div>
            </div>

            {/* Foto de perfil / rostro (Opcional +20 pts) */}
            <label className="flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-slate-700 bg-slate-950 p-3 transition hover:border-orange-500">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-white">Foto de perfil / rostro</span>
                  <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-300">
                    +20 pts · Opcional
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  {fotoRostro ? `Listo: ${fotoRostro.name}` : 'Genera confianza inmediata al contactar'}
                </p>
              </div>
              {fotoRostro ? (
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-400" />
              ) : (
                <Camera className="h-5 w-5 shrink-0 text-orange-400" />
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
            <div className="space-y-2 rounded-xl border border-slate-700 bg-slate-950 p-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white">
                  <ShieldCheck className="h-4 w-4 text-orange-400" />
                  Fotos del DNI (Privado)
                </span>
                <span className="rounded bg-orange-500/20 px-1.5 py-0.5 text-[10px] font-extrabold text-orange-300">
                  +50 pts · {rol === 'prestador' ? 'Obligatorio' : 'Opcional'}
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Solo las revisa el equipo de Kravn Job para validar tu identidad. Nunca son públicas.
              </p>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <label className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-slate-600 bg-slate-900 px-2 py-2.5 text-center text-[11px] hover:border-orange-500">
                  {dniFrente ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      <span className="font-bold text-emerald-300">Frente cargado</span>
                    </>
                  ) : (
                    <>
                      <Camera className="h-4 w-4 text-slate-300" />
                      <span className="font-semibold text-slate-200">Foto DNI Frente</span>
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

                <label className="flex cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-slate-600 bg-slate-900 px-2 py-2.5 text-center text-[11px] hover:border-orange-500">
                  {dniDorso ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                      <span className="font-bold text-emerald-300">Dorso cargado</span>
                    </>
                  ) : (
                    <>
                      <Camera className="h-4 w-4 text-slate-300" />
                      <span className="font-semibold text-slate-200">Foto DNI Dorso</span>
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

            {/* Aceptación explícita estilo Mercado Libre */}
            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-700 bg-slate-950/90 p-3 text-[11px] leading-relaxed text-slate-300">
              <input
                type="checkbox"
                checked={aceptoTerminos}
                onChange={(e) => setAceptoTerminos(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-600 accent-orange-500"
              />
              <span>
                Declaro ser mayor de 18 años y acepto los{' '}
                <Link
                  href="/terminos"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-orange-400 underline hover:text-orange-300"
                >
                  Términos y Condiciones
                </Link>{' '}
                y autorizo el tratamiento de mis datos de acuerdo a la{' '}
                <Link
                  href="/privacidad"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-orange-400 underline hover:text-orange-300"
                >
                  Política de Privacidad
                </Link>
                .
              </span>
            </label>

            {error && <p className="rounded-lg bg-red-500/15 px-3 py-2 text-xs text-red-300">{error}</p>}

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => setPasoRegistro(1)}
                className="inline-flex items-center justify-center gap-1 rounded-xl border border-slate-700 px-3 py-2.5 text-xs font-bold text-slate-300 hover:bg-slate-800"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Atrás
              </button>
              <button
                type="submit"
                disabled={enviando || !aceptoTerminos}
                className="flex-1 rounded-xl bg-orange-500 py-2.5 text-xs font-extrabold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {enviando ? 'Guardando perfil...' : `Finalizar con ${puntosEstimados} pts y entrar`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}