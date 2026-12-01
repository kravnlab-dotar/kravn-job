'use client';

import { useState } from 'react';
import { Download, Share2 } from 'lucide-react';
import { Prestador } from '@/types/marketplace';
import { formatearARS } from '@/utils/texto';

interface Props {
  prestador: Prestador;
  rubroNombre: string;
  promedio: number;
  totalResenas: number;
}

export default function TarjetaPrestadorCanvas({
  prestador,
  rubroNombre,
  promedio,
  totalResenas,
}: Props) {
  const [generando, setGenerando] = useState(false);

  const generarYDescargar = async (compartir: boolean) => {
    setGenerando(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1080;
      canvas.height = 1350;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Fondo claro limpio
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(0, 0, 1080, 1350);

      // Cabecera Azul Profundo (#0f172a)
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 1080, 315);

      // Franja acento Naranja Vivo (#f97316)
      ctx.fillStyle = '#f97316';
      ctx.fillRect(0, 315, 1080, 12);

      // Marca superior
      ctx.fillStyle = '#fb923c';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText('KRAVN JOB · SERVICIOS LOCALES VERIFICADOS', 72, 86);

      // Rubro
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 54px sans-serif';
      ctx.fillText(rubroNombre.toUpperCase(), 72, 175);

      // Badge Naranja Vivo o Azul Rey
      ctx.fillStyle = prestador.verificado ? '#f97316' : '#1d4ed8';
      ctx.beginPath();
      ctx.roundRect(72, 212, 490, 52, 26);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 24px sans-serif';
      ctx.fillText(
        prestador.verificado
          ? '✓ IDENTIDAD Y WHATSAPP VERIFICADOS'
          : 'PERFIL REGISTRADO EN KRAVN JOB',
        98,
        246
      );

      // Tarjeta blanca central
      ctx.fillStyle = '#ffffff';
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(60, 360, 960, 760, 32);
      ctx.fill();
      ctx.stroke();

      // Nombre del prestador
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 52px sans-serif';
      ctx.fillText(prestador.nombre.slice(0, 28), 110, 455);

      // Zona y respuesta
      ctx.fillStyle = '#475569';
      ctx.font = '30px sans-serif';
      ctx.fillText(`Zona: ${prestador.barrioZona.slice(0, 42)}`, 110, 515);
      ctx.fillText(
        `★ ${promedio.toFixed(1)} (${totalResenas} reseñas) · ${prestador.trabajosCompletados} trabajos`,
        110,
        570
      );

      // Línea divisoria
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(110, 615);
      ctx.lineTo(970, 615);
      ctx.stroke();

      // Visita técnica
      ctx.fillStyle = '#1e3a8a';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText('VISITA / PRESUPUESTO:', 110, 675);
      ctx.fillStyle = '#0f172a';
      ctx.font = '30px sans-serif';
      ctx.fillText(prestador.textoVisita.slice(0, 46), 110, 720);

      // Servicios paquetizados destacados
      ctx.fillStyle = '#1e3a8a';
      ctx.font = 'bold 28px sans-serif';
      ctx.fillText('SERVICIOS CON TARIFA DE REFERENCIA:', 110, 800);

      let yOffset = 855;
      prestador.packs.slice(0, 2).forEach((pack) => {
        ctx.fillStyle = '#f1f5f9';
        ctx.beginPath();
        ctx.roundRect(110, yOffset - 36, 860, 105, 18);
        ctx.fill();

        ctx.fillStyle = '#0f172a';
        ctx.font = 'bold 28px sans-serif';
        ctx.fillText(pack.titulo.slice(0, 44), 135, yOffset + 6);

        ctx.fillStyle = '#ea580c';
        ctx.font = 'bold 28px sans-serif';
        ctx.fillText(`Desde ${formatearARS(pack.precioDesde)}`, 135, yOffset + 48);

        yOffset += 128;
      });

      // Pie Azul Profundo
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 1170, 1080, 180);

      ctx.fillStyle = '#fb923c';
      ctx.font = 'bold 26px sans-serif';
      ctx.fillText('PEDÍ PRESUPUESTO O MIRÁ RESEÑAS REALES EN:', 72, 1235);

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 34px sans-serif';
      ctx.fillText(`job.kravn.ar/prestador/${prestador.slug}`, 72, 1295);

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob((b) => resolve(b), 'image/png')
      );
      if (!blob) return;

      const file = new File([blob], `tarjeta-${prestador.slug}.png`, { type: 'image/png' });

      if (compartir && navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `${prestador.nombre} · ${rubroNombre}`,
          text: `Mirá mi perfil y trabajos verificados en Kravn Job: https://job.kravn.ar/prestador/${prestador.slug}`,
          files: [file],
        });
      } else {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `tarjeta-${prestador.slug}.png`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } finally {
      setGenerando(false);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      <button
        type="button"
        disabled={generando}
        onClick={() => generarYDescargar(false)}
        className="inline-flex items-center gap-2 rounded-xl border border-blue-900 bg-white px-3.5 py-2 text-xs font-extrabold text-blue-950 transition hover:bg-blue-50 disabled:opacity-50"
      >
        <Download className="h-4 w-4 text-orange-500" />
        {generando ? 'Generando...' : 'Descargar tarjeta para Estados'}
      </button>

      <button
        type="button"
        disabled={generando}
        onClick={() => generarYDescargar(true)}
        className="inline-flex items-center gap-2 rounded-xl bg-orange-500 px-3.5 py-2 text-xs font-extrabold text-white transition hover:bg-orange-600 disabled:opacity-50"
      >
        <Share2 className="h-4 w-4" />
        Compartir imagen
      </button>
    </div>
  );
}