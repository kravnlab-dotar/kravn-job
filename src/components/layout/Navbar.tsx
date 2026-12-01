'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useJob } from '@/context/JobContext';
import { Wrench } from 'lucide-react';
import CompartirAppButton from '@/components/ui/CompartirAppButton';

export default function Navbar() {
  const pathname = usePathname();
  const { prestadores, solicitudes } = useJob();

  const pendientesAdmin = prestadores.filter((p) => p.activo && p.estado === 'pendiente').length;
  const sinResenaCount = solicitudes.filter(
    (s) => s.estado === 'completada' && !s.tieneResena
  ).length;

  const links = [
    { href: '/', label: 'Directorio', badge: 0 },
    { href: '/pedido', label: 'Pedir Presupuesto', badge: 0 },
    { href: '/solicitudes', label: 'Mis Solicitudes', badge: sinResenaCount },
    { href: '/publicar', label: 'Ofrecer Servicios', badge: 0 },
    { href: '/panel', label: 'Admin', badge: pendientesAdmin },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2.5 px-4 py-3">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2 text-lg font-extrabold text-slate-950">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-950 text-orange-400">
              <Wrench className="h-4 w-4" />
            </span>
            <span>
              Kravn <span className="text-orange-500">Job</span>
            </span>
          </Link>

          <CompartirAppButton variante="navbar" />
        </div>

        <nav className="flex items-center gap-1 overflow-x-auto pb-0.5 sm:gap-1.5 sm:pb-0">
          {links.map((link) => {
            const activo = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition sm:text-sm ${
                  activo
                    ? 'bg-blue-950 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
                }`}
              >
                {link.label}
                {link.badge > 0 && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                      activo ? 'bg-orange-500 text-white' : 'bg-orange-100 text-orange-900'
                    }`}
                  >
                    {link.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </header>
  );
}