import {
  ensureAppointmentOutbox,
  processPendingOutbox,
} from "@/lib/integration/appointments";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database";

export const runtime = "nodejs";

type DbStatus = Database["public"]["Tables"]["appointments"]["Row"]["status"];
const statuses = new Set<DbStatus>([
  "scheduled",
  "confirmed",
  "completed",
  "cancelled",
]);

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return Response.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = (await request.json().catch(() => ({}))) as {
      status?: DbStatus;
    };
    if (!body.status || !statuses.has(body.status)) {
      return Response.json({ error: "Estado no válido." }, { status: 400 });
    }

    const { error: updateError } = await supabase.rpc(
      "update_appointment_status",
      {
        p_appointment_id: id,
        p_status: body.status,
      },
    );
    if (updateError) {
      return Response.json({ error: updateError.message }, { status: 400 });
    }

    const { data: appointment, error } = await supabase
      .from("appointments")
      .select("*")
      .eq("id", id)
      .single();
    if (error) throw error;

    await ensureAppointmentOutbox(appointment, "update");
    const integration = await processPendingOutbox({ appointmentId: id });
    return Response.json({ appointment, integration });
  } catch (error) {
    console.error("Hybrid appointment update failed", error);
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "No se pudo actualizar la cita.",
      },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return Response.json({ error: "No autorizado" }, { status: 401 });
    }
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();
    if (profile?.role !== "admin") {
      return Response.json({ error: "Acceso restringido" }, { status: 403 });
    }

    const admin = createAdminClient();
    const { data: appointment, error: findError } = await admin
      .from("appointments")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (findError) throw findError;
    if (!appointment) {
      return Response.json({ error: "Cita no encontrada" }, { status: 404 });
    }

    const deletionPayload = {
      ...appointment,
      last_changed_by: user.id,
      updated_at: new Date().toISOString(),
    };
    const { error: deleteError } = await admin
      .from("appointments")
      .delete()
      .eq("id", id);
    if (deleteError) throw deleteError;

    await ensureAppointmentOutbox(deletionPayload, "delete");
    const integration = await processPendingOutbox({ appointmentId: id });
    return Response.json({ deletedId: id, integration });
  } catch (error) {
    console.error("Hybrid appointment deletion failed", error);
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "No se pudo eliminar la cita.",
      },
      { status: 500 },
    );
  }
}
