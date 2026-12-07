"use client";
import { useMemo, useState } from "react";
import {
  Activity,
  CalendarCheck2,
  CheckCircle2,
  Clock3,
  Edit3,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Scissors,
  Search,
  ServerOff,
  ShieldAlert,
  Trash2,
  UserCheck,
  UsersRound,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DemoNotice } from "@/components/layout/app-shell";
import { useDemo } from "@/components/providers/demo-provider";
import { Modal } from "@/components/ui/modal";
import { StatCard } from "@/components/ui/stat-card";
import { Status } from "@/components/ui/status";
import { workingHours } from "@/lib/mock-data";
import type {
  Appointment,
  AppointmentIntegrationDetail,
  AppointmentStatus,
  Service,
  Staff,
} from "@/types";

const chartData = [
  { day: "Lun", citas: 12 },
  { day: "Mar", citas: 18 },
  { day: "Mié", citas: 15 },
  { day: "Jue", citas: 24 },
  { day: "Vie", citas: 29 },
  { day: "Sáb", citas: 34 },
  { day: "Dom", citas: 8 },
];

export function AdminDashboard() {
  const { appointments, services, staff, activity } = useDemo();
  return (
    <div className="grid gap-6">
      <div>
        <p className="eyebrow mb-2">Resumen operativo</p>
        <h1 className="page-title">Panel administrativo</h1>
        <p className="mt-2 text-slate-400">
          Una vista clara del rendimiento de CitaNube Studio.
        </p>
      </div>
      <DemoNotice />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard
          label="Total de citas"
          value={appointments.length}
          helper="Registros visibles"
          icon={CalendarCheck2}
        />
        <StatCard
          label="Pendientes"
          value={appointments.filter((a) => a.status === "pendiente").length}
          helper="Requieren atención"
          icon={Clock3}
          tone="amber"
        />
        <StatCard
          label="Confirmadas"
          value={appointments.filter((a) => a.status === "confirmada").length}
          helper="Próximas reservas"
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          label="Completadas"
          value={appointments.filter((a) => a.status === "completada").length}
          helper="Historial real"
          icon={UserCheck}
          tone="violet"
        />
        <StatCard
          label="Servicios activos"
          value={services.filter((s) => s.active).length}
          helper={`${services.length} configurados`}
          icon={Scissors}
        />
        <StatCard
          label="Empleados activos"
          value={staff.filter((s) => s.active).length}
          helper={`${staff.length} registrados`}
          icon={UsersRound}
          tone="green"
        />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.4fr_.6fr]">
        <section className="glass glass-card">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold">
                Citas esta semana
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Resumen visual · {appointments.length} citas visibles
              </p>
            </div>
            <select className="select min-h-10 w-auto text-sm">
              <option>Esta semana</option>
              <option>Este mes</option>
            </select>
          </div>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={chartData}
                margin={{ left: -22, right: 8, top: 10 }}
              >
                <defs>
                  <linearGradient id="citas" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#73dcff" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="#73dcff" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  stroke="rgba(255,255,255,.06)"
                  vertical={false}
                />
                <XAxis
                  dataKey="day"
                  stroke="#7181a3"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#7181a3"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: "#0a1530",
                    border: "1px solid rgba(255,255,255,.12)",
                    borderRadius: 14,
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="citas"
                  stroke="#73dcff"
                  strokeWidth={3}
                  fill="url(#citas)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </section>
        <section className="glass glass-card">
          <h2 className="font-display text-lg font-bold">Estado de citas</h2>
          <div className="mt-6 grid gap-5">
            {[
              { label: "Completadas", value: 84, color: "bg-cyan-300" },
              { label: "Confirmadas", value: 11, color: "bg-emerald-300" },
              { label: "Pendientes", value: 4, color: "bg-amber-300" },
              { label: "Canceladas", value: 1, color: "bg-rose-300" },
            ].map((item) => (
              <div key={item.label}>
                <div className="mb-2 flex justify-between text-sm">
                  <span className="text-slate-300">{item.label}</span>
                  <strong>{item.value}%</strong>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/[.06]">
                  <div
                    className={`h-full rounded-full ${item.color}`}
                    style={{ width: `${item.value}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
      <section className="glass glass-card">
        <h2 className="font-display text-lg font-bold">Actividad reciente</h2>
        <div className="mt-5 table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Evento</th>
                <th>Cita</th>
                <th>Responsable</th>
                <th>Momento</th>
                <th>Proceso</th>
              </tr>
            </thead>
            <tbody>
              {activity.map((item) => (
                <tr key={item.id}>
                  <td className="font-semibold">{item.action}</td>
                  <td>{item.appointmentId}</td>
                  <td>{item.actor}</td>
                  <td>{item.createdAt}</td>
                  <td>
                    <Status
                      value={item.processed ? "completada" : "pendiente"}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

type ServiceDraft = {
  name: string;
  description: string;
  duration: number;
  price: number;
};
const emptyService: ServiceDraft = {
  name: "",
  description: "",
  duration: 45,
  price: 250,
};
export function AdminServices() {
  const { services, setServices, toast } = useDemo();
  const [open, setOpen] = useState(false);
  const [edit, setEdit] = useState<Service | null>(null);
  const [draft, setDraft] = useState<ServiceDraft>(emptyService);
  const openNew = () => {
    setEdit(null);
    setDraft(emptyService);
    setOpen(true);
  };
  const openEdit = (s: Service) => {
    setEdit(s);
    setDraft({
      name: s.name,
      description: s.description,
      duration: s.duration,
      price: s.price,
    });
    setOpen(true);
  };
  const save = () => {
    if (!draft.name.trim()) {
      toast("Escribe el nombre del servicio.");
      return;
    }
    if (edit)
      setServices((list) =>
        list.map((s) => (s.id === edit.id ? { ...s, ...draft } : s)),
      );
    else
      setServices((list) => [
        ...list,
        { ...draft, id: `srv-${Date.now()}`, active: true, icon: "Scissors" },
      ]);
    setOpen(false);
    toast(
      edit
        ? "Servicio actualizado en Supabase."
        : "Servicio agregado a Supabase.",
    );
  };
  const remove = (s: Service) => {
    setServices((list) => list.filter((item) => item.id !== s.id));
    toast(`${s.name} se eliminó de Supabase.`);
  };
  return (
    <div className="grid gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow mb-2">Catálogo</p>
          <h1 className="page-title">Gestión de servicios</h1>
          <p className="mt-2 text-slate-400">
            Administra precios, duración y disponibilidad.
          </p>
        </div>
        <button className="btn btn-primary" onClick={openNew}>
          <Plus size={18} />
          Agregar servicio
        </button>
      </div>
      <DemoNotice />
      <section className="glass glass-card">
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Servicio</th>
                <th>Duración</th>
                <th>Precio</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {services.map((s) => (
                <tr key={s.id}>
                  <td>
                    <p className="font-bold">{s.name}</p>
                    <p className="mt-1 max-w-md text-xs text-slate-500">
                      {s.description}
                    </p>
                  </td>
                  <td>{s.duration} min</td>
                  <td className="font-bold">${s.price} MXN</td>
                  <td>
                    <Status value={s.active ? "activo" : "inactivo"} />
                  </td>
                  <td>
                    <div className="flex gap-2">
                      <button
                        className="icon-button"
                        aria-label={`Editar ${s.name}`}
                        onClick={() => openEdit(s)}
                      >
                        <Edit3 size={16} />
                      </button>
                      <button
                        className="icon-button"
                        aria-label={`${s.active ? "Desactivar" : "Activar"} ${s.name}`}
                        onClick={() => {
                          setServices((list) =>
                            list.map((x) =>
                              x.id === s.id ? { ...x, active: !x.active } : x,
                            ),
                          );
                          toast("Estado actualizado en Supabase.");
                        }}
                      >
                        <MoreHorizontal size={17} />
                      </button>
                      <button
                        className="icon-button text-rose-300"
                        aria-label={`Eliminar ${s.name}`}
                        onClick={() => remove(s)}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={edit ? "Editar servicio" : "Nuevo servicio"}
        footer={
          <>
            <button
              className="btn btn-secondary"
              onClick={() => setOpen(false)}
            >
              Cancelar
            </button>
            <button className="btn btn-primary" onClick={save}>
              Guardar servicio
            </button>
          </>
        }
      >
        <div className="grid gap-4">
          <label className="field">
            <span>Nombre</span>
            <input
              className="input"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              placeholder="Ej. Afeitado premium"
            />
          </label>
          <label className="field">
            <span>Descripción</span>
            <textarea
              className="textarea"
              value={draft.description}
              onChange={(e) =>
                setDraft({ ...draft, description: e.target.value })
              }
            />
          </label>
          <div className="grid grid-cols-2 gap-4">
            <label className="field">
              <span>Duración (min)</span>
              <input
                className="input"
                type="number"
                value={draft.duration}
                onChange={(e) =>
                  setDraft({ ...draft, duration: Number(e.target.value) })
                }
              />
            </label>
            <label className="field">
              <span>Precio (MXN)</span>
              <input
                className="input"
                type="number"
                value={draft.price}
                onChange={(e) =>
                  setDraft({ ...draft, price: Number(e.target.value) })
                }
              />
            </label>
          </div>
        </div>
      </Modal>
    </div>
  );
}

type StaffDraft = {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirm: string;
  specialty: string;
  serviceIds: string[];
};
export function AdminEmployees() {
  const { staff, setStaff, services, toast, refresh } = useDemo();
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [edit, setEdit] = useState<Staff | null>(null);
  const [draft, setDraft] = useState<StaffDraft>({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirm: "",
    specialty: "",
    serviceIds: [],
  });
  const show = (s?: Staff) => {
    setEdit(s ?? null);
    setDraft(
      s
        ? {
            name: s.name,
            email: "",
            phone: "",
            password: "",
            confirm: "",
            specialty: s.specialty,
            serviceIds: s.serviceIds,
          }
        : {
            name: "",
            email: "",
            phone: "",
            password: "",
            confirm: "",
            specialty: "Profesional CitaNube",
            serviceIds: [],
          },
    );
    setOpen(true);
  };
  const save = async () => {
    if (!draft.name) {
      toast("Escribe el nombre del empleado.");
      return;
    }
    if (edit) {
      setStaff((list) =>
        list.map((p) => (p.id === edit.id ? { ...p, ...draft } : p)),
      );
      setOpen(false);
      toast("Empleado actualizado en Supabase.");
      return;
    }
    if (!draft.email) {
      toast("Escribe el correo del trabajador.", "error");
      return;
    }
    if (draft.password.length < 8) {
      toast("La contraseña debe tener al menos 8 caracteres.", "error");
      return;
    }
    if (draft.password !== draft.confirm) {
      toast("Las contraseñas no coinciden.", "error");
      return;
    }
    setSaving(true);
    try {
      const response = await fetch("/api/admin/staff", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          fullName: draft.name,
          email: draft.email,
          phone: draft.phone,
          password: draft.password,
          serviceIds: draft.serviceIds,
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        throw new Error(payload.error ?? "No se pudo crear al trabajador.");
      }
      await refresh();
      setOpen(false);
      toast("Cuenta creada con rol staff. No se envió ningún correo.");
    } catch (error) {
      toast(
        error instanceof Error
          ? error.message
          : "No se pudo crear al trabajador.",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };
  return (
    <div className="grid gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow mb-2">Equipo</p>
          <h1 className="page-title">Gestión de empleados</h1>
          <p className="mt-2 text-slate-400">
            Asigna servicios y disponibilidad a cada profesional.
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => show()}>
          <Plus size={18} />
          Agregar empleado
        </button>
      </div>
      <DemoNotice />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {staff.map((p) => (
          <article key={p.id} className="glass glass-card">
            <div className="flex items-start gap-4">
              <span className="avatar h-14 w-14">{p.avatar}</span>
              <div className="min-w-0 flex-1">
                <h2 className="font-display font-bold">{p.name}</h2>
                <p className="mt-1 text-sm text-slate-400">{p.specialty}</p>
                <p className="mt-2 text-xs text-amber-200">★ {p.rating}</p>
              </div>
              <Status value={p.active ? "activo" : "inactivo"} />
            </div>
            <div className="my-5 divider" />
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Servicios asignados
            </p>
            <div className="mt-3 flex min-h-14 flex-wrap content-start gap-2">
              {p.serviceIds.map((id) => (
                <span
                  key={id}
                  className="rounded-lg bg-white/[.06] px-2 py-1 text-xs text-slate-300"
                >
                  {services.find((s) => s.id === id)?.name}
                </span>
              ))}
            </div>
            <div className="mt-5 flex gap-2">
              <button
                className="btn btn-secondary flex-1"
                onClick={() => show(p)}
              >
                <Edit3 size={16} />
                Editar
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setStaff((list) =>
                    list.map((x) =>
                      x.id === p.id ? { ...x, active: !x.active } : x,
                    ),
                  );
                  toast("Estado del empleado actualizado.");
                }}
              >
                {p.active ? "Desactivar" : "Activar"}
              </button>
            </div>
          </article>
        ))}
      </div>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={edit ? "Editar empleado" : "Nuevo empleado"}
        footer={
          <>
            <button
              className="btn btn-secondary"
              onClick={() => setOpen(false)}
            >
              Cancelar
            </button>
            <button
              className="btn btn-primary"
              onClick={() => void save()}
              disabled={saving}
            >
              {saving ? "Creando cuenta…" : "Guardar"}
            </button>
          </>
        }
      >
        <div className="grid gap-4">
          <label className="field">
            <span>Nombre completo</span>
            <input
              className="input"
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            />
          </label>
          {!edit && (
            <>
              <label className="field">
                <span>Correo electrónico</span>
                <input
                  className="input"
                  type="email"
                  value={draft.email}
                  onChange={(e) =>
                    setDraft({ ...draft, email: e.target.value })
                  }
                  placeholder="trabajador@correo.com"
                />
              </label>
              <label className="field">
                <span>Teléfono</span>
                <input
                  className="input"
                  value={draft.phone}
                  onChange={(e) =>
                    setDraft({ ...draft, phone: e.target.value })
                  }
                  placeholder="Opcional"
                />
              </label>
              <label className="field">
                <span>Contraseña inicial</span>
                <input
                  className="input"
                  type="password"
                  value={draft.password}
                  onChange={(e) =>
                    setDraft({ ...draft, password: e.target.value })
                  }
                  placeholder="Mínimo 8 caracteres"
                  autoComplete="new-password"
                />
              </label>
              <label className="field">
                <span>Confirmar contraseña</span>
                <input
                  className="input"
                  type="password"
                  value={draft.confirm}
                  onChange={(e) =>
                    setDraft({ ...draft, confirm: e.target.value })
                  }
                  placeholder="Repite la contraseña"
                  autoComplete="new-password"
                />
              </label>
              <p className="rounded-xl border border-cyan-300/15 bg-cyan-300/[.04] p-3 text-xs leading-5 text-slate-400">
                La cuenta quedará activa inmediatamente con rol staff. Entrega
                estas credenciales al trabajador; Supabase no enviará correos.
              </p>
            </>
          )}
          <label className="field">
            <span>Especialidad</span>
            <input
              className="input"
              value={draft.specialty}
              onChange={(e) =>
                setDraft({ ...draft, specialty: e.target.value })
              }
            />
          </label>
          <fieldset>
            <legend className="mb-3 text-sm font-semibold">
              Servicios asignados
            </legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {services
                .filter((s) => s.active)
                .map((s) => (
                  <label
                    key={s.id}
                    className="flex items-center gap-2 rounded-xl border border-white/[.08] p-3 text-sm"
                  >
                    <input
                      type="checkbox"
                      className="accent-cyan-300"
                      checked={draft.serviceIds.includes(s.id)}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          serviceIds: e.target.checked
                            ? [...draft.serviceIds, s.id]
                            : draft.serviceIds.filter((id) => id !== s.id),
                        })
                      }
                    />
                    {s.name}
                  </label>
                ))}
            </div>
          </fieldset>
        </div>
      </Modal>
    </div>
  );
}

export function AdminSchedules() {
  const { staff, toast } = useDemo();
  const [person, setPerson] = useState(staff[0]?.id ?? "");
  const [rows, setRows] = useState(() =>
    workingHours.filter((x) => x.staffId === staff[0]?.id),
  );
  const changePerson = (id: string) => {
    setPerson(id);
    setRows(workingHours.filter((x) => x.staffId === id));
  };
  return (
    <div className="grid gap-6">
      <div>
        <p className="eyebrow mb-2">Disponibilidad</p>
        <h1 className="page-title">Gestión de horarios</h1>
        <p className="mt-2 text-slate-400">
          Configura días laborales y jornadas por empleado.
        </p>
      </div>
      <DemoNotice />
      <section className="glass glass-card">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-bold">Horario semanal</h2>
            <p className="mt-1 text-sm text-slate-400">
              Los cambios son exclusivos de esta sesión.
            </p>
          </div>
          <select
            className="select w-full sm:w-64"
            value={person}
            onChange={(e) => changePerson(e.target.value)}
          >
            {staff.map((p) => (
              <option value={p.id} key={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </div>
        <div className="grid gap-3">
          {rows.map((row) => (
            <div
              key={row.id}
              className={`grid gap-4 rounded-2xl border p-4 transition sm:grid-cols-[1fr_auto_auto_auto] sm:items-center ${row.enabled ? "border-white/[.09] bg-white/[.025]" : "border-white/[.05] opacity-50"}`}
            >
              <label className="flex items-center gap-3 font-bold">
                <input
                  type="checkbox"
                  className="accent-cyan-300"
                  checked={row.enabled}
                  onChange={(e) =>
                    setRows((list) =>
                      list.map((x) =>
                        x.id === row.id
                          ? { ...x, enabled: e.target.checked }
                          : x,
                      ),
                    )
                  }
                />
                {row.day}
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-400">
                Entrada{" "}
                <input
                  disabled={!row.enabled}
                  className="input min-h-10 w-28"
                  type="time"
                  value={row.startTime}
                  onChange={(e) =>
                    setRows((list) =>
                      list.map((x) =>
                        x.id === row.id
                          ? { ...x, startTime: e.target.value }
                          : x,
                      ),
                    )
                  }
                />
              </label>
              <label className="flex items-center gap-2 text-sm text-slate-400">
                Salida{" "}
                <input
                  disabled={!row.enabled}
                  className="input min-h-10 w-28"
                  type="time"
                  value={row.endTime}
                  onChange={(e) =>
                    setRows((list) =>
                      list.map((x) =>
                        x.id === row.id ? { ...x, endTime: e.target.value } : x,
                      ),
                    )
                  }
                />
              </label>
              <span className="text-right text-xs text-slate-500">
                {row.enabled
                  ? `${Number(row.endTime.slice(0, 2)) - Number(row.startTime.slice(0, 2))} h`
                  : "Descanso"}
              </span>
            </div>
          ))}
        </div>
        <button
          className="btn btn-primary mt-6"
          onClick={() => toast("Horario guardado temporalmente.")}
        >
          Guardar horario
        </button>
      </section>
    </div>
  );
}

export function AdminAppointments() {
  const {
    appointments,
    services,
    staff,
    updateAppointment,
    deleteAppointment,
  } = useDemo();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("todas");
  const [employee, setEmployee] = useState("todos");
  const [detail, setDetail] = useState<Appointment | null>(null);
  const [integration, setIntegration] =
    useState<AppointmentIntegrationDetail | null>(null);
  const [integrationLoading, setIntegrationLoading] = useState(false);
  const [integrationError, setIntegrationError] = useState("");
  const shown = useMemo(
    () =>
      appointments.filter(
        (a) =>
          (!q ||
            `${a.id} ${a.clientName}`
              .toLowerCase()
              .includes(q.toLowerCase())) &&
          (status === "todas" || a.status === status) &&
          (employee === "todos" || a.staffId === employee),
      ),
    [appointments, q, status, employee],
  );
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
        AppointmentIntegrationDetail | { error?: string };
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
        <p className="eyebrow mb-2">Operación central</p>
        <h1 className="page-title">Gestión de citas</h1>
        <p className="mt-2 text-slate-400">
          Busca, filtra y actualiza todas las reservas.
        </p>
      </div>
      <DemoNotice />
      <section className="glass glass-card">
        <div className="grid gap-3 md:grid-cols-[1.2fr_.7fr_.9fr_.7fr]">
          <label className="relative">
            <Search
              size={17}
              className="absolute left-3 top-3.5 text-slate-500"
            />
            <input
              className="input pl-10"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar cliente o folio"
            />
          </label>
          <select
            className="select"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="todas">Todos los estados</option>
            <option value="pendiente">Pendientes</option>
            <option value="confirmada">Confirmadas</option>
            <option value="completada">Completadas</option>
            <option value="cancelada">Canceladas</option>
          </select>
          <select
            className="select"
            value={employee}
            onChange={(e) => setEmployee(e.target.value)}
          >
            <option value="todos">Todos los empleados</option>
            {staff.map((p) => (
              <option value={p.id} key={p.id}>
                {p.name}
              </option>
            ))}
          </select>
          <input className="input" type="date" defaultValue="2026-11-26" />
        </div>
        <div className="mt-5 table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Cita / cliente</th>
                <th>Servicio</th>
                <th>Profesional</th>
                <th>Fecha</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((a) => (
                <tr key={a.id}>
                  <td>
                    <p className="font-bold">{a.clientName}</p>
                    <p className="text-xs text-slate-500">{a.id}</p>
                  </td>
                  <td>{services.find((s) => s.id === a.serviceId)?.name}</td>
                  <td>{staff.find((p) => p.id === a.staffId)?.name}</td>
                  <td>
                    {a.date}
                    <span className="block text-xs text-slate-500">
                      {a.time}
                    </span>
                  </td>
                  <td>
                    <Status value={a.status} />
                  </td>
                  <td>
                    <button
                      className="btn btn-secondary min-h-9 px-3"
                      onClick={() => void openDetail(a)}
                    >
                      Gestionar
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {shown.length === 0 && (
            <div className="py-12 text-center text-slate-400">
              No hay citas que coincidan con los filtros.
            </div>
          )}
        </div>
      </section>
      <Modal
        open={!!detail}
        onClose={() => {
          setDetail(null);
          setIntegration(null);
        }}
        title={`Gestionar ${detail?.id ?? "cita"}`}
        footer={
          <>
            {detail && (
              <button
                className="btn border-rose-300/25 bg-rose-300/10 text-rose-200 hover:bg-rose-300/15"
                onClick={async () => {
                  if (
                    !window.confirm(
                      "¿Eliminar definitivamente esta cita de Supabase y Firestore?",
                    )
                  )
                    return;
                  if (await deleteAppointment(detail.id)) {
                    setDetail(null);
                    setIntegration(null);
                  }
                }}
              >
                <Trash2 size={16} />
                Eliminar en ambos motores
              </button>
            )}
            <button
              className="btn btn-secondary"
              onClick={() => setDetail(null)}
            >
              Cerrar
            </button>
          </>
        }
      >
        {detail && (
          <div>
            <div className="grid grid-cols-2 gap-4 rounded-2xl bg-white/[.035] p-4 text-sm">
              <div>
                <p className="text-slate-500">Cliente</p>
                <p className="mt-1 font-bold">{detail.clientName}</p>
              </div>
              <div>
                <p className="text-slate-500">Servicio</p>
                <p className="mt-1 font-bold">
                  {services.find((s) => s.id === detail.serviceId)?.name}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Fecha</p>
                <p className="mt-1 font-bold">
                  {detail.date} · {detail.time}
                </p>
              </div>
              <div>
                <p className="text-slate-500">Estado</p>
                <div className="mt-1">
                  <Status value={detail.status} />
                </div>
              </div>
            </div>
            <p className="mb-3 mt-5 text-sm font-bold">Cambiar estado</p>
            <div className="grid grid-cols-2 gap-2">
              {(
                [
                  "confirmada",
                  "completada",
                  "cancelada",
                  "pendiente",
                ] as AppointmentStatus[]
              ).map((s) => (
                <button
                  key={s}
                  className={`btn ${detail.status === s ? "btn-primary" : "btn-secondary"}`}
                  onClick={() => {
                    updateAppointment(detail.id, s);
                    setDetail({ ...detail, status: s });
                  }}
                >
                  {s[0].toUpperCase() + s.slice(1)}
                </button>
              ))}
            </div>
            <div className="divider my-5" />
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
                        Cita y estado: {integration.appointment.status}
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

export function AdminActivity() {
  const { outbox, activity, refresh, toast } = useDemo();
  const [processing, setProcessing] = useState(false);
  const processPending = async () => {
    setProcessing(true);
    try {
      const response = await fetch("/api/integrations/process", {
        method: "POST",
      });
      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
        processed?: number;
        failed?: number;
      };
      if (!response.ok)
        throw new Error(payload.error ?? "No se pudo sincronizar.");
      await refresh();
      toast(
        `Sincronización terminada: ${payload.processed ?? 0} procesados, ${payload.failed ?? 0} con error.`,
        payload.failed ? "error" : "ok",
      );
    } catch (error) {
      toast(
        error instanceof Error ? error.message : "No se pudo sincronizar.",
        "error",
      );
    } finally {
      setProcessing(false);
    }
  };
  return (
    <div className="grid gap-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="eyebrow mb-2">Integraciones activas</p>
          <h1 className="page-title">Actividad y sincronización</h1>
          <p className="mt-2 text-slate-400">
            Auditoría real de Firestore y eventos generados en Supabase.
          </p>
        </div>
        <button
          className="btn btn-primary"
          disabled={processing}
          onClick={() => void processPending()}
        >
          <RefreshCw size={17} className={processing ? "animate-spin" : ""} />
          {processing ? "Sincronizando…" : "Procesar pendientes"}
        </button>
      </div>
      <DemoNotice />
      <div className="grid gap-4 md:grid-cols-2">
        <IntegrationCard
          name="Supabase"
          description="Auth, PostgreSQL y datos relacionales"
          icon={CheckCircle2}
          active
        />
        <IntegrationCard
          name="Firebase"
          description="Notificaciones e historial de actividad"
          icon={CheckCircle2}
          active
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Eventos SQL"
          value={outbox.length}
          helper="Outbox de Supabase"
          icon={Activity}
        />
        <StatCard
          label="Procesados"
          value={outbox.filter((a) => a.status === "processed").length}
          helper="Outbox SQL"
          icon={CheckCircle2}
          tone="green"
        />
        <StatCard
          label="Pendientes"
          value={outbox.filter((a) => a.status === "pending").length}
          helper="Esperan procesamiento"
          icon={RefreshCw}
          tone="amber"
        />
      </div>
      <div className="grid gap-6 xl:grid-cols-2">
        <section className="glass glass-card">
          <h2 className="font-display text-lg font-bold">
            Historial de actividad
          </h2>
          <div className="mt-5 grid gap-3">
            {activity.map((item) => (
              <div
                key={item.id}
                className="flex gap-3 rounded-2xl border border-white/[.07] p-4"
              >
                <span
                  className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${item.processed ? "bg-emerald-300" : "bg-amber-300"}`}
                />
                <div className="flex-1">
                  <div className="flex justify-between gap-3">
                    <strong className="text-sm">{item.action}</strong>
                    <span className="text-xs text-slate-500">
                      {item.createdAt}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-400">
                    {item.appointmentId} · {item.actor}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
        <section className="glass glass-card">
          <h2 className="font-display text-lg font-bold">Outbox de Supabase</h2>
          <p className="mt-1 text-sm text-slate-400">
            Eventos generados por los cambios reales de citas.
          </p>
          <div className="mt-5 grid gap-3">
            {outbox.map((event) => (
              <div
                key={event.id}
                className="rounded-2xl border border-white/[.07] p-4"
              >
                <div className="flex items-center justify-between">
                  <code className="text-sm text-cyan-200">
                    {event.eventType}
                  </code>
                  <Status
                    value={
                      event.status === "processed" ? "completada" : "pendiente"
                    }
                  />
                </div>
                <div className="mt-3 flex justify-between text-xs text-slate-500">
                  <span>
                    {event.aggregateId} · {event.id}
                  </span>
                  <span>{event.createdAt}</span>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-200/10 bg-amber-300/[.05] p-4 text-sm text-amber-100">
            <ShieldAlert size={18} className="mt-0.5 shrink-0" />
            <p>
              Los cambios nuevos se procesan automáticamente. Este control
              permite reintentar eventos pendientes cuando Firebase no estuvo
              disponible.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

function IntegrationCard({
  name,
  description,
  icon: Icon,
  active = false,
}: {
  name: string;
  description: string;
  icon: typeof ServerOff;
  active?: boolean;
}) {
  return (
    <article className="glass glass-card">
      <div className="flex items-center gap-4">
        <span
          className={`grid h-12 w-12 place-items-center rounded-2xl ${active ? "bg-emerald-300/10 text-emerald-200" : "bg-rose-300/10 text-rose-200"}`}
        >
          <Icon size={22} />
        </span>
        <div className="flex-1">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-lg font-bold">{name}</h2>
            <span
              className={`status ${active ? "status-activo" : "status-inactivo"}`}
            >
              {active ? "Conectado" : "Integración pendiente"}
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-400">{description}</p>
        </div>
      </div>
    </article>
  );
}
