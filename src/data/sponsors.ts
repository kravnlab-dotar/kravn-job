export interface SponsorLocal {
  id: string;
  nombre: string;
  rubroSponsor: string;
  tituloOferta: string;
  descripcion: string;
  badge: string;
  zona: string;
  whatsapp: string;
}

export const CONTACTO_PUBLICIDAD_WA = '3755410654';

export const SPONSORS_LOCALES: SponsorLocal[] = [
  {
    id: 'spon-1',
    nombre: 'Ferretería Industrial del Centro',
    rubroSponsor: 'Materiales Eléctricos y Herramientas',
    tituloOferta: '10% OFF en materiales eléctricos, térmicas y cables',
    descripcion:
      'Presentando tu solicitud o perfil activo de Kravn Job en mostrador. Envíos en el día en radio urbano.',
    badge: 'SPONSOR OFICIAL · ELECTRICIDAD',
    zona: 'Av. Libertad · Oberá',
    whatsapp: '3755410654',
  },
  {
    id: 'spon-2',
    nombre: 'Agro & Jardín Misiones',
    rubroSponsor: 'Máquinas, Repuestos y Vivero',
    tituloOferta: 'Service express de motoguadañas y 15% OFF en insumos',
    descripcion:
      'Tanque, tanza, aceites 2T, fertilizantes y plantas ornamentales para jardineros y vecinos.',
    badge: 'SPONSOR OFICIAL · JARDINERÍA',
    zona: 'Ruta 14 · Oberá',
    whatsapp: '3755410654',
  },
];