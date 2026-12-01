export function limpiarTelefonoWhatsApp(telefono: string): string {
  const soloNumeros = telefono.replace(/\D/g, '');
  if (!soloNumeros) return '';

  // Si ya empieza con 549 y tiene longitud completa
  if (soloNumeros.startsWith('549') && soloNumeros.length >= 12) {
    return soloNumeros;
  }

  // Si empieza con 54 sin el 9 móvil
  if (soloNumeros.startsWith('54') && soloNumeros.length === 12) {
    return `549${soloNumeros.slice(2)}`;
  }

  // Número argentino local de 10 dígitos (ej. 3755123456)
  const sinCeroInicial = soloNumeros.replace(/^0+/, '');
  if (sinCeroInicial.length === 10) {
    return `549${sinCeroInicial}`;
  }

  return soloNumeros;
}

export function crearLinkWhatsApp(telefono: string, mensaje: string): string {
  const numeroLimpio = limpiarTelefonoWhatsApp(telefono);
  const textoCodificado = encodeURIComponent(mensaje);
  return `https://wa.me/${numeroLimpio}?text=${textoCodificado}`;
}