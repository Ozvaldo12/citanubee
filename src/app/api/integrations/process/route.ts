import { processPendingOutbox } from "@/lib/integration/appointments";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST() {
  try {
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

    return Response.json(await processPendingOutbox({ limit: 100 }));
  } catch (error) {
    console.error("Manual outbox processing failed", error);
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "No se pudo procesar la integración.",
      },
      { status: 500 },
    );
  }
}
