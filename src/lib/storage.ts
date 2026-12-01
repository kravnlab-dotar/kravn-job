import { supabase } from './supabase';

export async function subirImagenMarketplace(
  file: File,
  carpeta: 'prestadores' | 'pedidos' | 'rostros'
): Promise<string | null> {
  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const nombreArchivo = `${carpeta}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;

  const { error } = await supabase.storage
    .from('imagenes')
    .upload(nombreArchivo, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    console.error('Error subiendo imagen pública:', error.message);
    return null;
  }

  const { data } = supabase.storage.from('imagenes').getPublicUrl(nombreArchivo);
  return data.publicUrl;
}

export async function subirDocumentoDNI(
  file: File,
  lado: 'frente' | 'dorso',
  dniLimpio: string
): Promise<string | null> {
  const extension = file.name.split('.').pop()?.toLowerCase() || 'jpg';
  const rutaPrivada = `dni/${dniLimpio || 'sin-dni'}/${lado}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 7)}.${extension}`;

  const { error } = await supabase.storage
    .from('documentos_identidad')
    .upload(rutaPrivada, file, {
      cacheControl: '3600',
      upsert: false,
    });

  if (error) {
    console.error(`Error subiendo DNI (${lado}):`, error.message);
    return null;
  }

  return rutaPrivada;
}

export async function obtenerUrlFirmadaDNI(rutaPrivada: string): Promise<string | null> {
  const { data, error } = await supabase.storage
    .from('documentos_identidad')
    .createSignedUrl(rutaPrivada, 300);

  if (error) return null;
  return data.signedUrl;
}