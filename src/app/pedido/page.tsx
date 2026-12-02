'use client';

import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Flame,
  Lock,
  MapPin,
  Megaphone,
  Phone,
  UserCheck,
  Users,
} from 'lucide-react';
import { useJob } from '@/context/JobContext';
import { RUBROS } from '@/data/rubros';
import { UrgenciaPedido } from '@/types/marketplace';
import SponsorBanner from '@/components/ui/SponsorBanner';
import InputMovilAR from '@/components/ui/InputMovilAR';
import { esMovilValidoAR, formatearTelefonoInternacional } from '@/utils/whatsapp';

export default function PedidoAbiertoPage() {
  const {
    pedidos,
    crearPedidoAbierto,
    postularAPedido,
    rubros,
    perfil,
    esAdmin,
    estaLogueado,
    abrirModalAuth,
  } = useJob();

  const listaRubros = rubros.length > 0 ? rubros : RUBROS;

  const [rubroId, setRubroId] = useState(listaRubros[0]?.id || 'electricidad');
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [barrioZona, setBarrioZona] = useState('');
  const [urgencia, setUrgencia] = useState<UrgenciaPedido>('esta_semana');
  const [clienteNombre, setClienteNombre] = useState('');
  const [clienteWhatsapp, setClienteWhatsapp] = useState('');
  const [publicadoOk, setPublicadoOk] = useState(false);
  const [errorForm, setErrorForm] = useState<string | null>(null);

  useEffect(() => {
    if (listaRubros.length > 0 && !listaRubros.some((r) => r.id === rubroId)) {
      setRubroId(listaRubros[0].id);
    }
  }, [listaRubros, rubroId]);

  useEffect(() => {
    if (!perfil) return;
    if (perfil.nombre) {
      setClienteNombre((prev) => prev || perfil.nombre || '');
    }
    if (perfil.whatsapp) {
      setClienteWhatsapp(formatearTelefonoInternacional(perfil.whatsapp));
    }
    if (perfil.barrio || perfil.localidad) {
      const zonaPerfil = [perfil.barrio, perfil.localidad].filter(Boolean).join(', ');
      setBarrioZona((prev) => prev || zonaPerfil);
    }
  }, [perfil]);

  const movilCuentaFijo =
    estaLogueado && !esAdmin && perfil?.whatsapp
      ? formatearTelefonoInternacional(perfil.whatsapp)
      : null;

  const handlePublicar = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorForm(null);

    const telefonoFinal = movilCuentaFijo || clienteWhatsapp;

    if (!titulo.trim() || !barrioZona.trim() || !clienteNombre.trim()) {
      setErrorForm('Completá el título del trabajo, tu barrio y tu nombre.');
      return;
    }

    if (!esMovilValidoAR(telefonoFinal)) {
      setErrorForm(
        'Completá tu móvil en formato +54 (cód) número con 10 dígitos totales (sin 0 ni 15).'
      );
      return;
    }

    crearPedidoAbierto({
      rubroId,
      titulo: titulo.trim(),
      descripcion: descripcion.trim() || titulo.trim(),
      barrioZona: barrioZona.trim(),
      urgencia,
      clienteNombre: clienteNombre.trim(),
      clienteWhatsapp: formatearTelefonoInternacional(telefonoFinal),
    });

    setTitulo('');
    setDescripcion('');
    setPublicadoOk(true);
  };

  const pedidosAbiertos = pedidos.filter((p) => p.estado === 'abierto');

  const etiquetaUrgencia: Record<UrgenciaPedido, { texto: string; clase: string }> = {
    hoy: { texto: 'Urgente · Hoy', clase: 'bg-rose-100 text-rose-900' },
    esta_semana: { texto: 'Esta semana', clase: 'bg-orange-100 text-orange-900' },
    flexible: { texto: 'Sin apuro / Programable', clase: 'bg-slate-100 text-slate-700' },
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-950">
          Publicar un Pedido Abierto
        </h1>
        <p className="text-sm text-slate-600">
          En vez de escribirle a 10 personas, describí lo que necesitás una sola vez. Los
          prestadores activos del rubro reciben el pedido masticado y te responden.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        {/* Formulario en 3 pasos */}
        <form
          onSubmit={handlePublicar}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-3"
        >
          {publicadoOk && (
            <div className="flex items-start gap-2.5 rounded-xl border border-blue-300 bg-blue-50 p-4 text-xs text-blue-950">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-orange-500" />
              <div>
                <p className="font-bold">¡Pedido publicado en el tablero local!</p>
                <p className="mt-0.5">
                  Ya aparece en la columna de pedidos activos para que los prestadores del
                  rubro puedan postularse.
                </p>
              </div>
            </div>
          )}

          {estaLogueado && perfil ? (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 px-3.5 py-2 text-xs text-emerald-950">
              <UserCheck className="h-4 w-4 shrink-0 text-emerald-700" />
              <span>
                Publicando como <strong>{perfil.nombre}</strong> ({perfil.puntos_confianza} pts de
                confianza)
              </span>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-700">
              <span>Ingresá para autocompletar tus datos y dar más respaldo al pedido.</span>
              <button
                type="button"
                onClick={() => abrirModalAuth()}
                className="font-extrabold text-orange-600 hover:underline"
              >
                Ingresar
              </button>
            </div>
          )}

          {/* Paso 1 */}
          <div className="space-y-3">
            <span className="inline-block rounded-full bg-blue-950 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
              Paso 1 · ¿Qué oficio necesitás?
            </span>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-700">Rubro</label>
                <select
                  value={rubroId}
                  onChange={(e) => setRubroId(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs font-medium focus:border-blue-900 focus:outline-none"
                >
                  {listaRubros.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.nombre}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">Urgencia</label>
                <select
                  value={urgencia}
                  onChange={(e) => setUrgencia(e.target.value as UrgenciaPedido)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs font-medium focus:border-blue-900 focus:outline-none"
                >
                  <option value="hoy">Urgente (Hoy mismo)</option>
                  <option value="esta_semana">Esta semana</option>
                  <option value="flexible">Sin apuro / Programable</option>
                </select>
              </div>
            </div>
          </div>

          {/* Paso 2 */}
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <span className="inline-block rounded-full bg-blue-950 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
              Paso 2 · Detalle masticado y zona
            </span>

            <div>
              <label className="block text-xs font-bold text-slate-700">
                Título corto del trabajo
              </label>
              <input
                type="text"
                required
                placeholder="Ej. Cortar pasto de patio 10x25 y limpiar vereda"
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-xs focus:border-blue-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700">
                Barrio o referencia de zona
              </label>
              <input
                type="text"
                required
                placeholder="Ej. Barrio Villa Svea / Centro cerca de Av. Sarmiento"
                value={barrioZona}
                onChange={(e) => setBarrioZona(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-xs focus:border-blue-900 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700">
                Aclaraciones útiles (medidas, acceso, materiales)
              </label>
              <textarea
                rows={3}
                placeholder="Ej. El pasto tiene unos 20 cm, hay acceso por portón lateral. Si retirás las ramas mejor."
                value={descripcion}
                onChange={(e) => setDescripcion(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-xs focus:border-blue-900 focus:outline-none"
              />
            </div>
          </div>

          {/* Paso 3 */}
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <span className="inline-block rounded-full bg-blue-950 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
              Paso 3 · ¿A quién le responden?
            </span>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-700">Tu nombre</label>
                <input
                  type="text"
                  required
                  placeholder="Ej. Cristian K."
                  value={clienteNombre}
                  onChange={(e) => setClienteNombre(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-xs focus:border-blue-900 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-slate-700">Tu WhatsApp</label>
                {movilCuentaFijo ? (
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
                ) : (
                  <>
                    <InputMovilAR
                      key={perfil?.whatsapp || 'manual'}
                      value={clienteWhatsapp}
                      onChange={setClienteWhatsapp}
                      required
                      variante="light"
                    />
                    <p className="mt-1 text-[10px] text-slate-500">
                      Sin 0 ni 15 · Ej: +54 (3755) 412345
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>

          {errorForm && (
            <p className="rounded-xl bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {errorForm}
            </p>
          )}

          <button
            type="submit"
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 py-3 text-xs font-extrabold text-white transition hover:bg-orange-600 sm:text-sm"
          >
            <Megaphone className="h-4 w-4" />
            Publicar Pedido Abierto Gratis
          </button>
        </form>

        {/* Columna derecha: Tablero en vivo de Pedidos Abiertos */}
        <div className="space-y-3 lg:col-span-2">
          <div>
            <h2 className="text-base font-extrabold text-slate-950">
              Pedidos Abiertos Hoy ({pedidosAbiertos.length})
            </h2>
            <p className="text-xs text-slate-500">
              Vista de lo que ven los prestadores listos para cotizar.
            </p>
          </div>

          <div className="space-y-3">
            {pedidosAbiertos.map((ped) => {
              const rubro = listaRubros.find((r) => r.id === ped.rubroId);
              const urg = etiquetaUrgencia[ped.urgencia];
              return (
                <div
                  key={ped.id}
                  className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="rounded bg-blue-950 px-2 py-0.5 text-[11px] font-bold uppercase text-white">
                      {rubro?.nombre || ped.rubroId}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold ${urg.clase}`}
                    >
                      {ped.urgencia === 'hoy' ? (
                        <Flame className="h-3 w-3" />
                      ) : (
                        <Clock className="h-3 w-3" />
                      )}
                      {urg.texto}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-950">{ped.titulo}</h3>
                  <p className="text-xs text-slate-600">{ped.descripcion}</p>

                  <div className="flex items-center justify-between pt-1 text-[11px] text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-blue-800" />
                      {ped.barrioZona}
                    </span>
                    <span className="inline-flex items-center gap-1 font-bold text-slate-700">
                      <Users className="h-3 w-3 text-orange-500" />
                      {ped.postulacionesCount} interesados
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => postularAPedido(ped.id)}
                    className="w-full rounded-xl border border-blue-900 bg-blue-50/70 py-2 text-xs font-extrabold text-blue-950 transition hover:bg-blue-100"
                  >
                    + Simular respuesta de prestador
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <SponsorBanner indice={1} />
    </div>
  );
}