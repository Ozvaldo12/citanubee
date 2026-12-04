import { createClient } from "@/lib/supabase/server";
import {
  documentId,
  fieldValue,
  getDocument,
  listDocuments,
  queryDocuments,
  updateBooleanField,
  type FirestoreDocument,
} from "@/lib/firebase/admin-rest";
import type { AppointmentActivity, Notification } from "@/types";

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
    title: text(document, "title") || "Actualización de tu cita",
    message: text(document, "message"),
    createdAt: dateLabel(
      text(document, "updated_at") || document.updateTime || document.createTime || "",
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

async function authenticatedUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  return { supabase, user };
}

export async function GET(request: Request) {
  try {
    const { supabase, user } = await authenticatedUser();
    if (!user) return Response.json({ error: "No autorizado" }, { status: 401 });

    const resource = new URL(request.url).searchParams.get("resource");
    if (resource === "activity") {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .maybeSingle();
      if (profile?.role !== "admin") {
        return Response.json({ error: "Acceso restringido" }, { status: 403 });
      }
      const activity = (await listDocuments("appointment_activity"))
        .map(toActivity)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      return Response.json({ activity });
    }

    const notifications = (
      await queryDocuments("notifications", "recipient_user_id", user.id)
    )
      .map(toNotification)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return Response.json({ notifications });
  } catch (error) {
    console.error("Firebase GET failed", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Error de Firebase" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const { user } = await authenticatedUser();
    if (!user) return Response.json({ error: "No autorizado" }, { status: 401 });

    const body = (await request.json().catch(() => ({}))) as { id?: string };
    const documents = body.id
      ? [await getDocument("notifications", body.id)]
      : await queryDocuments("notifications", "recipient_user_id", user.id);
    const owned = documents.filter(
      (document) => text(document, "recipient_user_id") === user.id,
    );
    if (body.id && owned.length === 0) {
      return Response.json({ error: "Notificación no encontrada" }, { status: 404 });
    }

    await Promise.all(
      owned.map((document) =>
        updateBooleanField("notifications", documentId(document), "is_read", true),
      ),
    );
    return Response.json({ updatedIds: owned.map(documentId) });
  } catch (error) {
    console.error("Firebase PATCH failed", error);
    return Response.json(
      { error: error instanceof Error ? error.message : "Error de Firebase" },
      { status: 500 },
    );
  }
}
