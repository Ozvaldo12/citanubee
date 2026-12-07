import {
  ensureAppointmentOutbox,
  processPendingOutbox,
} from "@/lib/integration/appointments";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

type CreateAppointmentBody = {
  staffId?: string;
  serviceId?: string;
  startAt?: string;
  endAt?: string;
  notes?: string;
};

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      return Response.json({ error: "No autorizado" }, { status: 401 });
    }

    const body = (await request
      .json()
      .catch(() => ({}))) as CreateAppointmentBody;
    const staffId = body.staffId?.trim() ?? "";
    const serviceId = body.serviceId?.trim() ?? "";
    const startAt = body.startAt ? new Date(body.startAt) : null;
    const endAt = body.endAt ? new Date(body.endAt) : null;
    if (
      !staffId ||
      !serviceId ||
      !startAt ||
      !endAt ||
      Number.isNaN(startAt.getTime()) ||
      Number.isNaN(endAt.getTime()) ||
      endAt <= startAt
    ) {
      return Response.json(
        { error: "Los datos y el horario de la cita no son válidos." },
        { status: 400 },
      );
    }

    const { data: appointment, error } = await supabase
      .from("appointments")
      .insert({
        client_id: user.id,
        staff_id: staffId,
        service_id: serviceId,
        start_at: startAt.toISOString(),
        end_at: endAt.toISOString(),
        status: "scheduled",
        notes: body.notes?.trim() || null,
        last_changed_by: user.id,
      })
      .select("*")
      .single();

    if (error) {
      const conflict = error.code === "23P01";
      return Response.json(
        {
          error: conflict
            ? "Ese horario acaba de ocuparse. Elige otro."
            : error.message,
        },
        { status: conflict ? 409 : 400 },
      );
    }

    await ensureAppointmentOutbox(appointment, "insert");
    const integration = await processPendingOutbox({
      appointmentId: appointment.id,
    });

    return Response.json({ appointment, integration }, { status: 201 });
  } catch (error) {
    console.error("Hybrid appointment creation failed", error);
    return Response.json(
      {
        error:
          error instanceof Error ? error.message : "No se pudo crear la cita.",
      },
      { status: 500 },
    );
  }
}
