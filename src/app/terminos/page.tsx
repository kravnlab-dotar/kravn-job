import Link from 'next/link';
import { ArrowLeft, FileText, ShieldAlert } from 'lucide-react';

export default function TerminosCondicionesPage() {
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
        <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-extrabold text-blue-950">
          <FileText className="h-3.5 w-3.5 text-orange-500" />
          Marco Legal · Kravn Job
        </div>
        <h1 className="mt-2 text-2xl font-extrabold text-slate-950">
          Términos y Condiciones de Uso
        </h1>
        <p className="mt-1 text-xs text-slate-500">
          Última actualización: Diciembre de 2026 · Titular: Cristian Ariel Krawczyk (Kravn), Oberá, Misiones, República Argentina.
        </p>

        {/* Resumen claro estilo Mercado Libre */}
        <div className="mt-4 rounded-xl border border-orange-200 bg-orange-50/70 p-4 text-xs leading-relaxed text-slate-800">
          <p className="flex items-center gap-1.5 font-extrabold text-orange-950">
            <ShieldAlert className="h-4 w-4 text-orange-600" />
            Resumen en lenguaje claro
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-slate-700">
            <li>
              <strong>Somos un punto de encuentro verificado:</strong> Kravn Job conecta vecinos con
              trabajadores independientes de oficios. No somos una empresa constructora ni
              empleadora.
            </li>
            <li>
              <strong>El acuerdo es directo entre las partes:</strong> El presupuesto final, los
              materiales, los plazos y el pago se acuerdan directamente entre el cliente y el
              prestador.
            </li>
            <li>
              <strong>Identidad real y responsabilidad:</strong> Pedimos DNI, domicilio y teléfono
              real para cuidar la seguridad de la comunidad. Las cuentas falsas o los
              incumplimientos reiterados se suspenden.
            </li>
          </ul>
        </div>
      </header>

      <article className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 text-xs leading-relaxed text-slate-700 sm:text-sm">
        <section className="space-y-1.5">
          <h2 className="text-base font-extrabold text-slate-950">
            1. Naturaleza del Servicio y Rol de Intermediario
          </h2>
          <p>
            <strong>Kravn Job</strong> (operado en <code>job.kravn.ar</code> por{' '}
            <strong>Cristian Ariel Krawczyk</strong>, titular de la marca registrada{' '}
            <strong>Kravn</strong>, con domicilio en Oberá, Provincia de Misiones, Argentina) es una
            plataforma tecnológica de directorio, publicación de pedidos y vinculación entre
            personas que requieren servicios presenciales (&ldquo;Vecinos&rdquo; o &ldquo;Clientes&rdquo;) y
            trabajadores independientes que ofrecen sus oficios (&ldquo;Prestadores&rdquo;).
          </p>
          <p>
            Kravn Job actúa exclusivamente como espacio digital de contacto y reputación.{' '}
            <strong>
              No existe relación laboral, societaria, de dependencia, agencia ni mandato entre Kravn
              Job y los Prestadores
            </strong>{' '}
            en los términos de la Ley de Contrato de Trabajo N° 20.744, ni Kravn Job es parte en los
            contratos de locación de obra o servicios que las partes celebren entre sí.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-base font-extrabold text-slate-950">
            2. Capacidad Legal, Registro e Identidad Inmutable
          </h2>
          <p>
            Solo podrán registrarse personas humanas mayores de 18 años con capacidad legal para
            contratar. Al crear una cuenta, el usuario garantiza que su nombre completo, Documento
            Nacional de Identidad (DNI), domicilio y número de teléfono móvil son auténticos y le
            pertenecen.
          </p>
          <p>
            Para resguardar la trazabilidad y prevenir perfiles descartables, los datos civiles
            básicos quedan bloqueados tras el alta. Toda rectificación por error material o cambio
            de línea telefónica deberá solicitarse a <strong>soporte@kravn.ar</strong>.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-base font-extrabold text-slate-950">
            3. Verificación de Identidad y Puntaje de Confianza
          </h2>
          <p>
            La insignia &ldquo;Identidad Verificada&rdquo; y el Puntaje de Confianza (0 a 100 puntos)
            indican que el usuario ha aportado documentación coincidente con su perfil declarado.
            Dicha verificación constituye un control formal de identidad y{' '}
            <strong>
              no implica garantía técnica, económica ni seguro de caución sobre la ejecución de los
              trabajos
            </strong>
            . Cada Cliente es responsable de evaluar al Prestador y verificar matrículas habilitantes
            cuando la actividad lo exija (por ejemplo, instalaciones eléctricas o de gas).
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-base font-extrabold text-slate-950">
            4. Tarifas de Referencia, Presupuestos y Pagos
          </h2>
          <p>
            Los valores publicados en el directorio son orientativos y funcionan como referencia
            mínima. El precio definitivo, la forma de pago, los adelantos por materiales y las
            garantías del trabajo se pactan libremente entre Cliente y Prestador. Kravn Job no
            percibe comisiones por transacción ni actúa como entidad recaudadora de los honorarios
            del oficio.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-base font-extrabold text-slate-950">
            5. Ética de Trabajo, Reseñas y Sanciones
          </h2>
          <p>
            Los usuarios se comprometen a obrar con buena fe, puntualidad y respeto por los
            presupuestos acordados. Las reseñas publicadas deben reflejar experiencias reales. Kravn
            Job se reserva la facultad de pausar, suspender o dar de baja definitivamente cualquier
            cuenta ante falsedad de datos, maltrato, incumplimientos graves o uso indebido de la
            plataforma.
          </p>
        </section>

        <section className="space-y-1.5">
          <h2 className="text-base font-extrabold text-slate-950">
            6. Propiedad Intelectual y Jurisdicción
          </h2>
          <p>
            El diseño, código, marca Kravn Job y estructura de base de datos son propiedad de su
            titular. Estos Términos se rigen por las leyes de la República Argentina. Ante cualquier
            controversia derivada de la interpretación o aplicación del presente acuerdo, las partes
            se someten a la jurisdicción de los Tribunales Ordinarios de la ciudad de Oberá,
            Provincia de Misiones.
          </p>
        </section>
      </article>
    </div>
  );
}