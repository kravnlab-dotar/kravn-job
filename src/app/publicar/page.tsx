'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Lock, Phone, Plus, ShieldCheck, Trash2, UserCheck } from 'lucide-react';
import { useJob } from '@/context/JobContext';
import { RUBROS } from '@/data/rubros';
import { Prestador } from '@/types/marketplace';
import SponsorBanner from '@/components/ui/SponsorBanner';
import InputMovilAR from '@/components/ui/InputMovilAR';
import { esMovilValidoAR, formatearTelefonoInternacional } from '@/utils/whatsapp';

interface PackDraft {
  titulo: string;
  descripcion: string;
  precioDesde: string;
  unidad: string;
  tiempoEstimado: string;
}

export default function PublicarPerfilPage() {
  const { agregarPrestador, rubros, perfil, esAdmin, estaLogueado, abrirModalAuth } = useJob();

  const listaRubros = rubros.length > 0 ? rubros : RUBROS;

  const [nombre, setNombre] = useState('');
  const [rubroId, setRubroId] = useState(listaRubros[0]?.id || 'electricidad');
  const [barrioZona, setBarrioZona] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [cobraVisita, setCobraVisita] = useState<'gratis' | 'fijo'>('gratis');
  const [valorVisita, setValorVisita] = useState('8000');
  const [atiendeUrgencias, setAtiendeUrgencias] = useState(false);
  const [errorForm, setErrorForm] = useState<string | null>(null);

  const [packs, setPacks] = useState<PackDraft[]>([
    {
      titulo: '',
      descripcion: '',
      precioDesde: '',
      unidad: 'trabajo estándar',
      tiempoEstimado: '1 a 2 hs',
    },
  ]);

  const [prestadorCreado, setPrestadorCreado] = useState<Prestador | null>(null);

  useEffect(() => {
    if (listaRubros.length > 0 && !listaRubros.some((r) => r.id === rubroId)) {
      setRubroId(listaRubros[0].id);
    }
  }, [listaRubros, rubroId]);

  // Establece datos desde la cuenta del usuario (excepto si es Admin cargando un tercero)
  useEffect(() => {
    if (!perfil || esAdmin) return;

    if (perfil.rubro_oficio && listaRubros.some((r) => r.id === perfil.rubro_oficio)) {
      setRubroId(perfil.rubro_oficio);
    }
    if (perfil.nombre) {
      setNombre((prev) => prev || perfil.nombre || '');
    }
    if (perfil.whatsapp) {
      setWhatsapp(formatearTelefonoInternacional(perfil.whatsapp));
    }
    if (perfil.barrio || perfil.localidad) {
      const zonaPerfil = [perfil.barrio, perfil.localidad].filter(Boolean).join(', ');
      setBarrioZona((prev) => prev || zonaPerfil);
    }
  }, [perfil, esAdmin]);

  const movilCuentaFijo =
    estaLogueado && !esAdmin && perfil?.whatsapp
      ? formatearTelefonoInternacional(perfil.whatsapp)
      : null;

  const agregarFilaPack = () => {
    if (packs.length >= 3) return;
    setPacks((prev) => [
      ...prev,
      {
        titulo: '',
        descripcion: '',
        precioDesde: '',
        unidad: 'servicio',
        tiempoEstimado: '2 hs',
      },
    ]);
  };

  const quitarFilaPack = (idx: number) => {
    setPacks((prev) => prev.filter((_, i) => i !== idx));
  };

  const actualizarPack = (idx: number, campo: keyof PackDraft, valor: string) => {
    setPacks((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [campo]: valor } : item))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorForm(null);

    const telefonoFinal = movilCuentaFijo || whatsapp;

    if (!nombre.trim() || !barrioZona.trim() || !descripcion.trim()) {
      setErrorForm('Completá tu nombre, zona de trabajo y descripción de experiencia.');
      return;
    }

    if (!esMovilValidoAR(telefonoFinal)) {
      setErrorForm(
        'Completá el móvil en formato +54 (cód) número con 10 dígitos totales (sin 0 ni 15).'
      );
      return;
    }

    const packsValidos = packs
      .filter((p) => p.titulo.trim() && Number(p.precioDesde) > 0)
      .map((p) => ({
        titulo: p.titulo.trim(),
        descripcion: p.descripcion.trim() || 'Incluye mano de obra básica según relevamiento.',
        precioDesde: Number(p.precioDesde),
        unidad: p.unidad.trim() || 'servicio',
        tiempoEstimado: p.tiempoEstimado.trim() || '1 a 2 hs',
      }));

    const montoVisita = cobraVisita === 'fijo' ? Number(valorVisita) || 0 : null;

    const creado = agregarPrestador({
      nombre: nombre.trim(),
      rubroId,
      barrioZona: barrioZona.trim(),
      whatsapp: formatearTelefonoInternacional(telefonoFinal),
      descripcion: descripcion.trim(),
      valorVisita: montoVisita,
      textoVisita:
        montoVisita && montoVisita > 0
          ? `$${montoVisita.toLocaleString('es-AR')} (visita y diagnóstico)`
          : 'Sin cargo (cotización por foto o visita)',
      atiendeUrgencias,
      packs: packsValidos,
    });

    setPrestadorCreado(creado);
  };

  if (prestadorCreado) {
    return (
      <div className="mx-auto max-w-xl space-y-5 rounded-2xl border border-blue-300 bg-white p-6">
        <div className="flex items-center gap-3">
          <CheckCircle2 className="h-8 w-8 shrink-0 text-orange-500" />
          <div>
            <h1 className="text-xl font-extrabold text-slate-950">
              ¡Perfil recibido correctamente!
            </h1>
            <p className="text-xs text-slate-600">
              Tu ficha entró en estado <strong>Pendiente de validación</strong> para
              verificar tu identidad y línea de WhatsApp antes de salir pública.
            </p>
          </div>
        </div>

        <div className="space-y-1.5 rounded-xl bg-slate-50 p-4 text-xs text-slate-700">
          <p>
            <strong>Nombre publicado:</strong> {prestadorCreado.nombre}
          </p>
          <p>
            <strong>Enlace público:</strong> job.kravn.ar/prestador/{prestadorCreado.slug}
          </p>
          <p>
            <strong>WhatsApp vinculado:</strong> {prestadorCreado.whatsapp}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {esAdmin ? (
            <Link
              href="/panel"
              className="rounded-xl bg-orange-500 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-orange-600"
            >
              Ir al Panel Admin para aprobarlo
            </Link>
          ) : (
            <Link
              href="/perfil"
              className="rounded-xl bg-blue-950 px-4 py-2.5 text-xs font-extrabold text-white hover:bg-blue-900"
            >
              Ver mi perfil y puntos de confianza
            </Link>
          )}
          <Link
            href="/"
            className="rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-100"
          >
            Volver al directorio
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-950">
          Ofrecé tus Servicios Locales
        </h1>
        <p className="text-sm text-slate-600">
          Armá tu perfil profesional en 2 minutos. Sin comisiones por trabajo y con tarjeta
          descargable para compartir en tus estados de WhatsApp.
        </p>
      </div>

      {/* Aviso de sesión vinculada o invitación a crear cuenta verificada */}
      {estaLogueado && perfil ? (
        <div className="flex items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 px-4 py-3 text-xs text-emerald-950">
          <div className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 shrink-0 text-emerald-700" />
            <span>
              {esAdmin ? (
                <>
                  Modo <strong>Administrador</strong>: cargando ficha de oficio manual.
                </>
              ) : (
                <>
                  Publicando con la cuenta verificada de <strong>{perfil.nombre}</strong> (
                  {perfil.puntos_confianza} pts de confianza).
                </>
              )}
            </span>
          </div>
          <Link href="/perfil" className="shrink-0 font-bold underline">
            Mi perfil
          </Link>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-orange-200 bg-orange-50/80 px-4 py-3 text-xs text-orange-950">
          <span>
            ¿Querés que tu ficha quede vinculada a tu identidad verificada y sume puntos?
          </span>
          <button
            type="button"
            onClick={() =>
              abrirModalAuth(
                'Creá tu perfil verificado antes de publicar tu oficio para obtener la insignia de confianza.'
              )
            }
            className="rounded-lg bg-orange-500 px-3 py-1.5 font-extrabold text-white hover:bg-orange-600"
          >
            Registrarme primero
          </button>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold text-slate-700">
              Tu nombre o nombre comercial
            </label>
            <input
              type="text"
              required
              placeholder="Ej. Carlos Méndez · Electricidad"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-xs focus:border-blue-900 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700">Rubro principal</label>
            <select
              value={rubroId}
              onChange={(e) => setRubroId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs focus:border-blue-900 focus:outline-none"
            >
              {listaRubros.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-bold text-slate-700">
              WhatsApp de contacto
            </label>

            {movilCuentaFijo ? (
              <div className="space-y-1">
                <div className="flex items-center justify-between rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-2.5 text-xs">
                  <span className="inline-flex items-center gap-1.5 font-mono font-extrabold text-blue-950">
                    <Phone className="h-3.5 w-3.5 text-emerald-600" />
                    {movilCuentaFijo}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded bg-blue-950 px-2 py-0.5 text-[10px] font-bold text-white">
                    <Lock className="h-2.5 w-2.5 text-orange-400" />
                    De tu cuenta
                  </span>
                </div>
                <p className="text-[10px] text-slate-500">
                  Vinculado a tu perfil verificado para mayor confianza.
                </p>
              </div>
            ) : (
              <>
                <InputMovilAR
                  key={perfil?.whatsapp || 'manual'}
                  value={whatsapp}
                  onChange={setWhatsapp}
                  required
                  variante="light"
                />
                <p className="mt-1 text-[10px] text-slate-500">
                  Sin 0 ni 15 · Ej: +54 (3755) 412890
                </p>
              </>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700">
              Barrios o zonas donde trabajás
            </label>
            <input
              type="text"
              required
              placeholder="Ej. Centro, Villa Svea, Villa Falk"
              value={barrioZona}
              onChange={(e) => setBarrioZona(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-xs focus:border-blue-900 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-700">
            Presentación y experiencia
          </label>
          <textarea
            required
            rows={3}
            placeholder="Contá qué trabajos hacés, tu experiencia y qué te diferencia (prolijidad, garantía, herramientas propias)..."
            value={descripcion}
            onChange={(e) => setDescripcion(e.target.value)}
            className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-xs focus:border-blue-900 focus:outline-none"
          />
        </div>

        {/* Transparencia en visita */}
        <div className="space-y-2 rounded-xl bg-slate-50 p-4">
          <p className="text-xs font-bold text-slate-800">
            Visita por presupuesto (clave para generar confianza)
          </p>
          <div className="flex flex-wrap gap-3 text-xs">
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                checked={cobraVisita === 'gratis'}
                onChange={() => setCobraVisita('gratis')}
              />
              Sin cargo / cotizo por foto
            </label>
            <label className="flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                checked={cobraVisita === 'fijo'}
                onChange={() => setCobraVisita('fijo')}
              />
              Tiene valor fijo de visita:
            </label>
            {cobraVisita === 'fijo' && (
              <input
                type="number"
                min="0"
                value={valorVisita}
                onChange={(e) => setValorVisita(e.target.value)}
                className="w-28 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold"
              />
            )}
          </div>

          <label className="flex cursor-pointer items-center gap-2 pt-2 text-xs font-semibold text-slate-800">
            <input
              type="checkbox"
              checked={atiendeUrgencias}
              onChange={(e) => setAtiendeUrgencias(e.target.checked)}
              className="rounded border-slate-300 text-blue-900"
            />
            Atiendo urgencias fuera de horario / fines de semana
          </label>
        </div>

        {/* Servicios Paquetizados */}
        <div className="space-y-3 border-t border-slate-100 pt-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-extrabold text-slate-950">
                Servicios con Precio de Referencia (Opcional pero recomendado)
              </h2>
              <p className="text-[11px] text-slate-500">
                Los perfiles con al menos 1 tarifa clara reciben 3 veces más consultas.
              </p>
            </div>
            {packs.length < 3 && (
              <button
                type="button"
                onClick={agregarFilaPack}
                className="inline-flex items-center gap-1 rounded-lg border border-blue-900 px-2.5 py-1 text-xs font-bold text-blue-950 hover:bg-blue-50"
              >
                <Plus className="h-3.5 w-3.5 text-orange-500" />
                Agregar otro
              </button>
            )}
          </div>

          {packs.map((pack, idx) => (
            <div
              key={idx}
              className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase text-slate-500">
                  Servicio #{idx + 1}
                </span>
                {packs.length > 1 && (
                  <button
                    type="button"
                    onClick={() => quitarFilaPack(idx)}
                    className="text-rose-600 hover:text-rose-800"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="grid gap-2.5 sm:grid-cols-3">
                <input
                  type="text"
                  placeholder="Ej. Corte de pasto patio estándar"
                  value={pack.titulo}
                  onChange={(e) => actualizarPack(idx, 'titulo', e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white p-2 text-xs sm:col-span-2"
                />
                <input
                  type="number"
                  min="0"
                  placeholder="Precio desde ($)"
                  value={pack.precioDesde}
                  onChange={(e) => actualizarPack(idx, 'precioDesde', e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white p-2 text-xs font-bold"
                />
              </div>

              <input
                type="text"
                placeholder="Breve detalle de qué incluye..."
                value={pack.descripcion}
                onChange={(e) => actualizarPack(idx, 'descripcion', e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs"
              />
            </div>
          ))}
        </div>

        <div className="flex items-start gap-2 rounded-xl bg-blue-50 p-3 text-[11px] text-blue-950">
          <ShieldCheck className="h-4 w-4 shrink-0 text-orange-500" />
          <p>
            Antes de publicar tu ficha verificamos tu identidad y línea de WhatsApp. Kravn Job conecta
            partes de forma transparente sin intermediar ni retener tus cobros.
          </p>
        </div>

        {errorForm && (
          <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
            {errorForm}
          </p>
        )}

        <button
          type="submit"
          className="w-full rounded-xl bg-orange-500 py-3 text-xs font-extrabold text-white transition hover:bg-orange-600 sm:text-sm"
        >
          Enviar perfil para verificación
        </button>
      </form>

      <SponsorBanner indice={0} compacto />
    </div>
  );
}