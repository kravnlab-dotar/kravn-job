'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Flame,
  MapPin,
  Megaphone,
  Users,
} from 'lucide-react';
import { useJob } from '@/context/JobContext';
import { RUBROS } from '@/data/rubros';
import { UrgenciaPedido } from '@/types/marketplace';
import SponsorBanner from '@/components/ui/SponsorBanner';

export default function PedidoAbiertoPage() {
  const { pedidos, crearPedidoAbierto, postularAPedido } = useJob();

  const [rubroId, setRubroId] = useState(RUBROS[0].id);
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [barrioZona, setBarrioZona] = useState('');
  const [urgencia, setUrgencia] = useState<UrgenciaPedido>('esta_semana');
  const [clienteNombre, setClienteNombre] = useState('');
  const [clienteWhatsapp, setClienteWhatsapp] = useState('');
  const [publicadoOk, setPublicadoOk] = useState(false);

  const handlePublicar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!titulo.trim() || !barrioZona.trim() || !clienteNombre.trim() || !clienteWhatsapp.trim()) {
      return;
    }

    crearPedidoAbierto({
      rubroId,
      titulo: titulo.trim(),
      descripcion: descripcion.trim() || titulo.trim(),
      barrioZona: barrioZona.trim(),
      urgencia,
      clienteNombre: clienteNombre.trim(),
      clienteWhatsapp: clienteWhatsapp.trim(),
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
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs font-medium"
                >
                  {RUBROS.map((r) => (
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
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs font-medium"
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
                className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-xs"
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
                className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-xs"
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
                className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-xs"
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
                  className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700">Tu WhatsApp</label>
                <input
                  type="tel"
                  required
                  placeholder="Ej. 3755 412345"
                  value={clienteWhatsapp}
                  onChange={(e) => setClienteWhatsapp(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 p-2.5 text-xs"
                />
              </div>
            </div>
          </div>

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
              const rubro = RUBROS.find((r) => r.id === ped.rubroId);
              const urg = etiquetaUrgencia[ped.urgencia];
              return (
                <div
                  key={ped.id}
                  className="space-y-2.5 rounded-2xl border border-slate-200 bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-1.5">
                    <span className="rounded bg-blue-950 px-2 py-0.5 text-[11px] font-bold uppercase text-white">
                      {rubro?.nombre}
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

      {/* Banner Sponsor Comercial Local #2 */}
      <SponsorBanner indice={1} />
    </div>
  );
}