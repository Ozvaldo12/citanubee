import { createClient } from "@/lib/supabase/server";
import {
  documentId,
  fieldValue,
  queryDocuments,
  type FirestoreDocument,
} from "@/lib/firebase/admin-rest";
import type {
  AppointmentActivity,
  AppointmentIntegrationDetail,
  Notification,
} from "@/types";

export const runtime = "nodejs";

const text = (document: FirestoreDocument, field: string) =>
  String(fieldValue(document.fields?.[field]) ?? "");
const bool = (document: FirestoreDocument, field: string) =>
  Boolean(fieldValue(document.fields?.[field]));
const dateLabel = (value: string) =>
  value
    ? new Date(value).toLocaleString("es-MX", {
        dateStyle: "medium",
        timeStyle: "short",
        timeZone: "America/Mexico_City",
      })
    : "Sin fecha";

function notificationType(status: string): Notification["type"] {
  if (status === "confirmed") return "confirmed";
  if (status === "cancelled") return "cancelled";
  if (status === "rescheduled") return "rescheduled";
  return "created";
}

function toNotification(document: FirestoreDocument): Notification {
  const status = text(document, "status_snapshot");
  return {
    id: documentId(document),
    profileId: text(document, "recipient_user_id"),
    type: notificationType(status),
    title: text(document, "title") || "Actualización de la cita",
    message: text(document, "message"),
    createdAt: dateLabel(
      text(document, "updated_at") ||
        document.updateTime ||
        document.createTime ||
        "",
    ),
    read: bool(document, "is_read"),
  };
}

function toActivity(document: FirestoreDocument): AppointmentActivity {
  const actor = text(document, "actor_user_id");
  return {
    id: documentId(document),
    appointmentId: text(document, "appointment_id"),
    action: text(document, "action") || "Actualización",
    actor: actor ? `Usuario ${actor.slice(0, 8)}` : "Sistema",
    createdAt: dateLabel(
      text(document, "created_at") || document.createTime || document.updateTime || "",
    ),
    processed: true,
  };
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: appointmentId } = await params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return Response.json({ error: "No autorizado" }, { status: 401 });

    const { data: appointment, error } = await supabase
      .from("appointments")
      .select("id,client_id,staff_id,service_id,start_at,end_at,status,notes")
      .eq("id", appointmentId)
      .maybeSingle();

    if (error) throw error;
    if (!appointment) {
      return Response.json({ error: "Cita no encontrada" }, { status: 404 });
    }

    const [notificationDocuments, activityDocuments] = await Promise.all([
      queryDocuments("notifications", "appointment_id", appointment.id),
      queryDocuments("appointment_activity", "appointment_id", appointment.id),
    ]);

    const payload: AppointmentIntegrationDetail = {
      appointment: {
        id: appointment.id,
        clientId: appointment.client_id,
        staffId: appointment.staff_id,
        serviceId: appointment.service_id,
        startAt: appointment.start_at,
        endAt: appointment.end_at,
        status: appointment.status,
        notes: appointment.notes,
      },
      notifications: notificationDocuments.map(toNotification),
      activity: activityDocuments.map(toActivity),
      integration: {
        relationalSource: "Supabase PostgreSQL",
        documentSource: "Firebase Firestore",
        commonKey: "appointment_id",
      },
    };

    return Response.json(payload);
  } catch (error) {
    console.error("Appointment integration GET failed", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Error de integración" },
      { status: 500 },
    );
  }
}
