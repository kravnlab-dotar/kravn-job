'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  EstadoPedido,
  EstadoPrestador,
  EstadoSolicitud,
  PedidoAbierto,
  Prestador,
  Resena,
  ServicioPack,
  Solicitud,
  UrgenciaPedido,
} from '@/types/marketplace';
import {
  PEDIDOS_INICIALES,
  PRESTADORES_INICIALES,
  RESENAS_INICIALES,
  SOLICITUDES_INICIALES,
} from '@/data/seedData';
import { generarSlug } from '@/utils/texto';

const STORAGE_KEY = 'kravn_job_v1';

interface NuevoPrestadorInput {
  nombre: string;
  rubroId: string;
  barrioZona: string;
  whatsapp: string;
  descripcion: string;
  valorVisita: number | null;
  textoVisita: string;
  atiendeUrgencias: boolean;
  packs: Omit<ServicioPack, 'id'>[];
}

interface NuevoPedidoInput {
  rubroId: string;
  titulo: string;
  descripcion: string;
  barrioZona: string;
  urgencia: UrgenciaPedido;
  clienteNombre: string;
  clienteWhatsapp: string;
}

interface NuevaSolicitudInput {
  prestadorId: string;
  prestadorNombre: string;
  rubroNombre: string;
  clienteNombre: string;
  clienteWhatsapp: string;
  detalleTrabajo: string;
  packElegido?: string;
  presupuestoAcordado?: number;
}

interface NuevaResenaInput {
  solicitudId: string;
  prestadorId: string;
  autorNombre: string;
  puntaje: number;
  comentario: string;
  puntualidad: boolean;
  precioAcordado: boolean;
}

interface JobContextType {
  prestadores: Prestador[];
  pedidos: PedidoAbierto[];
  solicitudes: Solicitud[];
  resenas: Resena[];
  agregarPrestador: (datos: NuevoPrestadorInput) => Prestador;
  cambiarEstadoPrestador: (id: string, estado: EstadoPrestador) => void;
  toggleVerificarPrestador: (id: string) => void;
  eliminarPrestadorSoft: (id: string) => void;
  crearPedidoAbierto: (datos: NuevoPedidoInput) => PedidoAbierto;
  postularAPedido: (pedidoId: string) => void;
  cambiarEstadoPedido: (pedidoId: string, estado: EstadoPedido) => void;
  crearSolicitud: (datos: NuevaSolicitudInput) => Solicitud;
  actualizarEstadoSolicitud: (solicitudId: string, estado: EstadoSolicitud) => void;
  publicarResena: (datos: NuevaResenaInput) => void;
  obtenerPromedioPrestador: (prestadorId: string) => { promedio: number; total: number };
  resetDemo: () => void;
}

const JobContext = createContext<JobContextType | undefined>(undefined);

function fechaHoyISO(): string {
  const ahora = new Date();
  const y = ahora.getFullYear();
  const m = String(ahora.getMonth() + 1).padStart(2, '0');
  const d = String(ahora.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function JobProvider({ children }: { children: React.ReactNode }) {
  const [prestadores, setPrestadores] = useState<Prestador[]>(PRESTADORES_INICIALES);
  const [pedidos, setPedidos] = useState<PedidoAbierto[]>(PEDIDOS_INICIALES);
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>(SOLICITUDES_INICIALES);
  const [resenas, setResenas] = useState<Resena[]>(RESENAS_INICIALES);
  const [cargado, setCargado] = useState(false);

  useEffect(() => {
    try {
      const guardado = localStorage.getItem(STORAGE_KEY);
      if (guardado) {
        const parsed = JSON.parse(guardado);
        if (Array.isArray(parsed.prestadores)) setPrestadores(parsed.prestadores);
        if (Array.isArray(parsed.pedidos)) setPedidos(parsed.pedidos);
        if (Array.isArray(parsed.solicitudes)) setSolicitudes(parsed.solicitudes);
        if (Array.isArray(parsed.resenas)) setResenas(parsed.resenas);
      }
    } catch {
      // Mantiene datos semilla si falla localStorage
    } finally {
      setCargado(true);
    }
  }, []);

  useEffect(() => {
    if (!cargado) return;
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ prestadores, pedidos, solicitudes, resenas })
      );
    } catch {
      // Ignora errores de cuota de almacenamiento
    }
  }, [prestadores, pedidos, solicitudes, resenas, cargado]);

  const agregarPrestador = (datos: NuevoPrestadorInput): Prestador => {
    const id = `prest-${Date.now()}`;
    const slugBase = generarSlug(`${datos.nombre}-${datos.rubroId}`);
    const slugExiste = prestadores.some((p) => p.slug === slugBase);
    const slug = slugExiste ? `${slugBase}-${Math.floor(Math.random() * 90 + 10)}` : slugBase;

    const nuevo: Prestador = {
      id,
      slug,
      nombre: datos.nombre,
      rubroId: datos.rubroId,
      barrioZona: datos.barrioZona,
      whatsapp: datos.whatsapp,
      descripcion: datos.descripcion,
      valorVisita: datos.valorVisita,
      textoVisita: datos.textoVisita,
      atiendeUrgencias: datos.atiendeUrgencias,
      verificado: false,
      estado: 'pendiente',
      activo: true,
      tiempoRespuesta: 'Menos de 1 hora',
      trabajosCompletados: 0,
      porcentajeCumplimiento: 100,
      fechaAlta: fechaHoyISO(),
      packs: datos.packs.map((pack, idx) => ({
        ...pack,
        id: `pack-${Date.now()}-${idx}`,
      })),
    };

    setPrestadores((prev) => [nuevo, ...prev]);
    return nuevo;
  };

  const cambiarEstadoPrestador = (id: string, estado: EstadoPrestador) => {
    setPrestadores((prev) =>
      prev.map((p) => (p.id === id ? { ...p, estado } : p))
    );
  };

  const toggleVerificarPrestador = (id: string) => {
    setPrestadores((prev) =>
      prev.map((p) => (p.id === id ? { ...p, verificado: !p.verificado } : p))
    );
  };

  const eliminarPrestadorSoft = (id: string) => {
    setPrestadores((prev) =>
      prev.map((p) => (p.id === id ? { ...p, activo: false } : p))
    );
  };

  const crearPedidoAbierto = (datos: NuevoPedidoInput): PedidoAbierto => {
    const nuevo: PedidoAbierto = {
      id: `ped-${Date.now()}`,
      ...datos,
      estado: 'abierto',
      fechaCreacion: fechaHoyISO(),
      postulacionesCount: 0,
    };
    setPedidos((prev) => [nuevo, ...prev]);
    return nuevo;
  };

  const postularAPedido = (pedidoId: string) => {
    setPedidos((prev) =>
      prev.map((ped) =>
        ped.id === pedidoId
          ? { ...ped, postulacionesCount: ped.postulacionesCount + 1 }
          : ped
      )
    );
  };

  const cambiarEstadoPedido = (pedidoId: string, estado: EstadoPedido) => {
    setPedidos((prev) =>
      prev.map((ped) => (ped.id === pedidoId ? { ...ped, estado } : ped))
    );
  };

  const crearSolicitud = (datos: NuevaSolicitudInput): Solicitud => {
    const nueva: Solicitud = {
      id: `sol-${Date.now()}`,
      ...datos,
      estado: 'enviada',
      fechaCreacion: fechaHoyISO(),
      tieneResena: false,
    };
    setSolicitudes((prev) => [nueva, ...prev]);
    return nueva;
  };

  const actualizarEstadoSolicitud = (solicitudId: string, estado: EstadoSolicitud) => {
    const previa = solicitudes.find((s) => s.id === solicitudId);
    setSolicitudes((prev) =>
      prev.map((s) => (s.id === solicitudId ? { ...s, estado } : s))
    );

    if (previa && previa.estado !== 'completada' && estado === 'completada') {
      setPrestadores((prev) =>
        prev.map((p) =>
          p.id === previa.prestadorId
            ? { ...p, trabajosCompletados: p.trabajosCompletados + 1 }
            : p
        )
      );
    }
  };

  const publicarResena = (datos: NuevaResenaInput) => {
    const nueva: Resena = {
      id: `res-${Date.now()}`,
      ...datos,
      fecha: fechaHoyISO(),
    };
    setResenas((prev) => [nueva, ...prev]);
    setSolicitudes((prev) =>
      prev.map((s) => (s.id === datos.solicitudId ? { ...s, tieneResena: true } : s))
    );
  };

  const obtenerPromedioPrestador = (prestadorId: string) => {
    const delPrestador = resenas.filter((r) => r.prestadorId === prestadorId);
    if (delPrestador.length === 0) {
      return { promedio: 5.0, total: 0 };
    }
    const suma = delPrestador.reduce((acc, r) => acc + r.puntaje, 0);
    return {
      promedio: Number((suma / delPrestador.length).toFixed(1)),
      total: delPrestador.length,
    };
  };

  const resetDemo = () => {
    setPrestadores(PRESTADORES_INICIALES);
    setPedidos(PEDIDOS_INICIALES);
    setSolicitudes(SOLICITUDES_INICIALES);
    setResenas(RESENAS_INICIALES);
    localStorage.removeItem(STORAGE_KEY);
  };

  return (
    <JobContext.Provider
      value={{
        prestadores,
        pedidos,
        solicitudes,
        resenas,
        agregarPrestador,
        cambiarEstadoPrestador,
        toggleVerificarPrestador,
        eliminarPrestadorSoft,
        crearPedidoAbierto,
        postularAPedido,
        cambiarEstadoPedido,
        crearSolicitud,
        actualizarEstadoSolicitud,
        publicarResena,
        obtenerPromedioPrestador,
        resetDemo,
      }}
    >
      {children}
    </JobContext.Provider>
  );
}

export function useJob() {
  const ctx = useContext(JobContext);
  if (!ctx) throw new Error('useJob debe usarse dentro de JobProvider');
  return ctx;
}