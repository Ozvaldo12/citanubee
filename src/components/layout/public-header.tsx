"use client";
import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useState } from "react";
import { Logo } from "@/components/ui/logo";

export function PublicHeader() {
  const [open, setOpen] = useState(false);
  return <header className="fixed inset-x-0 top-4 z-50"><nav className="glass shell flex h-16 items-center justify-between rounded-[20px] px-4 sm:px-5" aria-label="Navegación principal"><Logo/><div className="hidden items-center gap-7 md:flex"><Link href="/#servicios" className="text-sm font-semibold text-slate-300 hover:text-white">Servicios</Link><Link href="/#como-funciona" className="text-sm font-semibold text-slate-300 hover:text-white">Cómo funciona</Link><Link href="/#beneficios" className="text-sm font-semibold text-slate-300 hover:text-white">Beneficios</Link></div><div className="hidden items-center gap-3 md:flex"><Link className="btn btn-secondary" href="/login">Ingresar</Link><Link className="btn btn-primary" href="/cliente/reservar">Reservar cita</Link></div><button className="icon-button md:hidden" aria-label={open ? "Cerrar menú" : "Abrir menú"} onClick={() => setOpen(!open)}>{open ? <X size={20}/> : <Menu size={20}/>}</button></nav>{open && <div className="glass shell mt-2 grid gap-2 rounded-[20px] p-3 md:hidden"><Link onClick={() => setOpen(false)} href="/#servicios" className="rounded-xl px-3 py-3 text-slate-200">Servicios</Link><Link onClick={() => setOpen(false)} href="/#como-funciona" className="rounded-xl px-3 py-3 text-slate-200">Cómo funciona</Link><Link onClick={() => setOpen(false)} href="/login" className="btn btn-secondary">Ingresar</Link><Link onClick={() => setOpen(false)} href="/cliente/reservar" className="btn btn-primary">Reservar cita</Link></div>}</header>;
}
