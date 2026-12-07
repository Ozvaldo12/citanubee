import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import {
  deleteDocumentsByQuery,
  setDocument,
  type FirestoreInput,
} from "@/lib/firebase/admin-rest";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database, Json } from "@/types/database";

type AdminClient = SupabaseClient<Database>;
type AppointmentRow = Database["public"]["Tables"]["appointments"]["Row"];
type OutboxRow = Database["public"]["Tables"]["integration_outbox"]["Row"];

const asRecord = (value: unknown): Record<string, unknown> =>
  value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};

function payloadRecord(payload: Json) {
  const root = asRecord(payload);
  return asRecord(root.record ?? root.new ?? root.old ?? root);
}

function appointmentFromPayload(item: OutboxRow): Partial<AppointmentRow> {
  const payload = payloadRecord(item.payload);
  return {
    id: String(payload.id ?? item.appointment_id),
    client_id: payload.client_id ? String(payload.client_id) : undefined,
    staff_id: payload.staff_id ? String(payload.staff_id) : undefined,
    service_id: payload.service_id ? String(payload.service_id) : undefined,
    start_at: payload.start_at ? String(payload.start_at) : undefined,
    end_at: payload.end_at ? String(payload.end_at) : undefined,
    status: payload.status as AppointmentRow["status"] | undefined,
    notes:
      payload.notes === null || typeof payload.notes === "string"
        ? payload.notes
        : undefined,
    last_changed_by: payload.last_changed_by
      ? String(payload.last_changed_by)
      : null,
    created_at: payload.created_at ? String(payload.created_at) : undefined,
    updated_at: payload.updated_at ? String(payload.updated_at) : undefined,
  };
}

function hasAppointmentData(
  value: Partial<AppointmentRow>,
): value is AppointmentRow {
  return Boolean(
    value.id &&
    value.client_id &&
    value.staff_id &&
    value.service_id &&
    value.start_at &&
    value.end_at &&
    value.status &&
    value.created_at &&
    value.updated_at,
  );
}

async function loadAppointment(admin: AdminClient, item: OutboxRow) {
  const payload = appointmentFromPayload(item);
  if (hasAppointmentData(payload)) return payload;

  const { data, error } = await admin
    .from("appointments")
    .select("*")
    .eq("id", item.appointment_id)
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("La cita del evento ya no existe en Supabase.");
  return data;
}

function eventCopy(
  status: AppointmentRow["status"],
  recipient: "client" | "staff",
) {
  const labels = {
    scheduled:
      recipient === "client"
        ? ["Cita creada", "Tu cita fue registrada correctamente."]
        : ["Nueva cita asignada", "Tienes una nueva cita en tu agenda."],
    confirmed: ["Cita confirmada", "La cita cambió a estado confirmado."],
    completed: ["Cita completada", "La cita fue marcada como completada."],
    cancelled: ["Cita cancelada", "La cita fue cancelada."],
  } satisfies Record<AppointmentRow["status"], [string, string]>;
  return labels[status];
}

function snapshot(appointment: AppointmentRow): FirestoreInput {
  return {
    id: appointment.id,
    client_id: appointment.client_id,
    staff_id: appointment.staff_id,
    service_id: appointment.service_id,
    start_at: appointment.start_at,
    end_at: appointment.end_at,
    status: appointment.status,
    notes: appointment.notes,
  };
}

async function removeAppointmentDocuments(appointmentId: string) {
  const [notifications, activity] = await Promise.all([
    deleteDocumentsByQuery("notifications", "appointment_id", appointmentId),
    deleteDocumentsByQuery(
      "appointment_activity",
      "appointment_id",
      appointmentId,
    ),
  ]);
  return { notifications, activity };
}

async function writeAppointmentDocuments(admin: AdminClient, item: OutboxRow) {
  const appointment = await loadAppointment(admin, item);
  const [{ data: staff }, { data: service }] = await Promise.all([
    admin
      .from("staff")
      .select("profile_id")
      .eq("id", appointment.staff_id)
      .maybeSingle(),
    admin
      .from("services")
      .select("name")
      .eq("id", appointment.service_id)
      .maybeSingle(),
  ]);

  const recipients = [
    { id: appointment.client_id, kind: "client" as const },
    ...(staff?.profile_id
      ? [{ id: staff.profile_id, kind: "staff" as const }]
      : []),
  ];
  const occurredAt = new Date(appointment.updated_at || item.created_at);
  const appointmentSnapshot = snapshot(appointment);

  await setDocument("appointment_activity", item.id, {
    appointment_id: appointment.id,
    action: `appointment.${item.event_type}`,
    actor_user_id: appointment.last_changed_by ?? "system",
    created_at: occurredAt,
    processed_at: new Date(),
    recipients: recipients.map((recipient) => recipient.id),
    changes: {
      event_type: item.event_type,
      changed_fields:
        item.event_type === "insert"
          ? ["appointment"]
          : ["status", "updated_at"],
      status_after: appointment.status,
    },
    appointment_snapshot: appointmentSnapshot,
  });

  await Promise.all(
    recipients.map(async (recipient) => {
      const [title, baseMessage] = eventCopy(
        appointment.status,
        recipient.kind,
      );
      const serviceLabel = service?.name ? ` Servicio: ${service.name}.` : "";
      await setDocument("notifications", `${item.id}_${recipient.id}`, {
        appointment_id: appointment.id,
        recipient_user_id: recipient.id,
        recipient_role: recipient.kind,
        status_snapshot: appointment.status,
        title,
        message: `${baseMessage}${serviceLabel}`,
        is_read: false,
        created_at: occurredAt,
        updated_at: new Date(),
        channels: ["in_app"],
        delivery: {
          in_app: "stored",
          push: "not_configured",
        },
        appointment_snapshot: appointmentSnapshot,
      });
    }),
  );

  return {
    appointmentId: appointment.id,
    recipientIds: recipients.map((recipient) => recipient.id),
  };
}

async function processItem(admin: AdminClient, item: OutboxRow) {
  if (item.event_type === "delete") {
    return removeAppointmentDocuments(item.appointment_id);
  }
  return writeAppointmentDocuments(admin, item);
}

export async function processPendingOutbox(options?: {
  appointmentId?: string;
  limit?: number;
}) {
  const admin = createAdminClient();
  let query = admin
    .from("integration_outbox")
    .select("*")
    .is("processed_at", null)
    .order("sequence", { ascending: true })
    .limit(options?.limit ?? 25);
  if (options?.appointmentId) {
    query = query.eq("appointment_id", options.appointmentId);
  }

  const { data: events, error } = await query;
  if (error) throw error;

  const results: Array<{
    id: string;
    appointmentId: string;
    ok: boolean;
    error?: string;
  }> = [];

  for (const event of events ?? []) {
    try {
      await processItem(admin, event);
      const { error: updateError } = await admin
        .from("integration_outbox")
        .update({
          processed_at: new Date().toISOString(),
          attempts: event.attempts + 1,
          last_error: null,
        })
        .eq("id", event.id);
      if (updateError) throw updateError;
      results.push({
        id: event.id,
        appointmentId: event.appointment_id,
        ok: true,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Error de sincronización";
      await admin
        .from("integration_outbox")
        .update({ attempts: event.attempts + 1, last_error: message })
        .eq("id", event.id);
      results.push({
        id: event.id,
        appointmentId: event.appointment_id,
        ok: false,
        error: message,
      });
    }
  }

  return {
    processed: results.filter((result) => result.ok).length,
    failed: results.filter((result) => !result.ok).length,
    results,
  };
}

export async function ensureAppointmentOutbox(
  appointment: AppointmentRow,
  eventType: OutboxRow["event_type"],
) {
  const admin = createAdminClient();
  const { data: pending, error } = await admin
    .from("integration_outbox")
    .select("id")
    .eq("appointment_id", appointment.id)
    .eq("event_type", eventType)
    .is("processed_at", null)
    .order("sequence", { ascending: false })
    .limit(1);
  if (error) throw error;
  if (pending?.length) return pending[0].id;

  const { data, error: insertError } = await admin
    .from("integration_outbox")
    .insert({
      appointment_id: appointment.id,
      event_type: eventType,
      payload: appointment as unknown as Json,
    })
    .select("id")
    .single();
  if (insertError) throw insertError;
  return data.id;
}
