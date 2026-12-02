'use client';

import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  EstadoPedido,
  EstadoPrestador,
  EstadoSolicitud,
  PedidoAbierto,
  Prestador,
  Resena,
  Rubro,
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
import { supabase } from '@/lib/supabase';
import { RUBROS } from '@/data/rubros';
import { SPONSORS_LOCALES } from '@/data/sponsors';
import type { SponsorConfig } from '@/components/ui/SponsorBanner';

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

export interface PerfilUsuario {
  id: string;
  nombre: string | null;
  email: string | null;
  dni: string | null;
  whatsapp: string | null;
  direccion: string | null;
  barrio: string | null;
  localidad: string | null;
  provincia: string | null;
  pais: string | null;
  rol: 'vecino' | 'prestador' | 'admin';
  rubro_oficio: string | null;
  foto_rostro_url: string | null;
  dni_frente_path: string | null;
  dni_dorso_path: string | null;
  identidad_verificada: boolean;
  puntos_confianza: number;
  datos_bloqueados: boolean;
  terminos_aceptados_at: string | null;
}

export interface PrestadorConEstadoAuth extends Prestador {
  desbloqueado?: boolean;
  fotoUrl?: string | null;
}

interface JobContextType {
  cargando: boolean;
  usuario: User | null;
  perfil: PerfilUsuario | null;
  esAdmin: boolean;
  estaLogueado: boolean;
  prestadores: PrestadorConEstadoAuth[];
  pedidos: PedidoAbierto[];
  solicitudes: Solicitud[];
  resenas: Resena[];
  rubros: Rubro[];
  sponsors: SponsorConfig[];
  modalAuthAbierto: boolean;
  motivoModalAuth: string;
  abrirModalAuth: (motivo?: string) => void;
  cerrarModalAuth: () => void;
  iniciarSesion: (email: string, password: string) => Promise<{ error: string | null }>;
  registrarCuentaRapida: (datos: {
    nombre: string;
    dni: string;
    direccion: string;
    barrio: string;
    localidad: string;
    provincia: string;
    pais: string;
    email: string;
    whatsapp: string;
    password: string;
    rol?: 'vecino' | 'prestador';
    fotoRostroUrl?: string | null;
    dniFrentePath?: string | null;
    dniDorsoPath?: string | null;
    terminosAceptados: boolean;
  }) => Promise<{ error: string | null; requiereConfirmacionEmail?: boolean }>;
  actualizarVerificacionPerfil: (datos: {
    direccion?: string;
    barrio?: string;
    localidad?: string;
    provincia?: string;
    pais?: string;
    rubroOficio?: string;
    fotoRostroUrl?: string;
    dniFrentePath?: string;
    dniDorsoPath?: string;
  }) => Promise<{ error: string | null }>;
  cerrarSesion: () => Promise<void>;
  recargarDatos: () => Promise<void>;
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

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function esUUID(val?: string | null): val is string {
  return Boolean(val && UUID_REGEX.test(val));
}

function fechaHoyISO(): string {
  const ahora = new Date();
  const y = ahora.getFullYear();
  const m = String(ahora.getMonth() + 1).padStart(2, '0');
  const d = String(ahora.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function urgenciaToDB(u: UrgenciaPedido): 'urgente' | 'esta_semana' | 'normal' {
  if (u === 'hoy') return 'urgente';
  if (u === 'esta_semana') return 'esta_semana';
  return 'normal';
}

function urgenciaFromDB(u: string): UrgenciaPedido {
  if (u === 'urgente') return 'hoy';
  if (u === 'esta_semana') return 'esta_semana';
  return 'flexible';
}

export function JobProvider({ children }: { children: React.ReactNode }) {
  const [cargando, setCargando] = useState(true);
  const [usuario, setUsuario] = useState<User | null>(null);
  const [perfil, setPerfil] = useState<PerfilUsuario | null>(null);

  const [prestadores, setPrestadores] = useState<PrestadorConEstadoAuth[]>(PRESTADORES_INICIALES);
  const [pedidos, setPedidos] = useState<PedidoAbierto[]>(PEDIDOS_INICIALES);
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>(SOLICITUDES_INICIALES);
  const [resenas, setResenas] = useState<Resena[]>(RESENAS_INICIALES);
  const [rubros, setRubros] = useState<Rubro[]>(() =>
  [...RUBROS].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' }))
);

  const [sponsors, setSponsors] = useState<SponsorConfig[]>(SPONSORS_LOCALES);

  const [modalAuthAbierto, setModalAuthAbierto] = useState(false);
  const [motivoModalAuth, setMotivoModalAuth] = useState(
    'Creá tu cuenta gratis en 10 segundos para ver tarifas exactas y contactar directo por WhatsApp.'
  );

  const cargarPerfil = useCallback(
    async (uid: string, emailFallback?: string | null, nombreFallback?: string | null) => {
      const { data, error } = await supabase
        .from('perfiles')
        .select('*')
        .eq('id', uid)
        .maybeSingle();

      if (data) {
        setPerfil({
          id: data.id,
          nombre: data.nombre ?? nombreFallback ?? null,
          email: data.email ?? emailFallback ?? null,
          dni: data.dni ?? null,
          whatsapp: data.whatsapp ?? null,
          direccion: data.direccion ?? null,
          barrio: data.barrio ?? null,
          localidad: data.localidad ?? 'Oberá',
          provincia: data.provincia ?? 'Misiones',
          pais: data.pais ?? 'Argentina',
          rol: (data.rol as 'vecino' | 'prestador' | 'admin') || 'vecino',
          rubro_oficio: data.rubro_oficio ?? null,
          foto_rostro_url: data.foto_rostro_url ?? null,
          dni_frente_path: data.dni_frente_path ?? null,
          dni_dorso_path: data.dni_dorso_path ?? null,
          identidad_verificada: Boolean(data.identidad_verificada),
          puntos_confianza: Number(data.puntos_confianza ?? 30),
          datos_bloqueados:
            data.datos_bloqueados !== undefined ? Boolean(data.datos_bloqueados) : true,
          terminos_aceptados_at: data.terminos_aceptados_at ?? null,
        });
        return;
      }

      if (!error) {
     const { data: authData } = await supabase.auth.getUser();
     const meta = authData.user?.user_metadata ?? {};
     await supabase.from('perfiles').upsert(
       {
         id: uid,
         nombre: meta.nombre || nombreFallback || emailFallback?.split('@')[0] || 'Usuario',
         email: emailFallback ?? null,
         dni: meta.dni ? String(meta.dni).replace(/\D/g, '') : null,
         whatsapp: meta.whatsapp ? String(meta.whatsapp) : null,
         direccion: meta.direccion ? String(meta.direccion) : null,
         barrio: meta.barrio ? String(meta.barrio) : null,
         localidad: meta.localidad ? String(meta.localidad) : 'Oberá',
         provincia: meta.provincia ? String(meta.provincia) : 'Misiones',
         pais: meta.pais ? String(meta.pais) : 'Argentina',
         rol: (meta.rol as 'vecino' | 'prestador' | 'admin') || 'vecino',
       },
       { onConflict: 'id' }
     );
   }

      setPerfil({
        id: uid,
        nombre: nombreFallback || emailFallback?.split('@')[0] || 'Usuario',
        email: emailFallback ?? null,
        dni: null,
        whatsapp: null,
        barrio: null,
        rol: 'vecino',
        rubro_oficio: null,
        foto_rostro_url: null,
        dni_frente_path: null,
        dni_dorso_path: null,
        identidad_verificada: false,
        puntos_confianza: 30,
        datos_bloqueados: true,
        direccion: null,
        localidad: 'Oberá',
        provincia: 'Misiones',
        pais: 'Argentina',
        terminos_aceptados_at: null,
      });
    },
    []
  );

  const recargarDatos = useCallback(async () => {
    setCargando(true);

    const [resPrestadores, resServicios, resPedidos, resResenas, resRubros, resSponsors] =
      await Promise.all([
        supabase.from('prestadores_publico').select('*').order('verificado', { ascending: false }),
        supabase.from('servicios_pack_publico').select('*').order('orden', { ascending: true }),
        supabase.from('pedidos_abiertos_publico').select('*').order('created_at', { ascending: false }),
        supabase.from('resenas').select('*').order('created_at', { ascending: false }),
        supabase
          .from('rubros')
          .select('*')
          .eq('activo', true)
          .order('nombre', { ascending: true }),
        supabase
          .from('sponsors')
          .select('*')
          .eq('activo', true)
          .order('orden', { ascending: true })
          .order('created_at', { ascending: false }),
      ]);

    if (resSponsors.data && resSponsors.data.length > 0) {
      setSponsors(
        resSponsors.data.map((s) => ({
          id: s.id,
          nombre: s.nombre,
          badge: s.badge || 'Auspiciante Local',
          zona: s.zona || 'Oberá · Misiones',
          tituloOferta: s.titulo_oferta,
          descripcion: s.descripcion,
          whatsapp: s.whatsapp,
          rubros: Array.isArray(s.rubros) && s.rubros.length > 0 ? s.rubros : ['_general'],
          imagenUrl: s.imagen_url || undefined,
          esPromoEspacio: Boolean(s.es_promo_espacio),
        }))
      );
    } else {
      setSponsors(SPONSORS_LOCALES);
    }

 if (resRubros.data && resRubros.data.length > 0) {
   const mapaBase = new Map(RUBROS.map((r) => [r.id, r]));
   const ordenados = resRubros.data
     .map((r) => {
       const base = mapaBase.get(r.id);
       return {
         id: r.id,
         nombre: r.nombre,
         descripcion: r.descripcion_corta || base?.descripcion || '',
         icono: base?.icono || 'Wrench',
         ejemploPack: base?.ejemploPack || 'Servicio estándar a domicilio',
       };
     })
     .sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' }));
   setRubros(ordenados);
 } else {
   setRubros(
     [...RUBROS].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es', { sensitivity: 'base' }))
   );
 }

    const { data: sessionData } = await supabase.auth.getSession();
    const userActual = sessionData.session?.user ?? null;

    let rowsTablaBase: Record<string, unknown>[] = [];
    if (userActual) {
      const { data: baseData } = await supabase
        .from('prestadores')
        .select('*')
        .eq('activo', true)
        .order('created_at', { ascending: false });
      rowsTablaBase = (baseData as Record<string, unknown>[]) ?? [];
    }

    const packsPorPrestador = new Map<string, ServicioPack[]>();
    (resServicios.data ?? []).forEach((s) => {
      const lista = packsPorPrestador.get(s.prestador_id) ?? [];
      lista.push({
        id: s.id,
        titulo: s.titulo,
        descripcion: s.descripcion ?? '',
        precioDesde: s.tarifa_base !== null ? Number(s.tarifa_base) : 0,
        unidad: s.unidad || 'por trabajo',
        tiempoEstimado: 'A coordinar',
      });
      packsPorPrestador.set(s.prestador_id, lista);
    });

    const mapRowToPrestador = (
      p: Record<string, unknown>,
      estadoForzado?: EstadoPrestador
    ): PrestadorConEstadoAuth => {
      const id = String(p.id);
      const presupuestoSinCargo = Boolean(p.presupuesto_sin_cargo);
      const tarifaRef =
        p.tarifa_referencia !== null && p.tarifa_referencia !== undefined
          ? Number(p.tarifa_referencia)
          : null;

      return {
        id,
        slug: String(p.slug),
        nombre: String(p.nombre),
        rubroId: String(p.rubro),
        barrioZona: String(p.zona_cobertura || 'Oberá'),
        whatsapp: p.whatsapp ? String(p.whatsapp) : '',
        descripcion: p.descripcion ? String(p.descripcion) : '',
        valorVisita: presupuestoSinCargo ? null : tarifaRef,
        textoVisita: p.politica_visita
          ? String(p.politica_visita)
          : presupuestoSinCargo
            ? 'Visita y presupuesto sin cargo en Oberá'
            : 'Consultar costo de visita técnica',
        atiendeUrgencias: Boolean(p.urgencias_24hs),
        verificado: Boolean(p.verificado),
        estado: estadoForzado ?? ((p.estado as EstadoPrestador) || 'aprobado'),
        activo: p.activo !== undefined ? Boolean(p.activo) : true,
        tiempoRespuesta: 'Menos de 1 hora',
        trabajosCompletados: Number(p.trabajos_completados ?? 0),
        porcentajeCumplimiento: Number(p.cumplimiento_presupuesto ?? 100),
        packs: packsPorPrestador.get(id) ?? [],
        fechaAlta: p.created_at ? String(p.created_at).slice(0, 10) : fechaHoyISO(),
        desbloqueado: p.desbloqueado !== undefined ? Boolean(p.desbloqueado) : Boolean(userActual),
        fotoUrl: p.foto_url ? String(p.foto_url) : null,
      };
    };

    const aprobadosPublicos = (resPrestadores.data ?? []).map((row) =>
      mapRowToPrestador(row as Record<string, unknown>, 'aprobado')
    );

    const idsPublicos = new Set(aprobadosPublicos.map((p) => p.id));
    const extrasAdmin = rowsTablaBase
      .filter((row) => !idsPublicos.has(String(row.id)))
      .map((row) => mapRowToPrestador(row));

    const combinados = [...extrasAdmin, ...aprobadosPublicos];
    setPrestadores(combinados.length > 0 ? combinados : PRESTADORES_INICIALES);

    if (resPedidos.data && resPedidos.data.length > 0) {
      setPedidos(
        resPedidos.data.map((ped) => ({
          id: ped.id,
          rubroId: ped.rubro,
          titulo: ped.titulo,
          descripcion: ped.detalle,
          barrioZona: ped.barrio,
          urgencia: urgenciaFromDB(ped.nivel_urgencia),
          clienteNombre: ped.cliente_nombre,
          clienteWhatsapp: ped.cliente_whatsapp ?? '',
          estado: (ped.estado as EstadoPedido) || 'abierto',
          fechaCreacion: ped.created_at ? String(ped.created_at).slice(0, 10) : fechaHoyISO(),
          postulacionesCount: 0,
        }))
      );
    } else {
      setPedidos(PEDIDOS_INICIALES);
    }

    const resenasData = resResenas.data ?? [];
    const solicitudesConResena = new Set(resenasData.map((r) => r.solicitud_id));

    if (resenasData.length > 0) {
      setResenas(
        resenasData.map((r) => ({
          id: r.id,
          solicitudId: r.solicitud_id,
          prestadorId: r.prestador_id,
          autorNombre: 'Vecino verificado',
          puntaje: Number(r.estrellas),
          comentario: r.comentario ?? '',
          puntualidad: Boolean(r.puntualidad),
          precioAcordado: Boolean(r.respeto_presupuesto),
          fecha: r.created_at ? String(r.created_at).slice(0, 10) : fechaHoyISO(),
        }))
      );
    } else {
      setResenas(RESENAS_INICIALES);
    }

    if (userActual) {
      const { data: solData } = await supabase
        .from('solicitudes')
        .select('*')
        .order('created_at', { ascending: false });

      if (solData && solData.length > 0) {
        const mapaPrestadores = new Map(combinados.map((p) => [p.id, p]));
        setSolicitudes(
          solData.map((s) => {
            const prest = mapaPrestadores.get(s.prestador_id);
            let detalleTrabajo = s.detalle ?? '';
            let packElegido: string | undefined;
            let presupuestoAcordado: number | undefined;
            let clienteNombre = userActual.user_metadata?.nombre || 'Cliente';
            let clienteWhatsapp = userActual.user_metadata?.whatsapp || '';

            try {
              if (s.detalle && s.detalle.startsWith('{')) {
                const parsed = JSON.parse(s.detalle);
                detalleTrabajo = parsed.detalleTrabajo ?? detalleTrabajo;
                packElegido = parsed.packElegido;
                presupuestoAcordado = parsed.presupuestoAcordado;
                clienteNombre = parsed.clienteNombre ?? clienteNombre;
                clienteWhatsapp = parsed.clienteWhatsapp ?? clienteWhatsapp;
              }
            } catch {
              // Mantiene detalle plano si no es JSON
            }

            return {
              id: s.id,
              prestadorId: s.prestador_id,
              prestadorNombre: prest?.nombre ?? 'Prestador',
              rubroNombre: prest?.rubroId ?? '',
              clienteNombre,
              clienteWhatsapp,
              detalleTrabajo,
              packElegido,
              presupuestoAcordado,
              estado: (s.estado as EstadoSolicitud) || 'enviada',
              fechaCreacion: s.created_at ? String(s.created_at).slice(0, 10) : fechaHoyISO(),
              tieneResena: solicitudesConResena.has(s.id),
            };
          })
        );
      } else {
        setSolicitudes(SOLICITUDES_INICIALES);
      }
    } else {
      setSolicitudes(SOLICITUDES_INICIALES);
    }

    setCargando(false);
  }, []);

  useEffect(() => {
    let montado = true;

    if (typeof window !== 'undefined') {
      const refParam = new URLSearchParams(window.location.search).get('ref');
      if (refParam && refParam.trim()) {
        const cleanRef = refParam.trim().toLowerCase().slice(0, 80);
        sessionStorage.setItem('kravn_qr_ref', cleanRef);

        const claveLog = `kravn_qr_logged_${cleanRef}`;
        if (!sessionStorage.getItem(claveLog)) {
          sessionStorage.setItem(claveLog, '1');
          void supabase.from('qr_escaneos').insert({
            ref_slug: cleanRef,
            ruta: window.location.pathname || '/',
          });
        }
      }
    }

    supabase.auth.getSession().then(async ({ data }) => {
      if (!montado) return;
      const u = data.session?.user ?? null;
      setUsuario(u);
      if (u) await cargarPerfil(u.id, u.email, u.user_metadata?.nombre);
      await recargarDatos();
    });

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const u = session?.user ?? null;
      setUsuario(u);
      if (u) {
        await cargarPerfil(u.id, u.email, u.user_metadata?.nombre);
      } else {
        setPerfil(null);
      }
      await recargarDatos();
    });

    return () => {
      montado = false;
      listener.subscription.unsubscribe();
    };
  }, [cargarPerfil, recargarDatos]);

  const abrirModalAuth = (motivo?: string) => {
    if (motivo) setMotivoModalAuth(motivo);
    setModalAuthAbierto(true);
  };

  const cerrarModalAuth = () => setModalAuthAbierto(false);

  const iniciarSesion = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (error) return { error: error.message };
    cerrarModalAuth();
    return { error: null };
  };

  const registrarCuentaRapida = async (datos: {
    nombre: string;
    dni: string;
    direccion: string;
    barrio: string;
    localidad: string;
    provincia: string;
    pais: string;
    email: string;
    whatsapp: string;
    password: string;
    rol?: 'vecino' | 'prestador';
    fotoRostroUrl?: string | null;
    dniFrentePath?: string | null;
    dniDorsoPath?: string | null;
    terminosAceptados: boolean;
  }) => {
    const redirectTo =
      typeof window !== 'undefined'
        ? `${window.location.origin}/perfil`
        : 'https://job.kravn.ar/perfil';

    const origenRef =
      typeof window !== 'undefined' ? sessionStorage.getItem('kravn_qr_ref') : null;

    const { data, error } = await supabase.auth.signUp({
      email: datos.email.trim(),
      password: datos.password,
      options: {
        emailRedirectTo: redirectTo,
        data: {
          nombre: datos.nombre.trim(),
          dni: datos.dni.replace(/\D/g, ''),
          direccion: datos.direccion.trim(),
          barrio: datos.barrio.trim(),
          localidad: datos.localidad.trim() || 'Oberá',
          provincia: datos.provincia.trim() || 'Misiones',
          pais: datos.pais.trim() || 'Argentina',
          whatsapp: datos.whatsapp.trim(),
          rol: datos.rol ?? 'vecino',
          foto_rostro_url: datos.fotoRostroUrl ?? null,
          dni_frente_path: datos.dniFrentePath ?? null,
          dni_dorso_path: datos.dniDorsoPath ?? null,
          terminos_aceptados: datos.terminosAceptados,
          origen_ref: origenRef,
        },
      },
    });

    if (error) return { error: error.message };

    // Si el email ya estaba registrado y confirmado, Supabase devuelve identities vacío
    if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return {
        error: 'Este correo electrónico ya tiene una cuenta registrada. Probá desde "Ya tengo cuenta".',
      };
    }

    // Si requiere confirmación por email, no cerramos el modal: mostramos pantalla de aviso
    if (!data.session) {
      return { error: null, requiereConfirmacionEmail: true };
    }

    cerrarModalAuth();
    return { error: null, requiereConfirmacionEmail: false };
  };

  const actualizarVerificacionPerfil = async (datos: {
    direccion?: string;
    barrio?: string;
    localidad?: string;
    provincia?: string;
    pais?: string;
    rubroOficio?: string;
    fotoRostroUrl?: string;
    dniFrentePath?: string;
    dniDorsoPath?: string;
  }) => {
    if (!usuario) return { error: 'No hay sesión activa.' };

    const payload: Record<string, string> = {};
    if (datos.direccion !== undefined) payload.direccion = datos.direccion.trim();
    if (datos.barrio !== undefined && datos.barrio.trim()) payload.barrio = datos.barrio.trim();
    if (datos.localidad !== undefined && datos.localidad.trim())
      payload.localidad = datos.localidad.trim();
    if (datos.provincia !== undefined && datos.provincia.trim())
      payload.provincia = datos.provincia.trim();
    if (datos.pais !== undefined && datos.pais.trim()) payload.pais = datos.pais.trim();
    if (datos.rubroOficio !== undefined) payload.rubro_oficio = datos.rubroOficio.trim();
    if (datos.fotoRostroUrl) payload.foto_rostro_url = datos.fotoRostroUrl;
    if (datos.dniFrentePath) payload.dni_frente_path = datos.dniFrentePath;
    if (datos.dniDorsoPath) payload.dni_dorso_path = datos.dniDorsoPath;

    const { error } = await supabase.from('perfiles').update(payload).eq('id', usuario.id);

    if (error) return { error: error.message };

    if (datos.rubroOficio && datos.rubroOficio.trim()) {
      await supabase
        .from('prestadores')
        .update({ rubro: datos.rubroOficio.trim() })
        .eq('user_id', usuario.id);
    }

    await cargarPerfil(usuario.id, usuario.email, usuario.user_metadata?.nombre);
    return { error: null };
  };

  const cerrarSesion = async () => {
    await supabase.auth.signOut();
  };

  const agregarPrestador = (datos: NuevoPrestadorInput): Prestador => {
    const tempId = `prest-${Date.now()}`;
    const slugBase = generarSlug(`${datos.nombre}-${datos.rubroId}`);
    const slug = `${slugBase}-${Math.floor(Math.random() * 900 + 100)}`;

    const nuevo: PrestadorConEstadoAuth = {
      id: tempId,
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
      desbloqueado: true,
      packs: datos.packs.map((pack, idx) => ({
        ...pack,
        id: `pack-${Date.now()}-${idx}`,
      })),
    };

    setPrestadores((prev) => [nuevo, ...prev]);

    void (async () => {
      const { data: insertado } = await supabase
        .from('prestadores')
        .insert({
          user_id: usuario?.id ?? null,
          slug,
          nombre: datos.nombre.trim(),
          rubro: datos.rubroId,
          descripcion: datos.descripcion.trim(),
          zona_cobertura: datos.barrioZona.trim() || 'Oberá',
          whatsapp: datos.whatsapp.trim(),
          urgencias_24hs: datos.atiendeUrgencias,
          presupuesto_sin_cargo: datos.valorVisita === null,
          politica_visita: datos.textoVisita,
          tarifa_referencia: datos.valorVisita ?? datos.packs[0]?.precioDesde ?? null,
          estado: 'pendiente',
        })
        .select('id')
        .single();

      if (insertado && datos.packs.length > 0) {
        await supabase.from('servicios_pack').insert(
          datos.packs.map((pk, idx) => ({
            prestador_id: insertado.id,
            titulo: pk.titulo.trim(),
            descripcion: pk.descripcion?.trim() ?? null,
            tarifa_base: pk.precioDesde,
            unidad: pk.unidad || 'por trabajo',
            orden: idx,
          }))
        );
      }
      await recargarDatos();
    })();

    return nuevo;
  };

  const cambiarEstadoPrestador = (id: string, estado: EstadoPrestador) => {
    setPrestadores((prev) => prev.map((p) => (p.id === id ? { ...p, estado } : p)));
    if (esUUID(id)) {
      void supabase.from('prestadores').update({ estado }).eq('id', id).then(() => recargarDatos());
    }
  };

  const toggleVerificarPrestador = (id: string) => {
    const actual = prestadores.find((p) => p.id === id);
    const nuevoValor = !actual?.verificado;
    setPrestadores((prev) =>
      prev.map((p) => (p.id === id ? { ...p, verificado: nuevoValor } : p))
    );
    if (esUUID(id)) {
      void supabase
        .from('prestadores')
        .update({ verificado: nuevoValor })
        .eq('id', id)
        .then(() => recargarDatos());
    }
  };

  const eliminarPrestadorSoft = (id: string) => {
    setPrestadores((prev) => prev.map((p) => (p.id === id ? { ...p, activo: false } : p)));
    if (esUUID(id)) {
      void supabase
        .from('prestadores')
        .update({ activo: false })
        .eq('id', id)
        .then(() => recargarDatos());
    }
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

    void supabase
      .from('pedidos_abiertos')
      .insert({
        cliente_id: usuario?.id ?? null,
        cliente_nombre: datos.clienteNombre.trim(),
        cliente_whatsapp: datos.clienteWhatsapp.trim(),
        rubro: datos.rubroId,
        nivel_urgencia: urgenciaToDB(datos.urgencia),
        barrio: datos.barrioZona.trim(),
        titulo: datos.titulo.trim(),
        detalle: datos.descripcion.trim(),
        estado: 'abierto',
      })
      .then(() => recargarDatos());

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
    if (esUUID(pedidoId)) {
      void supabase
        .from('pedidos_abiertos')
        .update({ estado })
        .eq('id', pedidoId)
        .then(() => recargarDatos());
    }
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

    if (usuario && esUUID(datos.prestadorId)) {
      void supabase
        .from('solicitudes')
        .insert({
          prestador_id: datos.prestadorId,
          cliente_id: usuario.id,
          detalle: JSON.stringify({
            detalleTrabajo: datos.detalleTrabajo,
            packElegido: datos.packElegido,
            presupuestoAcordado: datos.presupuestoAcordado,
            clienteNombre: datos.clienteNombre,
            clienteWhatsapp: datos.clienteWhatsapp,
          }),
          estado: 'enviada',
        })
        .then(() => recargarDatos());
    }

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

    if (esUUID(solicitudId)) {
      void supabase
        .from('solicitudes')
        .update({
          estado,
          completada_at: estado === 'completada' ? new Date().toISOString() : null,
        })
        .eq('id', solicitudId)
        .then(() => recargarDatos());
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

    if (usuario && esUUID(datos.solicitudId) && esUUID(datos.prestadorId)) {
      void supabase
        .from('resenas')
        .insert({
          solicitud_id: datos.solicitudId,
          prestador_id: datos.prestadorId,
          cliente_id: usuario.id,
          estrellas: datos.puntaje,
          puntualidad: datos.puntualidad,
          respeto_presupuesto: datos.precioAcordado,
          comentario: datos.comentario,
        })
        .then(() => recargarDatos());
    }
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
  };

  return (
    <JobContext.Provider
      value={{
        cargando,
        usuario,
        perfil,
        esAdmin: perfil?.rol === 'admin',
        estaLogueado: Boolean(usuario),
        prestadores,
        pedidos,
        solicitudes,
        resenas,
        rubros,
        sponsors,
        modalAuthAbierto,
        motivoModalAuth,
        abrirModalAuth,
        cerrarModalAuth,
        iniciarSesion,
        registrarCuentaRapida,
        actualizarVerificacionPerfil,
        cerrarSesion,
        recargarDatos,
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