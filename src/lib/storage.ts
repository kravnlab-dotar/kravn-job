import { supabase } from './supabase';

async function optimizarImagenAWebP(
  file: File,
  maxAncho = 800,
  calidad = 0.85
): Promise<Blob | File> {
  if (typeof document === 'undefined' || !file.type.startsWith('image/')) {
    return file;
  }

  return new Promise((resolve) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const escala = img.width > maxAncho ? maxAncho / img.width : 1;
      const ancho = Math.round(img.width * escala);
      const alto = Math.round(img.height * escala);

      const canvas = document.createElement('canvas');
      canvas.width = ancho;
      canvas.height = alto;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(file);
        return;
      }

      ctx.drawImage(img, 0, 0, ancho, alto);
      canvas.toBlob(
        (blob) => {
          resolve(blob || file);
        },
        'image/webp',
        calidad
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };

    img.src = objectUrl;
  });
}

export async function subirImagenMarketplace(
  file: File,
  carpeta: 'prestadores' | 'pedidos' | 'rostros' | 'sponsors'
): Promise<string | null> {
  const maxAncho = carpeta === 'rostros' ? 600 : 800;
  const archivoProcesado = await optimizarImagenAWebP(file, maxAncho, 0.85);

  const esWebP = archivoProcesado.type === 'image/webp';
  const extension = esWebP
    ? 'webp'
    : file.name.split('.').pop()?.toLowerCase() || 'jpg';

  const nombreArchivo = `${carpeta}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`;

  const { error } = await supabase.storage
    .from('imagenes')
    .upload(nombreArchivo, archivoProcesado, {
      cacheControl: '3600',
      contentType: archivoProcesado.type || undefined,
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
  dni: string
): Promise<string | null> {
  const dniLimpio = dni.replace(/\D/g, '') || 'sin-dni';
  const archivoProcesado = await optimizarImagenAWebP(file, 1200, 0.88);

  const esWebP = archivoProcesado.type === 'image/webp';
  const extension = esWebP
    ? 'webp'
    : file.name.split('.').pop()?.toLowerCase() || 'jpg';

  const ruta = `${dniLimpio}/${lado}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${extension}`;

  const { error } = await supabase.storage
    .from('documentos_dni')
    .upload(ruta, archivoProcesado, {
      cacheControl: '3600',
      contentType: archivoProcesado.type || undefined,
      upsert: false,
    });

  if (error) {
    console.error('Error subiendo documento DNI:', error.message);
    return null;
  }

  return ruta;
}

export async function obtenerUrlFirmadaDNI(
  path: string | null | undefined,
  expiracionSegundos = 3600
): Promise<string | null> {
  if (!path || !path.trim()) return null;
  if (path.startsWith('http://') || path.startsWith('https://')) {
    return path;
  }

  const { data, error } = await supabase.storage
    .from('documentos_dni')
    .createSignedUrl(path, expiracionSegundos);

  if (error) {
    console.error('Error generando URL firmada DNI:', error.message);
    return null;
  }

  return data?.signedUrl ?? null;
}

export async function eliminarDocumentosDNI(
  ...rutas: (string | null | undefined | (string | null | undefined)[])[]
): Promise<void> {
  const listaLimpia = rutas
    .flat()
    .filter((r): r is string => typeof r === 'string' && r.trim().length > 0);

  if (listaLimpia.length === 0) return;

  const { error } = await supabase.storage
    .from('documentos_dni')
    .remove(listaLimpia);

  if (error) {
    console.error('Error eliminando documentos DNI:', error.message);
  }
}

export async function eliminarImagenPublicaPorUrl(publicUrl: string): Promise<void> {
  const marcador = '/storage/v1/object/public/imagenes/';
  const idx = publicUrl.indexOf(marcador);
  if (idx === -1) return;

  const rutaRelativa = decodeURIComponent(publicUrl.slice(idx + marcador.length));
  if (!rutaRelativa) return;

  await supabase.storage.from('imagenes').remove([rutaRelativa]);
}