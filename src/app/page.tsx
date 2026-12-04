"use client";

import Link from "next/link";
import {
  CalendarCheck2,
  Check,
  Clock3,
  Cloud,
  Crown,
  Scissors,
  ShieldCheck,
  Sparkles,
  Star,
  UsersRound,
  Zap,
} from "lucide-react";
import { PublicHeader } from "@/components/layout/public-header";
import { useDemo } from "@/components/providers/demo-provider";
import { Logo } from "@/components/ui/logo";

const iconMap = { Scissors, Sparkles, Crown, Star };

export default function Home() {
  const { services, staff } = useDemo();
  return (
    <>
      <PublicHeader />
      <main className="overflow-hidden">
        <section className="shell relative flex min-h-[760px] items-center pb-20 pt-32 lg:min-h-[850px]">
          <div className="absolute left-[55%] top-28 h-80 w-80 rounded-full bg-cyan-400/10 blur-[100px]" />
          <div className="grid w-full items-center gap-16 lg:grid-cols-[1.08fr_.92fr]">
            <div className="relative z-10">
              <div className="eyebrow mb-6 flex items-center gap-2">
                <span className="h-px w-8 bg-cyan-300" />
                Tu tiempo, mejor cuidado
              </div>
              <h1 className="font-display max-w-3xl text-[clamp(3.1rem,7vw,6.6rem)] font-semibold leading-[.93] tracking-[-.075em]">
                Tu estilo,
                <br />
                <span className="text-gradient">en la nube.</span>
              </h1>
              <p className="mt-7 max-w-xl text-lg leading-8 text-slate-300">
                Reserva con tu barbero favorito en segundos. Sin llamadas, sin
                esperas, con cada detalle bajo control.
              </p>
              <div className="mt-9 flex flex-wrap gap-3">
                <Link className="btn btn-primary px-7" href="/cliente/reservar">
                  <CalendarCheck2 size={19} />
                  Reservar cita
                </Link>
                <Link className="btn btn-secondary px-7" href="/#servicios">
                  Explorar servicios
                </Link>
              </div>
              <div className="mt-10 flex flex-wrap gap-x-7 gap-y-3 text-sm text-slate-400">
                <span className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-300" />
                  Reserva en 2 minutos
                </span>
                <span className="flex items-center gap-2">
                  <Check size={16} className="text-emerald-300" />
                  Confirmación inmediata
                </span>
              </div>
            </div>
            <div className="relative mx-auto w-full max-w-[480px]">
              <div className="float absolute -right-12 -top-10 h-44 w-44 rounded-full bg-gradient-to-br from-violet-400/30 to-transparent blur-2xl" />
              <div className="glass relative rounded-[38px] p-5 shadow-[0_50px_100px_rgba(0,0,0,.45)]">
                <div className="rounded-[28px] border border-white/10 bg-[#071128]/85 p-5">
                  <div className="mb-6 flex items-center justify-between">
                    <div>
                      <p className="text-xs text-slate-500">Tu próxima cita</p>
                      <p className="mt-1 font-display text-xl font-bold">
                        Sábado, 28 nov.
                      </p>
                    </div>
                    <span className="grid h-11 w-11 place-items-center rounded-2xl bg-cyan-300/10 text-cyan-300">
                      <Scissors size={21} />
                    </span>
                  </div>
                  <div className="glass-subtle rounded-2xl p-4">
                    <div className="flex items-center gap-3">
                      <span className="avatar">DM</span>
                      <div>
                        <p className="font-bold">Corte + barba</p>
                        <p className="text-sm text-slate-400">
                          con Diego Morales
                        </p>
                      </div>
                      <span className="ml-auto status status-confirmada">
                        Confirmada
                      </span>
                    </div>
                    <div className="mt-4 flex gap-4 border-t border-white/10 pt-4 text-sm text-slate-300">
                      <span className="flex items-center gap-2">
                        <Clock3 size={16} className="text-cyan-300" />
                        11:30
                      </span>
                      <span>$440 MXN</span>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-3">
                    {["Servicio", "Barbero", "Horario"].map((item, i) => (
                      <div
                        key={item}
                        className="rounded-xl bg-white/[.04] p-3 text-center"
                      >
                        <span
                          className={`mx-auto mb-2 grid h-6 w-6 place-items-center rounded-full text-[11px] font-bold ${i === 2 ? "bg-white/10 text-slate-400" : "bg-cyan-300 text-slate-950"}`}
                        >
                          {i < 2 ? <Check size={13} /> : "3"}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {item}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="glass float absolute -bottom-9 -left-8 flex items-center gap-3 rounded-2xl p-3 [animation-delay:-2s]">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-300/10 text-emerald-300">
                  <Zap size={19} />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Disponibilidad</p>
                  <p className="text-sm font-bold">12 horarios hoy</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="servicios" className="shell scroll-mt-24 py-24">
          <div className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow mb-3">Servicios</p>
              <h2 className="section-title max-w-xl">
                El ritual que tu estilo merece
              </h2>
            </div>
            <p className="max-w-md text-slate-400">
              Técnica impecable, productos premium y la atención de quienes
              entienden tu estilo.
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {services
              .filter((s) => s.active)
              .slice(0, 4)
              .map((service) => {
                const Icon =
                  iconMap[service.icon as keyof typeof iconMap] ?? Scissors;
                return (
                  <article
                    key={service.id}
                    className="glass glass-card group transition hover:-translate-y-1 hover:border-cyan-200/25"
                  >
                    <div className="mb-8 grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-cyan-300/15 to-violet-400/15 text-cyan-200">
                      <Icon size={22} />
                    </div>
                    <h3 className="font-display text-lg font-bold">
                      {service.name}
                    </h3>
                    <p className="mt-3 min-h-[68px] text-sm leading-6 text-slate-400">
                      {service.description}
                    </p>
                    <div className="mt-6 flex items-end justify-between border-t border-white/10 pt-5">
                      <div>
                        <p className="text-xs text-slate-500">Desde</p>
                        <p className="font-display text-xl font-bold">
                          ${service.price}
                        </p>
                      </div>
                      <span className="flex items-center gap-2 text-sm text-slate-400">
                        <Clock3 size={15} />
                        {service.duration} min
                      </span>
                    </div>
                  </article>
                );
              })}
          </div>
        </section>

        <section id="como-funciona" className="relative scroll-mt-24 py-24">
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-500/[.055] to-transparent" />
          <div className="shell relative">
            <div className="text-center">
              <p className="eyebrow mb-3">Así de fácil</p>
              <h2 className="section-title">Tu cita en tres momentos</h2>
              <p className="mx-auto mt-4 max-w-lg text-slate-400">
                Una experiencia simple de principio a fin, pensada para que solo
                tengas que ocuparte de verte bien.
              </p>
            </div>
            <div className="mt-14 grid gap-4 md:grid-cols-3">
              {[
                {
                  icon: Scissors,
                  title: "Elige tu servicio",
                  text: "Explora tratamientos, duración y precio con total claridad.",
                },
                {
                  icon: UsersRound,
                  title: "Elige a tu barbero",
                  text: "Conoce especialidades y selecciona al profesional ideal.",
                },
                {
                  icon: CalendarCheck2,
                  title: "Confirma tu momento",
                  text: "Escoge un horario disponible y revisa todos los detalles.",
                },
              ].map(({ icon: Icon, title, text }, i) => (
                <article
                  key={title}
                  className="glass glass-card relative overflow-hidden"
                >
                  <span className="absolute right-4 top-1 font-display text-7xl font-black text-white/[.035]">
                    0{i + 1}
                  </span>
                  <span className="mb-7 grid h-12 w-12 place-items-center rounded-2xl bg-cyan-300/10 text-cyan-200">
                    <Icon size={22} />
                  </span>
                  <h3 className="font-display text-xl font-bold">{title}</h3>
                  <p className="mt-3 leading-7 text-slate-400">{text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="beneficios" className="shell scroll-mt-24 py-24">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div className="glass relative min-h-[440px] overflow-hidden rounded-[34px] p-7">
              <div className="absolute -right-20 -top-20 h-60 w-60 rounded-full bg-violet-400/20 blur-3xl" />
              <div className="relative">
                <p className="text-sm font-semibold text-cyan-200">
                  El equipo CitaNube
                </p>
                <div className="mt-7 grid gap-3">
                  {staff.slice(0, 3).map((person) => (
                    <div
                      key={person.id}
                      className="flex items-center gap-4 rounded-2xl border border-white/[.08] bg-white/[.045] p-4"
                    >
                      <span className="avatar">{person.avatar}</span>
                      <div>
                        <p className="font-bold">{person.name}</p>
                        <p className="text-sm text-slate-400">
                          {person.specialty}
                        </p>
                      </div>
                      <span className="ml-auto flex items-center gap-1 text-sm font-semibold text-amber-200">
                        <Star size={15} fill="currentColor" />
                        {person.rating}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-5 flex items-center justify-between rounded-2xl bg-gradient-to-r from-cyan-300/10 to-violet-300/10 p-4">
                  <span className="text-sm text-slate-300">
                    Clientes satisfechos este mes
                  </span>
                  <span className="font-display text-2xl font-bold">96%</span>
                </div>
              </div>
            </div>
            <div>
              <p className="eyebrow mb-3">Una mejor experiencia</p>
              <h2 className="section-title">
                Menos espera.
                <br />
                Más estilo.
              </h2>
              <p className="mt-5 max-w-lg leading-7 text-slate-400">
                CitaNube conecta cada parte de tu visita para darte una
                experiencia fluida, predecible y personal.
              </p>
              <div className="mt-8 grid gap-5 sm:grid-cols-2">
                {[
                  {
                    icon: Clock3,
                    title: "Tu tiempo primero",
                    text: "Disponibilidad clara, sin llamadas.",
                  },
                  {
                    icon: ShieldCheck,
                    title: "Todo bajo control",
                    text: "Detalles y cambios en un solo lugar.",
                  },
                  {
                    icon: Cloud,
                    title: "Siempre contigo",
                    text: "Consulta tus citas desde cualquier equipo.",
                  },
                  {
                    icon: Sparkles,
                    title: "Hecho para ti",
                    text: "Tu historial ayuda a cuidar tu estilo.",
                  },
                ].map(({ icon: Icon, title, text }) => (
                  <div key={title} className="flex gap-3">
                    <Icon size={20} className="mt-1 shrink-0 text-cyan-300" />
                    <div>
                      <h3 className="font-bold">{title}</h3>
                      <p className="mt-1 text-sm leading-6 text-slate-400">
                        {text}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="shell py-24">
          <div className="glass relative overflow-hidden rounded-[36px] px-6 py-16 text-center sm:px-12">
            <div className="absolute left-1/2 top-0 h-72 w-72 -translate-x-1/2 rounded-full bg-cyan-400/15 blur-[80px]" />
            <div className="relative">
              <p className="eyebrow mb-3">Tu próxima cita</p>
              <h2 className="section-title mx-auto max-w-2xl">
                Un gran estilo empieza con reservarte tiempo.
              </h2>
              <p className="mx-auto mt-5 max-w-lg text-slate-400">
                Descubre una forma más simple de cuidar tu imagen.
              </p>
              <Link
                href="/cliente/reservar"
                className="btn btn-primary mt-8 px-8"
              >
                <CalendarCheck2 size={19} />
                Reservar ahora
              </Link>
            </div>
          </div>
        </section>
      </main>
      <footer className="border-t border-white/[.07] py-10">
        <div className="shell flex flex-col items-center justify-between gap-6 sm:flex-row">
          <Logo />
          <p className="text-center text-sm text-slate-500">
            © 2026 CitaNube · Servicios conectados con Supabase
          </p>
          <div className="flex gap-5 text-sm text-slate-400">
            <Link href="/login">Ingresar</Link>
            <Link href="/registro">Crear cuenta</Link>
          </div>
        </div>
      </footer>
    </>
  );
}
