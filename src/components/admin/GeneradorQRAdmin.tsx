'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  Check,
  Copy,
  Download,
  FileCode2,
  QrCode,
  Sticker,
  Store,
} from 'lucide-react';
import { useJob } from '@/context/JobContext';
import { generarSlug } from '@/utils/texto';

const DESTINOS_QR = [
  {
    id: 'portada',
    label: 'Portada General (Recomendado para calcos)',
    ruta: '/',
    descripcion: 'Muestra el directorio de oficios, pedidos abiertos y acceso para prestadores.',
  },
  {
    id: 'publicar',
    label: 'Directo a Publicar Oficio (/publicar)',
    ruta: '/publicar',
    descripcion: 'Ideal para tarjetas entregadas en mano a electricistas, plomeros, herreros, etc.',
  },
  {
    id: 'pedido',
    label: 'Directo a Publicar Pedido (/pedido)',
    ruta: '/pedido',
    descripcion: 'Ideal para vecinos que necesitan pedir presupuesto rápido.',
  },
];

function dibujarRectanguloRedondeado(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export default function GeneradorQRAdmin() {
  const { esAdmin } = useJob();
  const canvasPreviewRef = useRef<HTMLCanvasElement | null>(null);

  const [destinoId, setDestinoId] = useState<string>('portada');
  const [nombreComercioRef, setNombreComercioRef] = useState<string>('');
  const [copiado, setCopiado] = useState(false);
  const [descargandoCalco, setDescargandoCalco] = useState(false);

  const destinoActual =
    DESTINOS_QR.find((d) => d.id === destinoId) ?? DESTINOS_QR[0];

  const urlFinal = useMemo(() => {
    const base = `https://job.kravn.ar${destinoActual.ruta}`;
    const refSlug = generarSlug(nombreComercioRef.trim());
    if (!refSlug) return base;
    return `${base}?ref=${refSlug}`;
  }, [destinoActual.ruta, nombreComercioRef]);

  useEffect(() => {
    if (!esAdmin || !canvasPreviewRef.current) return;
    void QRCode.toCanvas(canvasPreviewRef.current, urlFinal, {
      width: 240,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#172554',
        light: '#ffffff',
      },
    });
  }, [urlFinal, esAdmin]);

  if (!esAdmin) return null;

  const dispararDescarga = (href: string, filename: string) => {
    const a = document.createElement('a');
    a.href = href;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const descargarPNGPuro = async () => {
    const dataUrl = await QRCode.toDataURL(urlFinal, {
      width: 1200,
      margin: 2,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#172554',
        light: '#ffffff',
      },
    });
    const sufijo = generarSlug(nombreComercioRef) || destinoActual.id;
    dispararDescarga(dataUrl, `kravn-job-qr-${sufijo}-1200px.png`);
  };

  const descargarSVGVectorial = async () => {
    const svgString = await QRCode.toString(urlFinal, {
      type: 'svg',
      margin: 2,
      errorCorrectionLevel: 'H',
      color: {
        dark: '#172554',
        light: '#ffffff',
      },
    });
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const urlBlob = URL.createObjectURL(blob);
    const sufijo = generarSlug(nombreComercioRef) || destinoActual.id;
    dispararDescarga(urlBlob, `kravn-job-qr-${sufijo}.svg`);
    setTimeout(() => URL.revokeObjectURL(urlBlob), 1000);
  };

  const descargarCalcoMostrador = async () => {
    setDescargandoCalco(true);
    try {
      const W = 1000;
      const H = 1260;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Fondo blanco y marco azul profundo
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = '#172554';
      ctx.lineWidth = 16;
      ctx.strokeRect(8, 8, W - 16, H - 16);

      // Cabecera azul
      ctx.fillStyle = '#172554';
      ctx.fillRect(16, 16, W - 32, 214);

      // Píldora naranja superior
      ctx.fillStyle = '#f97316';
      dibujarRectanguloRedondeado(ctx, 330, 42, 340, 38, 19);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 20px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('OBERÁ · MISIONES', W / 2, 68);

      // Título principal
      ctx.fillStyle = '#ffffff';
      ctx.font = '900 66px system-ui, -apple-system, sans-serif';
      ctx.fillText('KRAVN JOB', W / 2, 146);

      // Bajada cabecera
      ctx.fillStyle = '#fed7aa';
      ctx.font = '600 26px system-ui, -apple-system, sans-serif';
      ctx.fillText('Oficios y servicios locales verificados', W / 2, 194);

      // Generar QR de alta definición en canvas auxiliar
      const qrCanvas = document.createElement('canvas');
      await QRCode.toCanvas(qrCanvas, urlFinal, {
        width: 620,
        margin: 2,
        errorCorrectionLevel: 'H',
        color: {
          dark: '#0f172a',
          light: '#ffffff',
        },
      });

      // Marco sutil alrededor del QR
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 3;
      dibujarRectanguloRedondeado(ctx, 182, 258, 636, 636, 12);
      ctx.stroke();

      ctx.drawImage(qrCanvas, 190, 266, 620, 620);

      // Textos de llamado a la acción para clientes del comercio
      ctx.fillStyle = '#0f172a';
      ctx.font = '800 34px system-ui, -apple-system, sans-serif';
      ctx.fillText('¿Necesitás un arreglo o servicio en casa?', W / 2, 956);

      ctx.fillStyle = '#475569';
      ctx.font = '600 26px system-ui, -apple-system, sans-serif';
      ctx.fillText('Escaneá y hablá directo por WhatsApp sin vueltas', W / 2, 1004);

      // Franja naranja para prestadores de oficios
      ctx.fillStyle = '#f97316';
      dibujarRectanguloRedondeado(ctx, 80, 1058, 840, 78, 16);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = '800 27px system-ui, -apple-system, sans-serif';
      ctx.fillText('¿Tenés un oficio? Publicate gratis · job.kravn.ar', W / 2, 1106);

      // Pie con referencia de punto o indicación de cámara
      ctx.fillStyle = '#64748b';
      ctx.font = '600 21px system-ui, -apple-system, sans-serif';
      const textoPie = nombreComercioRef.trim()
        ? `Punto recomendado · ${nombreComercioRef.trim()}`
        : 'Apuntá la cámara de tu celular al código QR';
      ctx.fillText(textoPie, W / 2, 1204);

      const dataUrl = canvas.toDataURL('image/png');
      const sufijo = generarSlug(nombreComercioRef) || 'mostrador';
      dispararDescarga(dataUrl, `kravn-job-calco-${sufijo}.png`);
    } finally {
      setDescargandoCalco(false);
    }
  };

  const copiarEnlace = async () => {
    await navigator.clipboard.writeText(urlFinal);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  };

  return (
    <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center gap-2.5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-950 text-orange-400">
          <QrCode className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-base font-extrabold text-slate-950">
            Kit QR y Difusión Física (Calcos y Tarjetas)
          </h2>
          <p className="text-xs text-slate-500">
            Descargá el QR en SVG vectorial, PNG puro o calco listo para mostrador de comercios.
          </p>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-12 md:items-center">
        {/* Configuración izquierda */}
        <div className="space-y-3.5 text-xs md:col-span-7">
          <div>
            <label className="block font-bold text-slate-700">
              Destino al escanear el QR
            </label>
            <select
              value={destinoId}
              onChange={(e) => setDestinoId(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2.5 font-bold text-slate-900 focus:border-blue-900 focus:bg-white focus:outline-none"
            >
              {DESTINOS_QR.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.label}
                </option>
              ))}
            </select>
            <p className="mt-1 text-[11px] text-slate-500">{destinoActual.descripcion}</p>
          </div>

          <div>
            <label className="flex items-center gap-1.5 font-bold text-slate-700">
              <Store className="h-3.5 w-3.5 text-orange-500" />
              Etiqueta de comercio o punto físico (Opcional)
            </label>
            <input
              type="text"
              placeholder="Ej. Ferretería Centro (agrega ?ref=ferreteria-centro)"
              value={nombreComercioRef}
              onChange={(e) => setNombreComercioRef(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs focus:border-blue-900 focus:outline-none"
            />
          </div>

          {/* URL resultante */}
          <div className="flex items-center justify-between gap-2 rounded-xl border border-blue-200 bg-blue-50/70 px-3 py-2">
            <span className="truncate font-mono text-[11px] font-bold text-blue-950">
              {urlFinal}
            </span>
            <button
              type="button"
              onClick={() => void copiarEnlace()}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-white px-2.5 py-1 text-[11px] font-extrabold text-blue-950 shadow-2xs hover:bg-blue-100"
            >
              {copiado ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" /> Copiado
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" /> Copiar
                </>
              )}
            </button>
          </div>

          {/* Botones de descarga */}
          <div className="grid gap-2 pt-1 sm:grid-cols-3">
            <button
              type="button"
              disabled={descargandoCalco}
              onClick={() => void descargarCalcoMostrador()}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-orange-500 px-3 py-2.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-orange-600 disabled:opacity-50"
            >
              <Sticker className="h-4 w-4 shrink-0" />
              Calco Mostrador
            </button>

            <button
              type="button"
              onClick={() => void descargarPNGPuro()}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-blue-950 px-3 py-2.5 text-xs font-extrabold text-white transition hover:bg-blue-900"
            >
              <Download className="h-4 w-4 shrink-0 text-orange-400" />
              QR PNG (1200px)
            </button>

            <button
              type="button"
              onClick={() => void descargarSVGVectorial()}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-xs font-extrabold text-slate-800 transition hover:bg-slate-50"
            >
              <FileCode2 className="h-4 w-4 shrink-0 text-blue-900" />
              QR Vector SVG
            </button>
          </div>
        </div>

        {/* Vista previa derecha */}
        <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-blue-900 bg-slate-50 p-4 text-center md:col-span-5">
          <span className="mb-2 rounded-full bg-blue-950 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-orange-300">
            Vista previa QR · Nivel H
          </span>
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white p-2 shadow-xs">
            <canvas ref={canvasPreviewRef} className="block h-48 w-48" />
          </div>
          <p className="mt-2 text-[11px] font-bold text-slate-700">
            {nombreComercioRef.trim()
              ? `Punto: ${nombreComercioRef.trim()}`
              : 'Kravn Job · Oberá'}
          </p>
        </div>
      </div>
    </section>
  );
}