"use client";
import { useState } from "react";
import {
  CalendarCheck2,
  Check,
  CheckCircle2,
  Clock3,
  Coffee,
  Scissors,
  TimerReset,
  UserRound,
} from "lucide-react";
import { DemoNotice } from "@/components/layout/app-shell";
import { useDemo } from "@/components/providers/demo-provider";
import { Modal } from "@/components/ui/modal";
import { StatCard } from "@/components/ui/stat-card";
import { Status } from "@/components/ui/status";
import type { Appointment } from "@/types";

export function EmployeeHome() {
  const { appointments, services, staff, profile } = useDemo();
  const staffMember = staff.find((item) => item.profileId === profile?.id);
  const todayDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Mexico_City",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const today = appointments.filter(
    (a) => a.staffId === staffMember?.id && a.date === todayDate,
  );
  const next = today[0];
  const service = (id: string) => services.find((s) => s.id === id)?.name;
  return (
    <div className="grid gap-6">
      <div>
        <p className="eyebrow mb-2">Agenda del día</p>
        <h1 className="page-title">
          Buen día, {profile?.fullName.split(" ")[0] ?? "Profesional"} ✂️
        </h1>
        <p className="mt-2 text-slate-400">
          Tu agenda está lista. Tienes {today.length} citas programadas hoy.
        </p>
      </div>
      <DemoNotice />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Citas de hoy"
          value={today.length}
          helper="Agenda sincronizada"
          icon={CalendarCheck2}
        />
        <StatCard
          label="Pendientes"
          value={today.filter((a) => a.status === "pendiente").length}
          helper="Requieren tu confirmación"
          icon={TimerReset}
          tone="amber"
        />
        <StatCard
          label="Completadas este mes"
          value={
            appointments.filter(
              (a) => a.staffId === staffMember?.id && a.status === "completada",
            ).length
          }
          helper="Historial disponible"
          icon={CheckCircle2}
          tone="green"
        />
      </div>
      {next && (
        <section className="glass glass-card">
          <p className="eyebrow mb-3">Tu siguiente cliente</p>
          <div className="flex flex-col gap-5 rounded-2xl border border-cyan-200/10 bg-gradient-to-r from-cyan-300/[.07] to-transparent p-5 md:flex-row md:items-center">
            <span className="avatar h-14 w-14">RC</span>
            <div className="flex-1">
              <h2 className="font-display text-xl font-bold">
                {next.clientName}
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                {service(next.serviceId)} · Folio {next.id}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Clock3 size={19} className="text-cyan-300" />
              <div>
                <p className="text-xs text-slate-500">Comienza</p>
                <p className="font-bold">{next.time}</p>
              </div>
            </div>
            <Status value={next.status} />
          </div>
        </section>
      )}
      <div className="grid gap-6 lg:grid-cols-[1.3fr_.7fr]">
        <section className="glass glass-card">
          <h2 className="font-display text-lg font-bold">Agenda de hoy</h2>
          <div className="mt-5 grid gap-3">
            {today.map((a, i) => (
              <div
                key={a.id}
                className="grid grid-cols-[auto_1fr_auto] items-center gap-4 rounded-2xl border border-white/[.07] bg-white/[.025] p-4"
              >
                <span
                  className={`font-display text-sm font-bold ${i === 0 ? "text-cyan-200" : "text-slate-400"}`}
                >
                  {a.time}
                </span>
                <div>
                  <p className="font-bold">{a.clientName}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {service(a.serviceId)}
                  </p>
                </div>
                <Status value={a.status} />
              </div>
            ))}
          </div>
        </section>
        <section className="glass glass-card">
          <h2 className="font-display text-lg font-bold">Resumen del día</h2>
          <div className="mt-6 grid gap-5">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-300/10 text-cyan-200">
                <Clock3 size={18} />
              </span>
              <div>
                <p className="text-xs text-slate-500">Horario</p>
                <p className="font-semibold">10:00 — 19:00</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-violet-300/10 text-violet-200">
                <Coffee size={18} />
              </span>
              <div>
                <p className="text-xs text-slate-500">Descanso</p>
                <p className="font-semibold">14:30 — 15:00</p>
              </div>
            </div>
            <div className="divider" />
            <p className="text-sm leading-6 text-slate-400">
              Tu ocupación estimada de hoy es de{" "}
              <strong className="text-white">64%</strong>.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

export function EmployeeAppointments() {
  const { appointments, services, staff, profile, updateAppointment } =
    useDemo();
  const [filter, setFilter] = useState("todas");
  const [detail, setDetail] = useState<Appointment | null>(null);
  const staffMember = staff.find((item) => item.profileId === profile?.id);
  const mine = appointments.filter((a) => a.staffId === staffMember?.id);
  const shown =
    filter === "todas" ? mine : mine.filter((a) => a.status === filter);
  const svc = (id: string) => services.find((s) => s.id === id)?.name;
  return (
    <div className="grid gap-6">
      <div>
        <p className="eyebrow mb-2">Agenda asignada</p>
        <h1 className="page-title">Mis citas</h1>
        <p className="mt-2 text-slate-400">
          Confirma y actualiza el progreso de cada servicio.
        </p>
      </div>
      <div className="flex gap-2 overflow-x-auto">
        {["todas", "pendiente", "confirmada", "completada"].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`btn whitespace-nowrap ${filter === f ? "btn-primary" : "btn-secondary"}`}
          >
            {f[0].toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>
      <div className="grid gap-3">
        {shown.map((a) => (
          <article
            key={a.id}
            className="glass glass-card grid gap-5 lg:grid-cols-[1.2fr_.8fr_auto] lg:items-center"
          >
            <div className="flex items-center gap-4">
              <span className="avatar">
                {a.clientName
                  .split(" ")
                  .map((n) => n[0])
                  .join("")
                  .slice(0, 2)}
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-3">
                  <h2 className="font-bold">{a.clientName}</h2>
                  <Status value={a.status} />
                </div>
                <p className="mt-1 text-sm text-slate-400">
                  {svc(a.serviceId)} · {a.id}
                </p>
              </div>
            </div>
            <div className="flex gap-8 text-sm">
              <div>
                <p className="text-xs text-slate-500">Fecha</p>
                <p className="mt-1 font-semibold">{a.date}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Hora</p>
                <p className="mt-1 font-semibold">{a.time}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                className="btn btn-secondary"
                onClick={() => setDetail(a)}
              >
                Detalles
              </button>
              {a.status === "pendiente" && (
                <button
                  className="btn btn-primary"
                  onClick={() => updateAppointment(a.id, "confirmada")}
                >
                  <Check size={16} />
                  Confirmar
                </button>
              )}
              {a.status === "confirmada" && (
                <button
                  className="btn btn-primary"
                  onClick={() => updateAppointment(a.id, "completada")}
                >
                  <CheckCircle2 size={16} />
                  Completar
                </button>
              )}
            </div>
          </article>
        ))}
      </div>
      <Modal
        open={!!detail}
        onClose={() => setDetail(null)}
        title={`Cita ${detail?.id ?? ""}`}
        footer={
          <button onClick={() => setDetail(null)} className="btn btn-secondary">
            Cerrar
          </button>
        }
      >
        {detail && (
          <div className="grid gap-4">
            <div className="flex items-center gap-3">
              <UserRound className="text-cyan-300" />
              <strong>{detail.clientName}</strong>
            </div>
            <div className="flex items-center gap-3">
              <Scissors className="text-violet-300" />
              <span>{svc(detail.serviceId)}</span>
            </div>
            <div className="flex items-center gap-3">
              <Clock3 className="text-amber-300" />
              <span>
                {detail.date} a las {detail.time}
              </span>
            </div>
            <div className="divider" />
            <p className="text-sm text-slate-400">
              Notas: {detail.notes ?? "Sin notas del cliente."}
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function EmployeeSchedule() {
  const days = [
    { d: "Lun", date: "23" },
    { d: "Mar", date: "24" },
    { d: "Mié", date: "25" },
    { d: "Jue", date: "26" },
    { d: "Vie", date: "27" },
    { d: "Sáb", date: "28" },
  ];
  const events = [
    { day: 3, start: 0, span: 2, name: "Renato", service: "Corte clásico" },
    { day: 3, start: 4, span: 2, name: "Iván", service: "Barba ritual" },
    { day: 4, start: 1, span: 3, name: "Daniel", service: "Corte junior" },
    { day: 5, start: 5, span: 3, name: "Santiago", service: "Corte + barba" },
  ];
  return (
    <div className="grid gap-6">
      <div>
        <p className="eyebrow mb-2">Semana del 23 al 28</p>
        <h1 className="page-title">Mi horario</h1>
        <p className="mt-2 text-slate-400">
          Vista semanal de jornada laboral y citas asignadas.
        </p>
      </div>
      <DemoNotice />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Jornada semanal"
          value="51 h"
          helper="Lun–Sáb"
          icon={Clock3}
        />
        <StatCard
          label="Citas asignadas"
          value="14"
          helper="4 en esta demostración"
          icon={CalendarCheck2}
          tone="violet"
        />
        <StatCard
          label="Ocupación"
          value="72%"
          helper="Estimación de la semana"
          icon={TimerReset}
          tone="green"
        />
      </div>
      <section className="glass glass-card overflow-hidden">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold">Calendario semanal</h2>
          <div className="flex gap-4 text-xs text-slate-400">
            <span className="flex items-center gap-2">
              <i className="h-2 w-2 rounded-full bg-cyan-300" />
              Cita
            </span>
            <span className="flex items-center gap-2">
              <i className="h-2 w-2 rounded-full bg-white/20" />
              Disponible
            </span>
          </div>
        </div>
        <div className="overflow-auto">
          <div className="min-w-[820px]">
            <div className="grid grid-cols-[70px_repeat(6,1fr)] border-b border-white/[.08]">
              <span />
              {days.map((x, i) => (
                <div
                  key={x.d}
                  className={`p-3 text-center ${i === 3 ? "bg-cyan-300/[.06]" : ""}`}
                >
                  <p className="text-xs text-slate-500">{x.d}</p>
                  <p
                    className={`mt-1 font-display text-lg font-bold ${i === 3 ? "text-cyan-200" : ""}`}
                  >
                    {x.date}
                  </p>
                </div>
              ))}
            </div>
            <div className="grid grid-cols-[70px_repeat(6,1fr)]">
              {[
                "09:00",
                "10:00",
                "11:00",
                "12:00",
                "13:00",
                "14:00",
                "15:00",
                "16:00",
                "17:00",
                "18:00",
              ].map((time, row) => (
                <div key={time} className="contents">
                  <div className="border-b border-white/[.05] py-4 pr-3 text-right text-xs text-slate-600">
                    {time}
                  </div>
                  {days.map((_, day) => {
                    const event = events.find(
                      (e) => e.day === day && e.start === row,
                    );
                    const covered = events.some(
                      (e) =>
                        e.day === day &&
                        row > e.start &&
                        row < e.start + e.span,
                    );
                    return (
                      <div
                        key={`${day}-${row}`}
                        className="relative min-h-[58px] border-b border-l border-white/[.05] p-1"
                      >
                        {event && (
                          <div
                            className="absolute inset-1 z-10 rounded-xl border border-cyan-300/20 bg-gradient-to-br from-cyan-300/20 to-indigo-400/15 p-2 text-xs"
                            style={{
                              height: `calc(${event.span * 100}% - 8px)`,
                            }}
                          >
                            <strong>{event.name}</strong>
                            <span className="mt-1 block text-[10px] text-slate-300">
                              {event.service}
                            </span>
                          </div>
                        )}
                        {!event && !covered && day < 6 && (
                          <span className="absolute inset-1 rounded-lg bg-white/[.012]" />
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      <section className="glass glass-card">
        <h2 className="font-display text-lg font-bold">
          Disponibilidad regular
        </h2>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {days.map((day, i) => (
            <div
              key={day.d}
              className="flex items-center justify-between rounded-2xl border border-white/[.08] bg-white/[.025] p-4"
            >
              <div>
                <p className="font-bold">{day.d}</p>
                <p className="mt-1 text-xs text-slate-400">
                  {i === 5 ? "09:00 — 16:00" : "10:00 — 19:00"}
                </p>
              </div>
              <Status value="activo" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
