'use client';

import React, { useState } from 'react';
import { Eye, EyeOff, LockOpen, X } from 'lucide-react';
import { useJob } from '@/context/JobContext';

export function MuroBlandoModal() {
  const { modalAuthAbierto, motivoModalAuth, cerrarModalAuth, iniciarSesion, registrarCuentaRapida } = useJob();
  const [modo, setModo] = useState<'registro' | 'login'>('registro');
  const [nombre, setNombre] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mostrarPassword, setMostrarPassword] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!modalAuthAbierto) return null;

  const manejarSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setEnviando(true);

    const res =
      modo === 'registro'
        ? await registrarCuentaRapida({ nombre, email, whatsapp, password, rol: 'vecino' })
        : await iniciarSesion(email, password);

    setEnviando(false);
    if (res.error) setError(res.error);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6 text-white shadow-2xl">
        <button
          type="button"
          onClick={cerrarModalAuth}
          aria-label="Cerrar"
          className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-orange-500/15 px-3 py-1 text-xs font-semibold text-orange-400">
          <LockOpen className="h-3.5 w-3.5" />
          Acceso gratuito inmediato
        </div>

        <h3 className="text-xl font-bold tracking-tight">
          {modo === 'registro' ? 'Desbloqueá tarifas y WhatsApp' : 'Ingresá a Kravn Job'}
        </h3>
        <p className="mt-1 text-sm text-slate-300">{motivoModalAuth}</p>

        <div className="mt-4 grid grid-cols-2 rounded-xl bg-slate-950 p-1 text-sm">
          <button
            type="button"
            onClick={() => {
              setModo('registro');
              setError(null);
            }}
            className={`rounded-lg py-2 font-medium transition ${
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
            className={`rounded-lg py-2 font-medium transition ${
              modo === 'login' ? 'bg-orange-500 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Ya tengo cuenta
          </button>
        </div>

        <form onSubmit={manejarSubmit} className="mt-4 space-y-3">
          {modo === 'registro' && (
            <>
              <input
                type="text"
                required
                placeholder="Tu nombre y apellido"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-orange-500 focus:outline-none"
              />
              <input
                type="tel"
                required
                placeholder="Tu WhatsApp (ej: 3755 123456)"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-400 focus:border-orange-500 focus:outline-none"
              />
            </>
          )}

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
              placeholder="Contraseña (mínimo 6 caracteres)"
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

          {error && (
            <p className="rounded-lg bg-red-500/15 px-3 py-2 text-xs text-red-300">{error}</p>
          )}

          <button
            type="submit"
            disabled={enviando}
            className="w-full rounded-xl bg-orange-500 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:opacity-60"
          >
            {enviando
              ? 'Procesando...'
              : modo === 'registro'
                ? 'Desbloquear ahora sin cargo'
                : 'Entrar y desbloquear'}
          </button>
        </form>
      </div>
    </div>
  );
}