import Link from 'next/link';
import { ArrowLeft, Lock, ShieldCheck } from 'lucide-react';

export default function PoliticaPrivacidadPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-blue-950"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Volver al inicio
      </Link>

      <header className="rounded-2xl border border-slate-200 bg-white p-6">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-extrabold text-emerald-900">
          <Lock className="h-3.5 w-3.5 text-emerald-600" />
          Ley N° 25.326 · Protección de Datos Personales
        </div>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-950">
          Política de Privacidad y Tratamiento de Datos
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Última actualización: Diciembre de 2026 · Responsable: Cristian Ariel Krawczyk (Kravn), Oberá, Misiones, Argentina.
        </p>

        {/* Resumen claro estilo Mercado Libre */}
        <div className="mt-4 rounded-xl border border-blue-200 bg-blue-50/70 p-4 text-xs leading-relaxed text-slate-800">
          <p className="flex items-center gap-1.5 font-extrabold text-blue-950">
            <ShieldCheck className="h-4 w-4 text-blue-800" />
            Cómo cuidamos tu información
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-700">
            <li>
              <strong>Tu DNI y tu dirección exacta nunca se publican:</strong> Se guardan en un
              almacenamiento privado de acceso restringido únicamente para validar identidad y
              prevenir fraudes.
            </li>
            <li>
              <strong>No vendemos ni cedemos tus datos:</strong> Tu número de teléfono y foto de
              perfil solo se muestran a usuarios registrados dentro de la plataforma para coordinar
              trabajos.
            </li>
            <li>
              <strong>Tenés control sobre tus datos:</strong> Podés pedir el acceso, rectificación
              o baja de tu cuenta en cualquier momento escribiendo a{' '}
              <strong>soporte@kravn.ar</strong>.
            </li>
          </ul>
        </div>
      </header>

      <article className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 text-xs leading-relaxed text-slate-700 sm:text-sm">
        <section className="space-y-1.5">
          <h2 className="text-base font-extrabold text-slate-950">
            1. Responsable de la Base de Datos
          </h2>
          <p>
            El responsable del tratamiento de los datos personales recolectados a través de{' '}
            <strong>Kravn Job</strong> (<code>job.kravn.ar</code>) es{' '}
            <strong>Cristian Ariel Krawczyk</strong>, con domicilio en la ciudad de Oberá, Provincia
            de Misiones, República Argentina, y correo de contacto oficial{' '}
            <strong>soporte@kravn.ar</strong>.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-base font-extrabold text-slate-950">
            2. Datos Recolectados y Finalidad
          </h2>
          <p>Recolectamos exclusivamente los datos necesarios para operar un mercado local seguro:</p>
          <ul className="list-disc space-y-1 pl-5">
            <li>
              <strong>Datos identificatorios y de contacto:</strong> Nombre y apellido, correo
              electrónico y teléfono móvil (+54), utilizados para crear la cuenta, vincular
              solicitudes y habilitar el contacto directo por WhatsApp entre usuarios registrados.
            </li>
            <li>
              <strong>Datos de ubicación:</strong> Dirección, barrio, localidad, provincia y país,
              utilizados para asignar cercanía geográfica y mejorar la seguridad en servicios a
              domicilio. La calle y altura exactas no se exhiben públicamente en el directorio.
            </li>
            <li>
              <strong>Documentación respaldatoria (DNI frente/dorso) y fotografía de rostro:</strong>{' '}
              Utilizadas exclusivamente para verificar la identidad real del titular, calcular su
              Puntaje de Confianza y evitar suplantaciones de identidad.
            </li>
          </ul>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-base font-extrabold text-slate-950">
            3. Seguridad y Almacenamiento Privado de Documentos
          </h2>
          <p>
            Las imágenes del Documento Nacional de Identidad se alojan en contenedores privados sin
            URL pública, protegidos mediante políticas de control de acceso a nivel de fila (RLS) y
            enlaces firmados temporales de corta duración accesibles únicamente por la administración
            para auditoría de identidad.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-base font-extrabold text-slate-950">
            4. Derechos de Acceso, Rectificación y Supresión (Ley N° 25.326)
          </h2>
          <p>
            El titular de los datos personales tiene la facultad de ejercer el derecho de acceso a
            los mismos en forma gratuita a intervalos no inferiores a seis meses, salvo que se
            acredite un interés legítimo al efecto conforme lo establecido en el artículo 14, inciso
            3 de la Ley N° 25.326. Asimismo, podrá solicitar la rectificación, actualización o
            supresión definitiva de sus datos personales enviando un correo a{' '}
            <strong>soporte@kravn.ar</strong>.
          </p>
          <p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
            La <strong>Agencia de Acceso a la Información Pública (AAIP)</strong>, en su carácter de
            Órgano de Control de la Ley N° 25.326, tiene la atribución de atender las denuncias y
            reclamos que interpongan quienes resulten afectados en sus derechos por incumplimiento de
            las normas vigentes en materia de protección de datos personales.
          </p>
        </section>
      </article>
    </div>
  );
}