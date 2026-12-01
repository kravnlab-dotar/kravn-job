export const WHATSAPP_SOPORTE_KRAVN = '+54 (3755) 410654';

const CODIGOS_AREA_3_DIGITOS = new Set([
  '221', '223', '261', '264', '266', '280', '291', '299',
  '341', '342', '343', '351', '358', '362', '364', '370',
  '376', '379', '380', '381', '383', '385', '387', '388',
]);

/**
 * Devuelve los 10 dígitos nacionales limpios (ej: "3755410654"),
 * eliminando +54, +549, el 0 interurbano y el 15 móvil.
 */
export function extraer10DigitosAR(telefono: string): string {
  let digitos = (telefono || '').replace(/\D/g, '');

  if (digitos.startsWith('549') && digitos.length >= 13) {
    digitos = digitos.slice(3);
  } else if (digitos.startsWith('54') && digitos.length >= 12) {
    digitos = digitos.slice(2);
  }

  if (digitos.startsWith('0')) {
    digitos = digitos.slice(1);
  }

  // Si quedó con prefijo 15 intercalado (12 dígitos totales), lo depura
  if (digitos.length === 12) {
    if (digitos.startsWith('1115')) {
      digitos = '11' + digitos.slice(4);
    } else if (CODIGOS_AREA_3_DIGITOS.has(digitos.slice(0, 3)) && digitos.slice(3, 5) === '15') {
      digitos = digitos.slice(0, 3) + digitos.slice(5);
    } else if (digitos.slice(4, 6) === '15') {
      digitos = digitos.slice(0, 4) + digitos.slice(6);
    }
  }

  return digitos;
}

export function esMovilValidoAR(telefono: string): boolean {
  return extraer10DigitosAR(telefono).length === 10;
}

/**
 * Formatea cualquier teléfono argentino al estándar "+54 (cód) xxxxxx".
 */
export function formatearTelefonoInternacional(telefono: string): string {
  const digitos = extraer10DigitosAR(telefono);
  if (!digitos) return '';

  let lenCodigo = 4; // Oberá (3755) e interior por defecto
  if (digitos.startsWith('11')) {
    lenCodigo = 2;
  } else if (CODIGOS_AREA_3_DIGITOS.has(digitos.slice(0, 3))) {
    lenCodigo = 3;
  }

  if (digitos.length <= lenCodigo) {
    return `+54 (${digitos})`;
  }

  const codigo = digitos.slice(0, lenCodigo);
  const numero = digitos.slice(lenCodigo);
  return `+54 (${codigo}) ${numero}`;
}

/**
 * Genera el enlace oficial wa.me con prefijo 549 + 10 dígitos.
 */
export function crearLinkWhatsApp(telefono: string, mensaje?: string): string {
  const diezDigitos = extraer10DigitosAR(telefono);
  const numeroWA = diezDigitos.length === 10 ? `549${diezDigitos}` : `549${diezDigitos}`;
  const base = `https://wa.me/${numeroWA}`;
  if (!mensaje) return base;
  return `${base}?text=${encodeURIComponent(mensaje)}`;
}