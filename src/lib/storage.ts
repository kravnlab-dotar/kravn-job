import { supabase } from './supabase';

export async function subirImagenMarketplace(
  file: File,
  carpeta: 'prestadores' | 'pedidos'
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
    console.error('Error subiendo imagen a Supabase Storage:', error.message);
    return null;
  }

  const { data } = supabase.storage.from('imagenes').getPublicUrl(nombreArchivo);
  return data.publicUrl;
}