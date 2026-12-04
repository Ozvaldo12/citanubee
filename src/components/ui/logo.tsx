import { Cloud } from "lucide-react";
import Link from "next/link";

export function Logo({ compact = false }: { compact?: boolean }) {
  return <Link href="/" className="flex items-center gap-3 font-extrabold tracking-[-.03em]" aria-label="CitaNube, inicio"><span className="grid h-10 w-10 place-items-center rounded-[14px] bg-gradient-to-br from-cyan-200 to-indigo-400 text-slate-950 shadow-[0_8px_24px_rgba(101,170,255,.35)]"><Cloud size={21} strokeWidth={2.6}/></span>{!compact && <span className="font-display text-lg">Cita<span className="text-cyan-300">Nube</span></span>}</Link>;
}
