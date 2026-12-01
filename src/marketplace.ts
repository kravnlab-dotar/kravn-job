export type EstadoPrestador = 'pendiente' | 'aprobado' | 'pausado';
export type UrgenciaPedido = 'hoy' | 'esta_semana' | 'flexible';
export type EstadoPedido = 'abierto' | 'asignado' | 'cerrado';
export type EstadoSolicitud = 'enviada' | 'en_curso' | 'completada' | 'cancelada';

export interface Rubro {
  id: string;
  nombre: string;
  descripcion: string;
  icono: string;
  ejemploPack: string;
}

export interface ServicioPack {
  id: string;
  titulo: string;
  descripcion: string;
  precioDesde: number;
  unidad: string;
  tiempoEstimado: string;
}

export interface Prestador {
  id: string;
  slug: string;
  nombre: string;
  rubroId: string;
  barrioZona: string;
  whatsapp: string;
  descripcion: string;
  valorVisita: number | null; // null = Sin cargo / A convenir
  textoVisita: string;
  atiendeUrgencias: boolean;
  verificado: boolean;
  estado: EstadoPrestador;
  activo: boolean; // Soft Delete para Fase 2
  tiempoRespuesta: string;
  trabajosCompletados: number;
  porcentajeCumplimiento: number;
  packs: ServicioPack[];
  fechaAlta: string;
}

export interface PedidoAbierto {
  id: string;
  rubroId: string;
  titulo: string;
  descripcion: string;
  barrioZona: string;
  urgencia: UrgenciaPedido;
  clienteNombre: string;
  clienteWhatsapp: string;
  estado: EstadoPedido;
  fechaCreacion: string;
  postulacionesCount: number;
}

export interface Solicitud {
  id: string;
  prestadorId: string;
  prestadorNombre: string;
  rubroNombre: string;
  clienteNombre: string;
  clienteWhatsapp: string;
  detalleTrabajo: string;
  packElegido?: string;
  presupuestoAcordado?: number;
  estado: EstadoSolicitud;
  fechaCreacion: string;
  tieneResena: boolean;
}

export interface Resena {
  id: string;
  solicitudId: string;
  prestadorId: string;
  autorNombre: string;
  puntaje: number; // 1 a 5
  comentario: string;
  puntualidad: boolean;
  precioAcordado: boolean;
  fecha: string;
}