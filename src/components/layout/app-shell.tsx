"use client";
import { usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Bell,
  CalendarDays,
  ChevronDown,
  Clock3,
  LayoutDashboard,
  LogOut,
  Menu,
  Scissors,
  Settings2,
  UserRound,
  UsersRound,
  X,
  Activity,
  BriefcaseBusiness,
  CalendarCheck2,
} from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/ui/logo";
import { createClient } from "@/lib/supabase/client";

type Role = "cliente" | "empleado" | "admin";
const configs = {
  cliente: {
    name: "Santiago Rivera",
    label: "Cliente",
    avatar: "SR",
    nav: [
      { href: "/cliente", label: "Inicio", icon: LayoutDashboard },
      {
        href: "/cliente/reservar",
        label: "Reservar cita",
        icon: CalendarCheck2,
      },
      { href: "/cliente/citas", label: "Mis citas", icon: CalendarDays },
      { href: "/cliente/notificaciones", label: "Notificaciones", icon: Bell },
      { href: "/cliente/perfil", label: "Mi perfil", icon: UserRound },
    ],
  },
  empleado: {
    name: "Diego Morales",
    label: "Barbero",
    avatar: "DM",
    nav: [
      { href: "/empleado", label: "Inicio", icon: LayoutDashboard },
      { href: "/empleado/citas", label: "Mis citas", icon: CalendarDays },
      {
        href: "/empleado/notificaciones",
        label: "Notificaciones",
        icon: Bell,
      },
      { href: "/empleado/horario", label: "Mi horario", icon: Clock3 },
    ],
  },
  admin: {
    name: "Valeria Cruz",
    label: "Administradora",
    avatar: "VC",
    nav: [
      { href: "/admin", label: "Resumen", icon: LayoutDashboard },
      { href: "/admin/citas", label: "Citas", icon: CalendarDays },
      { href: "/admin/servicios", label: "Servicios", icon: Scissors },
      { href: "/admin/empleados", label: "Empleados", icon: UsersRound },
      { href: "/admin/horarios", label: "Horarios", icon: BriefcaseBusiness },
      { href: "/admin/actividad", label: "Actividad", icon: Activity },
    ],
  },
};

export function AppShell({
  role,
  user,
  children,
}: {
  role: Role;
  user: { name: string; email: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobile, setMobile] = useState(false);
  const base = configs[role];
  const cfg = {
    ...base,
    name: user.name,
    avatar: user.name
      .split(/\s+/)
      .map((x) => x[0])
      .join("")
      .slice(0, 2)
      .toUpperCase(),
  };
  const signOut = async () => {
    await createClient().auth.signOut();
    router.replace("/login");
    router.refresh();
  };
  const isActive = (href: string) =>
    href === `/${role}` ? pathname === href : pathname.startsWith(href);
  const sidebar = (
    <>
      <div className="flex h-[78px] items-center px-5">
        <Logo />
      </div>
      <div className="mx-4 rounded-2xl border border-emerald-200/10 bg-emerald-300/5 p-3">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[.15em] text-emerald-300">
          <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_10px_#6ee7b7]" />
          Supabase conectado
        </div>
        <p className="mt-2 truncate text-xs text-slate-400">{user.email}</p>
      </div>
      <nav
        className="mt-4 grid gap-1 px-3"
        aria-label={`Navegación de ${cfg.label}`}
      >
        {cfg.nav.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            onClick={() => setMobile(false)}
            href={href}
            className={`flex items-center gap-3 rounded-[13px] px-3 py-3 text-sm font-semibold transition ${isActive(href) ? "bg-gradient-to-r from-cyan-300/15 to-indigo-400/10 text-cyan-100 shadow-[inset_3px_0_0_#7adfff]" : "text-slate-400 hover:bg-white/5 hover:text-white"}`}
          >
            <Icon size={18} />
            {label}
            {label === "Notificaciones" && (
              <span className="ml-auto rounded-full bg-slate-700 px-2 py-0.5 text-[10px] font-extrabold text-slate-200">
                0
              </span>
            )}
          </Link>
        ))}
      </nav>
      <div className="mt-auto p-3">
        <button
          onClick={signOut}
          className="flex w-full items-center gap-3 rounded-[13px] px-3 py-3 text-sm font-semibold text-slate-400 hover:bg-white/5 hover:text-white"
        >
          <LogOut size={18} />
          Cerrar sesión
        </button>
      </div>
    </>
  );
  return (
    <div className="min-h-screen">
      <aside className="glass fixed inset-y-0 left-0 z-40 hidden w-[252px] flex-col border-y-0 border-l-0 md:flex">
        {sidebar}
      </aside>
      {mobile && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm md:hidden"
          onMouseDown={(e) => e.target === e.currentTarget && setMobile(false)}
        >
          <aside className="glass flex h-full w-[282px] flex-col rounded-r-3xl">
            <button
              className="icon-button absolute left-[292px] top-4"
              onClick={() => setMobile(false)}
              aria-label="Cerrar navegación"
            >
              <X size={20} />
            </button>
            {sidebar}
          </aside>
        </div>
      )}
      <main className="md:pl-[252px]">
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-white/[.07] bg-[#071025]/70 px-4 backdrop-blur-xl sm:px-7">
          <button
            className="icon-button md:hidden"
            onClick={() => setMobile(true)}
            aria-label="Abrir navegación"
          >
            <Menu size={20} />
          </button>
          <div className="hidden md:block">
            <p className="text-xs text-slate-500">
              Panel de {cfg.label.toLowerCase()}
            </p>
            <p className="font-display text-sm font-semibold">
              CitaNube Studio
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              className="icon-button relative"
              aria-label="Notificaciones"
            >
              <Bell size={18} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-cyan-300 ring-2 ring-[#0a1530]" />
            </button>
            <div className="ml-1 flex items-center gap-3 rounded-2xl border border-white/[.07] bg-white/[.035] py-1.5 pl-1.5 pr-3">
              <span className="avatar h-9 w-9 rounded-xl text-xs">
                {cfg.avatar}
              </span>
              <span className="hidden text-left sm:block">
                <span className="block text-xs font-bold">{cfg.name}</span>
                <span className="block text-[11px] text-slate-500">
                  {cfg.label}
                </span>
              </span>
              <ChevronDown size={15} className="text-slate-500" />
            </div>
          </div>
        </header>
        <div className="mx-auto max-w-[1500px] p-4 sm:p-7">{children}</div>
      </main>
    </div>
  );
}

export function DemoNotice() {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-cyan-200/15 bg-cyan-300/[.06] px-4 py-3 text-sm text-cyan-100">
      <Settings2 size={18} className="mt-0.5 shrink-0 text-cyan-300" />
      <p>
        <strong>Datos en vivo.</strong> Supabase gestiona las citas y Firebase
        entrega las notificaciones y el historial de actividad.
      </p>
    </div>
  );
}
