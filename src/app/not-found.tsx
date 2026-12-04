import Link from "next/link";
import { CloudOff } from "lucide-react";
export default function NotFound(){return <main className="grid min-h-screen place-items-center p-5"><div className="glass glass-card max-w-lg text-center"><CloudOff size={42} className="mx-auto text-cyan-300"/><p className="eyebrow mt-5">Error 404</p><h1 className="page-title mt-3">Esta página se perdió entre las nubes</h1><p className="mt-4 text-slate-400">La ruta que buscas no existe en esta demostración.</p><Link href="/" className="btn btn-primary mt-7">Volver al inicio</Link></div></main>}
