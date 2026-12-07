"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { CheckCircle2, X } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import type {
  Appointment,
  AppointmentActivity,
  AppointmentStatus,
  IntegrationOutbox,
  Notification,
  Profile,
  Service,
  Staff,
} from "@/types";
import type { Database } from "@/types/database";

type DbAppointment = Database["public"]["Tables"]["appointments"]["Row"];
type Toast = { id: number; message: string; tone?: "ok" | "error" };
type BookingInput = {
  serviceId: string;
  staffId: string;
  date: string;
  time: string;
  duration: number;
  notes?: string;
};
type DemoContextValue = {
  appointments: Appointment[];
  services: Service[];
  staff: Staff[];
  notifications: Notification[];
  activity: AppointmentActivity[];
  outbox: IntegrationOutbox[];
  profile: Profile | null;
  loading: boolean;
  refresh: () => Promise<void>;
  createAppointment: (input: BookingInput) => Promise<boolean>;
  updateAppointment: (id: string, status: AppointmentStatus) => Promise<void>;
  deleteAppointment: (id: string) => Promise<boolean>;
  setServices: React.Dispatch<React.SetStateAction<Service[]>>;
  setStaff: React.Dispatch<React.SetStateAction<Staff[]>>;
  updateProfile: (fullName: string, phone: string) => Promise<boolean>;
  updatePassword: (password: string) => Promise<boolean>;
  markNotification: (id?: string) => Promise<void>;
  toast: (message: string, tone?: "ok" | "error") => void;
};

const DemoContext = createContext<DemoContextValue | null>(null);
const toUiStatus = (status: DbAppointment["status"]): AppointmentStatus => {
  const statuses: Record<DbAppointment["status"], AppointmentStatus> = {
    scheduled: "pendiente",
    confirmed: "confirmada",
    completed: "completada",
    cancelled: "cancelada",
  };
  return statuses[status];
};
const toDbStatus = (status: AppointmentStatus): DbAppointment["status"] => {
  const statuses: Record<AppointmentStatus, DbAppointment["status"]> = {
    pendiente: "scheduled",
    confirmada: "confirmed",
    completada: "completed",
    cancelada: "cancelled",
  };
  return statuses[status];
};
const initials = (name: string) =>
  name
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
const localDate = (value: string) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Mexico_City",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(value));
const localTime = (value: string) =>
  new Intl.DateTimeFormat("es-MX", {
    timeZone: "America/Mexico_City",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(value));

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [servicesState, setServicesState] = useState<Service[]>([]);
  const [staffState, setStaffState] = useState<Staff[]>([]);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [activity, setActivity] = useState<AppointmentActivity[]>([]);
  const [outbox, setOutbox] = useState<IntegrationOutbox[]>([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((message: string, tone: "ok" | "error" = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((items) => [...items, { id, message, tone }]);
    window.setTimeout(
      () => setToasts((items) => items.filter((item) => item.id !== id)),
      4200,
    );
  }, []);

  const refresh = useCallback(async () => {
    setLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    let currentProfile: Profile | null = null;
    if (user) {
      const { data } = await supabase
        .from("profiles")
        .select("id,full_name,phone,role")
        .eq("id", user.id)
        .maybeSingle();
      if (data)
        currentProfile = {
          id: data.id,
          fullName: data.full_name,
          email: user.email ?? "",
          phone: data.phone ?? "",
          role: data.role,
        };
    }
    setProfile(currentProfile);

    const firebaseNotifications = user
      ? fetch("/api/firebase?resource=notifications", { cache: "no-store" })
          .then(async (response) =>
            response.ok
              ? ((await response.json()) as { notifications: Notification[] })
              : { notifications: [] },
          )
          .catch(() => ({ notifications: [] }))
      : Promise.resolve({ notifications: [] as Notification[] });
    const firebaseActivity =
      currentProfile?.role === "admin"
        ? fetch("/api/firebase?resource=activity", { cache: "no-store" })
            .then(async (response) =>
              response.ok
                ? ((await response.json()) as {
                    activity: AppointmentActivity[];
                  })
                : { activity: [] },
            )
            .catch(() => ({ activity: [] }))
        : Promise.resolve({ activity: [] as AppointmentActivity[] });

    const [
      serviceResult,
      staffResult,
      appointmentResult,
      outboxResult,
      notificationResult,
      activityResult,
    ] = await Promise.all([
      supabase.from("services").select("*").order("name"),
      supabase.rpc("get_staff_directory", {
        include_inactive: currentProfile?.role === "admin",
      }),
      user
        ? supabase
            .from("appointments")
            .select("*")
            .order("start_at", { ascending: false })
        : Promise.resolve({ data: [], error: null }),
      currentProfile?.role === "admin"
        ? supabase
            .from("integration_outbox")
            .select("*")
            .order("sequence", { ascending: false })
            .limit(50)
        : Promise.resolve({ data: [], error: null }),
      firebaseNotifications,
      firebaseActivity,
    ]);

    if (serviceResult.data)
      setServicesState(
        serviceResult.data.map((item) => ({
          id: item.id,
          name: item.name,
          description: item.description ?? "",
          duration: item.duration_minutes,
          price: Number(item.price_mxn),
          active: item.active,
          icon: "Scissors",
        })),
      );
    if (staffResult.data)
      setStaffState(
        staffResult.data.map((item) => ({
          id: item.id,
          profileId: item.profile_id,
          name: item.full_name,
          specialty: "Profesional CitaNube",
          avatar: initials(item.full_name),
          active: item.active,
          rating: 5,
          serviceIds: item.service_ids ?? [],
        })),
      );

    const dbAppointments = (appointmentResult.data ?? []) as DbAppointment[];
    const clientIds = [
      ...new Set(dbAppointments.map((item) => item.client_id)),
    ];
    const names = new Map<string, string>();
    if (clientIds.length) {
      const { data: clients } = await supabase
        .from("profiles")
        .select("id,full_name")
        .in("id", clientIds);
      clients?.forEach((client) => names.set(client.id, client.full_name));
    }
    setAppointments(
      dbAppointments.map((item) => ({
        id: item.id,
        clientId: item.client_id,
        clientName:
          names.get(item.client_id) ??
          (item.client_id === currentProfile?.id
            ? currentProfile.fullName
            : "Cliente"),
        serviceId: item.service_id,
        staffId: item.staff_id,
        date: localDate(item.start_at),
        time: localTime(item.start_at),
        status: toUiStatus(item.status),
        notes: item.notes ?? undefined,
      })),
    );
    setOutbox(
      (outboxResult.data ?? []).map((item) => ({
        id: item.id,
        eventType: `appointment.${item.event_type}`,
        aggregateId: item.appointment_id,
        status: item.processed_at ? "processed" : "pending",
        createdAt: new Date(item.created_at).toLocaleString("es-MX"),
      })),
    );
    setNotifications(notificationResult.notifications);
    setActivity(activityResult.activity);
    setLoading(false);
  }, [supabase]);

  useEffect(() => {
    const timer = window.setTimeout(() => void refresh(), 0);
    const { data } = supabase.auth.onAuthStateChange(() => void refresh());
    return () => {
      window.clearTimeout(timer);
      data.subscription.unsubscribe();
    };
  }, [refresh, supabase]);

  const createAppointment = useCallback(
    async (input: BookingInput) => {
      const start = new Date(`${input.date}T${input.time}:00`);
      const end = new Date(start.getTime() + input.duration * 60_000);
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          staffId: input.staffId,
          serviceId: input.serviceId,
          startAt: start.toISOString(),
          endAt: end.toISOString(),
          notes: input.notes,
        }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
        integration?: { failed?: number };
      };
      if (!response.ok) {
        toast(payload.error ?? "No se pudo crear la reserva.", "error");
        return false;
      }
      await refresh();
      toast(
        payload.integration?.failed
          ? "Reserva creada; la sincronización con Firebase quedó pendiente."
          : "Reserva creada y sincronizada con Firebase.",
        payload.integration?.failed ? "error" : "ok",
      );
      return true;
    },
    [refresh, toast],
  );

  const updateAppointment = useCallback(
    async (id: string, status: AppointmentStatus) => {
      const response = await fetch(`/api/appointments/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status: toDbStatus(status) }),
      });
      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
        integration?: { failed?: number };
      };
      if (!response.ok) {
        return toast(
          payload.error ?? "No se pudo actualizar la cita.",
          "error",
        );
      }
      await refresh();
      toast(
        payload.integration?.failed
          ? `La cita cambió a ${status}; Firebase quedó pendiente.`
          : `La cita cambió a ${status} en Supabase y Firebase.`,
        payload.integration?.failed ? "error" : "ok",
      );
    },
    [refresh, toast],
  );

  const deleteAppointment = useCallback(
    async (id: string) => {
      const response = await fetch(`/api/appointments/${id}`, {
        method: "DELETE",
      });
      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
        integration?: { failed?: number };
      };
      if (!response.ok) {
        toast(payload.error ?? "No se pudo eliminar la cita.", "error");
        return false;
      }
      await refresh();
      toast(
        payload.integration?.failed
          ? "Cita eliminada de Supabase; limpieza de Firebase pendiente."
          : "Cita eliminada de Supabase y Firestore.",
        payload.integration?.failed ? "error" : "ok",
      );
      return true;
    },
    [refresh, toast],
  );

  const syncServices = useCallback(
    async (before: Service[], after: Service[]) => {
      const beforeMap = new Map(before.map((item) => [item.id, item]));
      const afterMap = new Map(after.map((item) => [item.id, item]));
      for (const item of after) {
        const old = beforeMap.get(item.id);
        if (old && JSON.stringify(old) === JSON.stringify(item)) continue;
        const payload = {
          name: item.name,
          description: item.description || null,
          duration_minutes: item.duration,
          price_mxn: item.price,
          active: item.active,
        };
        const result = old
          ? await supabase.from("services").update(payload).eq("id", item.id)
          : await supabase.from("services").insert(payload);
        if (result.error) {
          toast(
            `No se pudo guardar ${item.name}: ${result.error.message}`,
            "error",
          );
          await refresh();
          return;
        }
      }
      for (const item of before)
        if (!afterMap.has(item.id)) {
          const { error } = await supabase
            .from("services")
            .delete()
            .eq("id", item.id);
          if (error) {
            toast(
              `No se pudo eliminar ${item.name}: ${error.message}`,
              "error",
            );
            await refresh();
            return;
          }
        }
      await refresh();
    },
    [refresh, supabase, toast],
  );

  const setServices: React.Dispatch<React.SetStateAction<Service[]>> =
    useCallback(
      (action) => {
        setServicesState((before) => {
          const after = typeof action === "function" ? action(before) : action;
          void syncServices(before, after);
          return after;
        });
      },
      [syncServices],
    );

  const syncStaff = useCallback(
    async (before: Staff[], after: Staff[]) => {
      const beforeMap = new Map(before.map((item) => [item.id, item]));
      for (const item of after) {
        const old = beforeMap.get(item.id);
        if (!old) {
          toast(
            "Para agregar un empleado primero crea su usuario de Auth y asígnale el rol staff.",
            "error",
          );
          await refresh();
          return;
        }
        if (old.active !== item.active) {
          const { error } = await supabase
            .from("staff")
            .update({ active: item.active })
            .eq("id", item.id);
          if (error) {
            toast(error.message, "error");
            await refresh();
            return;
          }
        }
        if (old.name !== item.name) {
          const { error } = await supabase
            .from("profiles")
            .update({ full_name: item.name })
            .eq("id", item.profileId);
          if (error) {
            toast(error.message, "error");
            await refresh();
            return;
          }
        }
        if (old.serviceIds.join() !== item.serviceIds.join()) {
          const removed = old.serviceIds.filter(
            (id) => !item.serviceIds.includes(id),
          );
          const added = item.serviceIds.filter(
            (id) => !old.serviceIds.includes(id),
          );
          if (removed.length)
            await supabase
              .from("staff_services")
              .delete()
              .eq("staff_id", item.id)
              .in("service_id", removed);
          if (added.length)
            await supabase
              .from("staff_services")
              .insert(
                added.map((service_id) => ({ staff_id: item.id, service_id })),
              );
        }
      }
      await refresh();
    },
    [refresh, supabase, toast],
  );

  const setStaff: React.Dispatch<React.SetStateAction<Staff[]>> = useCallback(
    (action) => {
      setStaffState((before) => {
        const after = typeof action === "function" ? action(before) : action;
        void syncStaff(before, after);
        return after;
      });
    },
    [syncStaff],
  );

  const updateProfile = useCallback(
    async (fullName: string, phone: string) => {
      if (!profile) return false;
      const { error } = await supabase
        .from("profiles")
        .update({ full_name: fullName, phone: phone || null })
        .eq("id", profile.id);
      if (error) {
        toast(error.message, "error");
        return false;
      }
      setProfile({ ...profile, fullName, phone });
      toast("Perfil actualizado.");
      return true;
    },
    [profile, supabase, toast],
  );

  const updatePassword = useCallback(
    async (password: string) => {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        toast(error.message, "error");
        return false;
      }
      toast("Contraseña actualizada.");
      return true;
    },
    [supabase, toast],
  );

  const markNotification = useCallback(
    async (id?: string) => {
      const response = await fetch("/api/firebase", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(id ? { id } : {}),
      });
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        toast(payload?.error ?? "No se pudo actualizar Firebase.", "error");
        return;
      }
      const { updatedIds } = (await response.json()) as {
        updatedIds: string[];
      };
      const updated = new Set(updatedIds);
      setNotifications((items) =>
        items.map((item) =>
          updated.has(item.id) ? { ...item, read: true } : item,
        ),
      );
      toast(
        id
          ? "Notificación marcada como leída."
          : "Notificaciones actualizadas.",
      );
    },
    [toast],
  );

  const value = useMemo(
    () => ({
      appointments,
      services: servicesState,
      staff: staffState,
      notifications,
      activity,
      outbox,
      profile,
      loading,
      refresh,
      createAppointment,
      updateAppointment,
      deleteAppointment,
      setServices,
      setStaff,
      updateProfile,
      updatePassword,
      markNotification,
      toast,
    }),
    [
      appointments,
      servicesState,
      staffState,
      notifications,
      activity,
      outbox,
      profile,
      loading,
      refresh,
      createAppointment,
      updateAppointment,
      deleteAppointment,
      setServices,
      setStaff,
      updateProfile,
      updatePassword,
      markNotification,
      toast,
    ],
  );
  return (
    <DemoContext.Provider value={value}>
      {children}
      <div
        className="fixed bottom-5 right-5 z-[100] grid max-w-[calc(100%-40px)] gap-2"
        aria-live="polite"
      >
        {toasts.map((item) => (
          <div
            key={item.id}
            className={`glass flex items-center gap-3 rounded-2xl px-4 py-3 text-sm shadow-2xl ${item.tone === "error" ? "border-rose-300/30" : ""}`}
          >
            <CheckCircle2
              size={18}
              className={
                item.tone === "error" ? "text-rose-300" : "text-emerald-300"
              }
            />
            <span>{item.message}</span>
            <button
              aria-label="Cerrar aviso"
              onClick={() =>
                setToasts((items) => items.filter((t) => t.id !== item.id))
              }
            >
              <X size={16} />
            </button>
          </div>
        ))}
      </div>
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error("useDemo debe usarse dentro de DemoProvider");
  return context;
}
