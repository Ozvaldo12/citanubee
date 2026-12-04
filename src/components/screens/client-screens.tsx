"use client";
import Link from "next/link";
import { useState } from "react";
import {
  Bell,
  CalendarCheck2,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock3,
  Edit3,
  LockKeyhole,
  MapPin,
  Scissors,
  Sparkles,
  Star,
  UserRound,
} from "lucide-react";
import { useDemo } from "@/components/providers/demo-provider";
import { DemoNotice } from "@/components/layout/app-shell";
import { Modal } from "@/components/ui/modal";
import { Status } from "@/components/ui/status";
import { StatCard } from "@/components/ui/stat-card";
import { timeSlots } from "@/lib/mock-data";
import type {
  Appointment,
  AppointmentIntegrationDetail,
  AppointmentStatus,
} from "@/types";

const serviceName = (
  id: string,
  list: ReturnType<typeof useDemo>["services"],
) => list.find((s) => s.id === id)?.name ?? "Servicio";
const staffName = (id: string, list: ReturnType<typeof useDemo>["staff"]) =>
  list.find((s) => s.id === id)?.name ?? "Barbero";

export function ClientHome() {
  const { appointments, services, staff, notifications, profile } = useDemo();
  const mine = appointments.filter((a) => a.clientId === profile?.id);
  const next = mine.find(
    (a) => a.status === "confirmada" || a.status === "pendiente",
  );
  return (
    <div className="grid gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow mb-2">Agenda personal</p>
          <h1 className="page-title">
            Hola, {profile?.fullName.split(" ")[0] ?? "Cliente"} 👋
          </h1>
          <p className="mt-2 text-slate-400">
            Todo listo para tu próximo gran corte.
          </p>
        </div>
        <Link href="/cliente/reservar" className="btn btn-primary">
          <CalendarCheck2 size={18} />
          Nueva reserva
        </Link>
      </div>
      <DemoNotice />
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Próximas citas"
          value={
            mine.filter(
              (a) => a.status === "confirmada" || a.status === "pendiente",
            ).length
          }
          helper="Reservas activas"
          icon={CalendarDays}
        />
        <StatCard
          label="Visitas completadas"
          value={mine.filter((a) => a.status === "completada").length}
          helper="Historial real"
          icon={Scissors}
          tone="violet"
        />
        <StatCard
          label="Servicios disponibles"
          value={services.filter((s) => s.active).length}
          helper="Catálogo actualizado"
          icon={Clock3}
          tone="green"
        />
      </div>
      {next && (
        <section className="glass glass-card overflow-hidden">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="eyebrow mb-2">Próxima cita</p>
              <h2 className="font-display text-xl font-bold">
                Tu momento está reservado
              </h2>
            </div>
            <Status value={next.status} />
          </div>
          <div className="grid gap-4 rounded-2xl border border-white/[.08] bg-white/[.035] p-4 md:grid-cols-[1.25fr_1fr_1fr_auto] md:items-center">
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-cyan-300/10 text-cyan-200">
                <Scissors size={21} />
              </span>
              <div>
                <p className="font-bold">
                  {serviceName(next.serviceId, services)}
                </p>
                <p className="text-sm text-slate-400">
                  con {staffName(next.staffId, staff)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <CalendarDays size={18} className="text-cyan-300" />
              <div>
                <p className="text-slate-500">Fecha</p>
                <p className="font-semibold">{next.date}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <Clock3 size={18} className="text-violet-300" />
              <div>
                <p className="text-slate-500">Horario</p>
                <p className="font-semibold">{next.time}</p>
              </div>
            </div>
            <Link href="/cliente/citas" className="btn btn-secondary">
              Ver detalles
            </Link>
          </div>
        </section>
      )}
      <div className="grid gap-6 lg:grid-cols-[1.25fr_.75fr]">
        <section className="glass glass-card">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">
              Servicios para ti
            </h2>
            <Link
              href="/cliente/reservar"
              className="text-sm font-bold text-cyan-300"
            >
              Ver todos
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {services
              .filter((s) => s.active)
              .slice(0, 4)
              .map((s) => (
                <div key={s.id} className="glass-subtle rounded-2xl p-4">
                  <div className="flex items-start justify-between">
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-300/10 text-cyan-200">
                      <Sparkles size={18} />
                    </span>
                    <span className="font-display font-bold">${s.price}</span>
                  </div>
                  <h3 className="mt-4 font-bold">{s.name}</h3>
                  <p className="mt-1 text-xs text-slate-400">
                    {s.duration} minutos
                  </p>
                </div>
              ))}
          </div>
        </section>
        <section className="glass glass-card">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Novedades</h2>
            <Link
              href="/cliente/notificaciones"
              className="text-sm font-bold text-cyan-300"
            >
              Ver todas
            </Link>
          </div>
          <div className="grid gap-4">
            {notifications.length === 0 && (
              <p className="text-sm text-slate-400">
                Todavía no tienes notificaciones.
              </p>
            )}
            {notifications.slice(0, 3).map((n) => (
              <div key={n.id} className="flex gap-3">
                <span
                  className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${n.read ? "bg-slate-600" : "bg-cyan-300 shadow-[0_0_12px_#67dfff]"}`}
                />
                <div>
                  <p className="text-sm font-bold">{n.title}</p>
                  <p className="mt-1 text-xs leading-5 text-slate-400">
                    {n.message}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}

export function BookingScreen() {
  const { services, staff, createAppointment } = useDemo();
  const [step, setStep] = useState(1);
  const [service, setService] = useState("");
  const [barber, setBarber] = useState("");
  const [date, setDate] = useState(28);
  const [time, setTime] = useState("");
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const selectedService = services.find((s) => s.id === service);
  const selectedStaff = staff.find((s) => s.id === barber);
  const canNext =
    step === 1
      ? !!service
      : step === 2
        ? !!barber
        : step === 3
          ? !!date
          : step === 4
            ? !!time
            : true;
  const next = () => step < 5 && setStep(step + 1);
  const confirm = async () => {
    if (!selectedService) return;
    setSaving(true);
    const ok = await createAppointment({
      serviceId: service,
      staffId: barber,
      date: `2026-11-${String(date).padStart(2, "0")}`,
      time,
      duration: selectedService.duration,
    });
    setSaving(false);
    if (ok) {
      setOpen(false);
      setStep(1);
      setService("");
      setBarber("");
      setTime("");
    }
  };
  const calendarDays = [...Array(30)].map((_, i) => i + 1);
  const offset = 6;
  const reviewRows = [
    { Icon: Scissors, label: "Servicio", value: selectedService?.name },
    { Icon: UserRound, label: "Profesional", value: selectedStaff?.name },
    {
      Icon: CalendarDays,
      label: "Fecha",
      value: `${date} de noviembre de 2026`,
    },
    {
      Icon: Clock3,
      label: "Horario",
      value: `${time} · ${selectedService?.duration} minutos`,
    },
    { Icon: MapPin, label: "Sucursal", value: "CitaNube Studio · Roma Norte" },
  ];
  return (
    <div className="grid gap-6">
      <div>
        <p className="eyebrow mb-2">Nueva reserva</p>
        <h1 className="page-title">Reserva tu próxima cita</h1>
        <p className="mt-2 text-slate-400">
          Cinco pasos simples. Puedes volver y ajustar cualquier detalle.
        </p>
      </div>
      <DemoNotice />
      <div className="glass rounded-3xl p-4">
        <div className="grid grid-cols-5 gap-2">
          {["Servicio", "Barbero", "Fecha", "Horario", "Confirmar"].map(
            (label, i) => (
              <button
                key={label}
                onClick={() => i + 1 < step && setStep(i + 1)}
                className="group text-center"
                disabled={i + 1 > step}
              >
                <span
                  className={`mx-auto grid h-9 w-9 place-items-center rounded-full border text-sm font-bold transition ${i + 1 < step ? "border-cyan-300 bg-cyan-300 text-slate-950" : i + 1 === step ? "border-cyan-300 bg-cyan-300/10 text-cyan-200 shadow-[0_0_24px_rgba(103,220,255,.2)]" : "border-white/10 text-slate-600"}`}
                >
                  {i + 1 < step ? <Check size={16} /> : i + 1}
                </span>
                <span
                  className={`mt-2 hidden text-xs font-semibold sm:block ${i + 1 === step ? "text-white" : "text-slate-500"}`}
                >
                  {label}
                </span>
              </button>
            ),
          )}
        </div>
        <div className="mt-4 h-1 overflow-hidden rounded-full bg-white/[.05]">
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-300 to-violet-400 transition-all"
            style={{ width: `${step * 20}%` }}
          />
        </div>
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_310px]">
        <section className="glass glass-card min-h-[460px]">
          {step === 1 && (
            <>
              <h2 className="font-display text-xl font-bold">
                Elige un servicio
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Selecciona la experiencia que deseas reservar.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {services
                  .filter((s) => s.active)
                  .map((s) => (
                    <button
                      key={s.id}
                      onClick={() => setService(s.id)}
                      className={`rounded-2xl border p-4 text-left transition ${service === s.id ? "border-cyan-300/60 bg-cyan-300/[.08] shadow-[inset_0_0_30px_rgba(103,220,255,.04)]" : "border-white/[.09] bg-white/[.025] hover:border-white/20"}`}
                    >
                      <div className="flex justify-between gap-3">
                        <span className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-300/10 text-cyan-200">
                          <Scissors size={18} />
                        </span>
                        {service === s.id && (
                          <span className="grid h-6 w-6 place-items-center rounded-full bg-cyan-300 text-slate-950">
                            <Check size={14} />
                          </span>
                        )}
                      </div>
                      <h3 className="mt-4 font-bold">{s.name}</h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-5 text-slate-400">
                        {s.description}
                      </p>
                      <div className="mt-4 flex justify-between text-sm">
                        <span className="text-slate-400">{s.duration} min</span>
                        <strong>${s.price} MXN</strong>
                      </div>
                    </button>
                  ))}
              </div>
            </>
          )}
          {step === 2 && (
            <>
              <h2 className="font-display text-xl font-bold">
                Elige a tu barbero
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Solo mostramos profesionales disponibles para este servicio.
              </p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {staff
                  .filter((p) => p.active && p.serviceIds.includes(service))
                  .map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setBarber(p.id)}
                      className={`flex items-center gap-4 rounded-2xl border p-4 text-left transition ${barber === p.id ? "border-cyan-300/60 bg-cyan-300/[.08]" : "border-white/[.09] bg-white/[.025] hover:border-white/20"}`}
                    >
                      <span className="avatar h-14 w-14">{p.avatar}</span>
                      <span className="min-w-0 flex-1">
                        <strong className="block">{p.name}</strong>
                        <span className="mt-1 block text-xs text-slate-400">
                          {p.specialty}
                        </span>
                        <span className="mt-2 flex items-center gap-1 text-xs font-semibold text-amber-200">
                          <Star size={13} fill="currentColor" />
                          {p.rating}
                        </span>
                      </span>
                      {barber === p.id && (
                        <Check size={18} className="text-cyan-300" />
                      )}
                    </button>
                  ))}
              </div>
            </>
          )}
          {step === 3 && (
            <>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display text-xl font-bold">
                    Elige una fecha
                  </h2>
                  <p className="mt-2 text-sm text-slate-400">
                    Los días disponibles están resaltados.
                  </p>
                </div>
                <div className="flex gap-2">
                  <button className="icon-button" aria-label="Mes anterior">
                    <ChevronLeft size={18} />
                  </button>
                  <button className="icon-button" aria-label="Mes siguiente">
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
              <div className="mx-auto mt-6 max-w-[560px] rounded-2xl border border-white/[.08] bg-white/[.025] p-4">
                <h3 className="mb-5 text-center font-display font-bold">
                  Noviembre 2026
                </h3>
                <div className="grid grid-cols-7 text-center text-xs font-bold uppercase text-slate-500">
                  {["D", "L", "M", "M", "J", "V", "S"].map((d, i) => (
                    <span key={i}>{d}</span>
                  ))}
                </div>
                <div className="mt-2 grid grid-cols-7 gap-1">
                  {[...Array(offset)].map((_, i) => (
                    <span key={`e${i}`} />
                  ))}
                  {calendarDays.map((d) => (
                    <button
                      key={d}
                      disabled={d < 26}
                      onClick={() => setDate(d)}
                      className={`aspect-square rounded-xl text-sm font-semibold transition ${date === d ? "bg-cyan-300 text-slate-950 shadow-lg shadow-cyan-300/20" : d >= 26 ? "hover:bg-white/10" : "text-slate-700"}`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
          {step === 4 && (
            <>
              <h2 className="font-display text-xl font-bold">
                Elige un horario
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Horarios disponibles para el {date} de noviembre con{" "}
                {selectedStaff?.name}.
              </p>
              <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-4">
                {timeSlots.map((slot, i) => (
                  <button
                    key={slot}
                    disabled={[2, 7, 10].includes(i)}
                    onClick={() => setTime(slot)}
                    className={`rounded-xl border py-3 text-sm font-bold transition ${time === slot ? "border-cyan-300 bg-cyan-300 text-slate-950" : "border-white/10 bg-white/[.03] hover:border-cyan-300/30 disabled:line-through"}`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
              <p className="mt-5 text-xs text-slate-500">
                Los horarios tachados representan espacios ocupados.
              </p>
            </>
          )}
          {step === 5 && (
            <>
              <h2 className="font-display text-xl font-bold">
                Revisa tu reserva
              </h2>
              <p className="mt-2 text-sm text-slate-400">
                Confirma que todos los detalles sean correctos.
              </p>
              <div className="mt-6 grid gap-3">
                {reviewRows.map(({ Icon, label, value }) => (
                  <div
                    key={label}
                    className="flex items-center gap-4 rounded-2xl border border-white/[.08] bg-white/[.025] p-4"
                  >
                    <span className="grid h-10 w-10 place-items-center rounded-xl bg-cyan-300/10 text-cyan-200">
                      <Icon size={18} />
                    </span>
                    <div>
                      <p className="text-xs text-slate-500">{label}</p>
                      <p className="mt-1 font-semibold">{value}</p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between rounded-2xl bg-gradient-to-r from-cyan-300/10 to-violet-300/10 p-4">
                <span className="text-sm text-slate-300">Total estimado</span>
                <strong className="font-display text-xl">
                  ${selectedService?.price} MXN
                </strong>
              </div>
            </>
          )}
        </section>
        <aside className="glass glass-card h-fit xl:sticky xl:top-24">
          <h3 className="font-display font-bold">Resumen</h3>
          <div className="mt-5 grid gap-4 text-sm">
            <SummaryRow
              label="Servicio"
              value={selectedService?.name || "Sin elegir"}
            />
            <SummaryRow
              label="Barbero"
              value={selectedStaff?.name || "Sin elegir"}
            />
            <SummaryRow
              label="Fecha"
              value={date ? `${date} nov. 2026` : "Sin elegir"}
            />
            <SummaryRow label="Horario" value={time || "Sin elegir"} />
          </div>
          <div className="divider my-5" />
          <div className="flex justify-between">
            <span className="text-slate-400">Total</span>
            <strong>${selectedService?.price ?? 0} MXN</strong>
          </div>
        </aside>
      </div>
      <div className="flex justify-between gap-3">
        <button
          className="btn btn-secondary"
          disabled={step === 1}
          onClick={() => setStep(step - 1)}
        >
          <ChevronLeft size={18} />
          Regresar
        </button>
        {step < 5 ? (
          <button
            className="btn btn-primary"
            onClick={next}
            disabled={!canNext}
          >
            Continuar
          </button>
        ) : (
          <button className="btn btn-primary" onClick={() => setOpen(true)}>
            <Check size={18} />
            Confirmar reserva
          </button>
        )}
      </div>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="¿Confirmar esta reserva?"
        footer={
          <>
            <button
              className="btn btn-secondary"
              onClick={() => setOpen(false)}
            >
              Revisar
            </button>
            <button
              className="btn btn-primary"
              onClick={confirm}
              disabled={saving}
            >
              {saving ? "Guardando…" : "Confirmar reserva"}
            </button>
          </>
        }
      >
        <div className="rounded-2xl border border-cyan-200/10 bg-cyan-300/[.05] p-4 text-sm leading-6 text-slate-300">
          La cita se guardará en Supabase y quedará pendiente de confirmación
          por parte del profesional.
        </div>
      </Modal>
    </div>
  );
}
function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-slate-500">{label}</span>
      <span className="text-right font-semibold">{value}</span>
    </div>
  );
}

export function ClientAppointments() {
  const { appointments, services, staff, updateAppointment, profile } =
    useDemo();
  const [tab, setTab] = useState<"todas" | AppointmentStatus>("todas");
  const [detail, setDetail] = useState<Appointment | null>(null);
  const [integration, setIntegration] =
    useState<AppointmentIntegrationDetail | null>(null);
  const [integrationLoading, setIntegrationLoading] = useState(false);
  const [integrationError, setIntegrationError] = useState("");
  const mine = appointments.filter((a) => a.clientId === profile?.id);
  const shown = tab === "todas" ? mine : mine.filter((a) => a.status === tab);
  const openDetail = async (appointment: Appointment) => {
    setDetail(appointment);
    setIntegration(null);
    setIntegrationError("");
    setIntegrationLoading(true);
    try {
      const response = await fetch(
        `/api/appointments/${appointment.id}/integration`,
        { cache: "no-store" },
      );
      const payload = (await response.json()) as
        | AppointmentIntegrationDetail
        | { error?: string };
      if (!response.ok || !("appointment" in payload)) {
        throw new Error(
          "error" in payload
            ? payload.error
            : "No se pudo consultar la integración",
        );
      }
      setIntegration(payload);
    } catch (error) {
      setIntegrationError(
        error instanceof Error
          ? error.message
          : "No se pudo consultar la integración",
      );
    } finally {
      setIntegrationLoading(false);
    }
  };
  return (
    <div className="grid gap-6">
      <div>
        <p className="eyebrow mb-2">Historial y próximas</p>
        <h1 className="page-title">Mis citas</h1>
        <p className="mt-2 text-slate-400">
          Consulta detalles o gestiona tus reservas.
        </p>
      </div>
      <div className="flex gap-2 overflow-x-auto pb-1">
        {(["todas", "confirmada", "completada", "cancelada"] as const).map(
          (item) => (
            <button
              key={item}
              onClick={() => setTab(item)}
              className={`btn whitespace-nowrap ${tab === item ? "btn-primary" : "btn-secondary"}`}
            >
              {item[0].toUpperCase() + item.slice(1)}{" "}
              <span className="rounded-full bg-black/15 px-2 text-xs">
                {item === "todas"
                  ? mine.length
                  : mine.filter((a) => a.status === item).length}
              </span>
            </button>
          ),
        )}
      </div>
      <div className="grid gap-3">
        {shown.map((a) => (
          <article
            key={a.id}
            className="glass glass-card flex flex-col gap-5 md:flex-row md:items-center"
          >
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-cyan-300/10 text-cyan-200">
              <Scissors size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="font-bold">
                  {serviceName(a.serviceId, services)}
                </h2>
                <Status value={a.status} />
              </div>
              <p className="mt-1 text-sm text-slate-400">
                con {staffName(a.staffId, staff)} · Folio {a.id}
              </p>
            </div>
            <div className="grid grid-cols-2 gap-6 text-sm">
              <div>
                <p className="text-xs text-slate-500">Fecha</p>
                <p className="mt-1 font-semibold">
                  {new Date(`${a.date}T12:00`).toLocaleDateString("es-MX", {
                    day: "numeric",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Hora</p>
                <p className="mt-1 font-semibold">{a.time}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button
                className="btn btn-secondary"
                onClick={() => void openDetail(a)}
              >
                Detalles
              </button>
              {a.status === "confirmada" && (
                <button
                  className="btn btn-danger"
                  onClick={() => updateAppointment(a.id, "cancelada")}
                >
                  Cancelar
                </button>
              )}
            </div>
          </article>
        ))}
        {shown.length === 0 && (
          <div className="glass glass-card py-16 text-center">
            <CalendarDays size={36} className="mx-auto text-slate-600" />
            <h2 className="mt-4 font-display text-lg font-bold">
              No hay citas aquí
            </h2>
            <p className="mt-2 text-sm text-slate-400">
              Prueba otra categoría o crea una nueva reserva.
            </p>
          </div>
        )}
      </div>
      <Modal
        open={!!detail}
        onClose={() => {
          setDetail(null);
          setIntegration(null);
        }}
        title={`Detalle de ${detail?.id ?? "cita"}`}
        footer={
          <button className="btn btn-secondary" onClick={() => setDetail(null)}>
            Cerrar
          </button>
        }
      >
        {detail && (
          <div className="grid gap-4">
            <SummaryRow
              label="Servicio"
              value={serviceName(detail.serviceId, services)}
            />
            <SummaryRow
              label="Barbero"
              value={staffName(detail.staffId, staff)}
            />
            <SummaryRow
              label="Fecha y hora"
              value={`${detail.date} · ${detail.time}`}
            />
            <SummaryRow label="Notas" value={detail.notes || "Sin notas"} />
            <div className="divider" />
            <Status value={detail.status} />
            <div className="divider" />
            <section className="rounded-2xl border border-cyan-300/20 bg-cyan-300/[.04] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="eyebrow">Integración verificada</p>
                  <h3 className="mt-1 font-display font-bold">
                    PostgreSQL + Firestore
                  </h3>
                </div>
                <code className="rounded-lg bg-black/25 px-2 py-1 text-xs text-cyan-200">
                  appointment_id: {detail.id}
                </code>
              </div>
              {integrationLoading && (
                <p className="mt-4 text-sm text-slate-400">
                  Consultando Supabase y Firestore…
                </p>
              )}
              {integrationError && (
                <p className="mt-4 text-sm text-rose-300">{integrationError}</p>
              )}
              {integration && (
                <div className="mt-4 grid gap-4">
                  <div className="grid gap-2 sm:grid-cols-2">
                    <div className="rounded-xl border border-white/[.08] bg-white/[.03] p-3">
                      <p className="text-xs font-bold text-cyan-200">
                        Supabase PostgreSQL
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Cita, fecha, servicio y estado
                      </p>
                    </div>
                    <div className="rounded-xl border border-white/[.08] bg-white/[.03] p-3">
                      <p className="text-xs font-bold text-violet-200">
                        Firebase Firestore
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {integration.notifications.length} notificación(es) ·{" "}
                        {integration.activity.length} evento(s)
                      </p>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                      Notificaciones e historial
                    </p>
                    <div className="mt-2 grid gap-2">
                      {integration.notifications.map((notification) => (
                        <div
                          key={notification.id}
                          className="rounded-xl bg-white/[.035] p-3 text-sm"
                        >
                          <p className="font-semibold">{notification.title}</p>
                          <p className="mt-1 text-xs text-slate-400">
                            {notification.message}
                          </p>
                        </div>
                      ))}
                      {integration.activity.map((event) => (
                        <div
                          key={event.id}
                          className="rounded-xl bg-white/[.035] p-3 text-sm"
                        >
                          <p className="font-semibold">{event.action}</p>
                          <p className="mt-1 text-xs text-slate-400">
                            {event.actor} · {event.createdAt}
                          </p>
                        </div>
                      ))}
                      {!integration.notifications.length &&
                        !integration.activity.length && (
                          <p className="rounded-xl bg-white/[.035] p-3 text-xs text-slate-400">
                            Firestore respondió correctamente, sin documentos
                            asociados a esta cita.
                          </p>
                        )}
                    </div>
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </Modal>
    </div>
  );
}

export function ClientNotifications() {
  const { notifications, markNotification } = useDemo();
  return (
    <div className="grid gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow mb-2">Centro de avisos</p>
          <h1 className="page-title">Notificaciones</h1>
          <p className="mt-2 text-slate-400">
            Cambios y confirmaciones importantes sobre tus citas.
          </p>
        </div>
        <button
          onClick={() => markNotification()}
          className="btn btn-secondary"
        >
          Marcar todas como leídas
        </button>
      </div>
      <div className="glass overflow-hidden rounded-3xl">
        {notifications.map((n, i) => (
          <button
            key={n.id}
            onClick={() => markNotification(n.id)}
            className={`flex w-full gap-4 p-5 text-left transition hover:bg-white/[.03] ${i ? "border-t border-white/[.07]" : ""} ${n.read ? "opacity-65" : "bg-cyan-300/[.025]"}`}
          >
            <span
              className={`grid h-11 w-11 shrink-0 place-items-center rounded-2xl ${n.read ? "bg-white/[.05] text-slate-400" : "bg-cyan-300/10 text-cyan-200"}`}
            >
              <Bell size={19} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2">
                <strong>{n.title}</strong>
                {!n.read && (
                  <span className="h-2 w-2 rounded-full bg-cyan-300" />
                )}
              </span>
              <span className="mt-1 block text-sm leading-6 text-slate-400">
                {n.message}
              </span>
            </span>
            <span className="shrink-0 text-xs text-slate-500">
              {n.createdAt}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}

export function ClientProfile() {
  const { profile, updateProfile, updatePassword, toast } = useDemo();
  const [password, setPassword] = useState({
    current: "",
    next: "",
    confirm: "",
  });
  return (
    <div className="grid gap-6">
      <div>
        <p className="eyebrow mb-2">Cuenta</p>
        <h1 className="page-title">Mi perfil</h1>
        <p className="mt-2 text-slate-400">
          Actualiza tu información de contacto y acceso.
        </p>
      </div>
      <DemoNotice />
      <div className="grid gap-6 lg:grid-cols-[1fr_.8fr]">
        <form
          className="glass glass-card"
          onSubmit={async (e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            await updateProfile(
              String(data.get("name") ?? ""),
              String(data.get("phone") ?? ""),
            );
          }}
        >
          <div className="mb-6 flex items-center gap-4">
            <span className="avatar h-16 w-16 rounded-2xl text-lg">
              {(profile?.fullName ?? "Usuario")
                .split(/\s+/)
                .map((x) => x[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </span>
            <div>
              <h2 className="font-display text-lg font-bold">
                Información personal
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Datos visibles en tus reservaciones.
              </p>
            </div>
          </div>
          <div className="grid gap-4">
            <label className="field">
              <span>Nombre completo</span>
              <input
                className="input"
                name="name"
                defaultValue={profile?.fullName ?? ""}
              />
            </label>
            <label className="field">
              <span>Correo electrónico</span>
              <input
                className="input"
                type="email"
                defaultValue={profile?.email ?? ""}
                readOnly
              />
            </label>
            <label className="field">
              <span>Teléfono</span>
              <input
                className="input"
                name="phone"
                defaultValue={profile?.phone ?? ""}
              />
            </label>
            <button className="btn btn-primary mt-2 w-fit">
              <Edit3 size={17} />
              Guardar cambios
            </button>
          </div>
        </form>
        <form
          className="glass glass-card"
          onSubmit={async (e) => {
            e.preventDefault();
            if (
              password.next.length >= 8 &&
              password.next === password.confirm
            ) {
              if (await updatePassword(password.next))
                setPassword({ current: "", next: "", confirm: "" });
            } else
              toast(
                "Usa al menos 8 caracteres y confirma la misma contraseña.",
                "error",
              );
          }}
        >
          <div className="mb-6 flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-2xl bg-violet-300/10 text-violet-200">
              <LockKeyhole size={20} />
            </span>
            <div>
              <h2 className="font-display text-lg font-bold">Contraseña</h2>
              <p className="text-sm text-slate-400">
                Sección independiente de seguridad.
              </p>
            </div>
          </div>
          <div className="grid gap-4">
            {[
              ["current", "Contraseña actual"],
              ["next", "Nueva contraseña"],
              ["confirm", "Confirmar contraseña"],
            ].map(([key, label]) => (
              <label key={key} className="field">
                <span>{label}</span>
                <input
                  className="input"
                  type="password"
                  value={password[key as keyof typeof password]}
                  onChange={(e) =>
                    setPassword({ ...password, [key]: e.target.value })
                  }
                />
              </label>
            ))}
            <button className="btn btn-secondary mt-2 w-fit">
              Actualizar contraseña
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
