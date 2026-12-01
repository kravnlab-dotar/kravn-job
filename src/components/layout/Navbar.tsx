'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useJob } from '@/context/JobContext';
import { LogIn, LogOut, ShieldCheck, User, Wrench } from 'lucide-react';
import CompartirAppButton from '@/components/ui/CompartirAppButton';

export default function Navbar() {
  const pathname = usePathname();
  const {
    prestadores,
    solicitudes,
    estaLogueado,
    esAdmin,
    perfil,
    abrirModalAuth,
    cerrarSesion,
  } = useJob();

  const pendientesAdmin = prestadores.filter((p) => p.activo && p.estado === 'pendiente').length;
  const sinResenaCount = solicitudes.filter(
    (s) => s.estado === 'completada' && !s.tieneResena
  ).length;

  const links = [
    { href: '/', label: 'Directorio', badge: 0 },
    { href: '/pedido', label: 'Pedir Presupuesto', badge: 0 },
    { href: '/solicitudes', label: 'Mis Solicitudes', badge: sinResenaCount },
    { href: '/publicar', label: 'Ofrecer Servicios', badge: 0 },
    ...(esAdmin ? [{ href: '/panel', label: 'Admin', badge: pendientesAdmin }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2.5 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <Link href="/" className="flex items-center gap-2 text-lg font-extrabold text-slate-950">
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-950 text-orange-400">
              <Wrench className="h-4 w-4" />
            </span>
            <span>
              Kravn <span className="text-orange-500">Job</span>
            </span>
          </Link>

          <CompartirAppButton variante="navbar" />

          {estaLogueado ? (
            <div className="flex items-center gap-1">
              <Link
                href="/perfil"
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-bold transition ${
                  esAdmin
                    ? 'border-orange-300 bg-orange-50 text-orange-950 hover:bg-orange-100'
                    : 'border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100'
                }`}
              >
                {esAdmin ? (
                  <ShieldCheck className="h-3.5 w-3.5 text-orange-600" />
                ) : (
                  <User className="h-3.5 w-3.5 text-blue-900" />
                )}
                <span className="max-w-[90px] truncate">
                  {perfil?.nombre?.split(' ')[0] || 'Mi Perfil'}
                </span>
                {!esAdmin && perfil && (
                  <span className="rounded bg-blue-950 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                    {perfil.puntos_confianza} pts
                  </span>
                )}
              </Link>

              <button
                type="button"
                onClick={() => void cerrarSesion()}
                title="Cerrar sesión"
                aria-label="Cerrar sesión"
                className="rounded-lg border border-slate-200 p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => abrirModalAuth()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-orange-500 px-3 py-1.5 text-xs font-extrabold text-white shadow-xs transition hover:bg-orange-600"
            >
              <LogIn className="h-3.5 w-3.5" />
              Ingresar
            </button>
          )}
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