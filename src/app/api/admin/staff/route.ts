import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

type CreateStaffBody = {
  fullName?: string;
  email?: string;
  phone?: string;
  serviceIds?: string[];
};

export async function POST(request: Request) {
  let invitedUserId = "";
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return Response.json({ error: "No autorizado" }, { status: 401 });

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();
    if (profile?.role !== "admin") {
      return Response.json({ error: "Acceso restringido" }, { status: 403 });
    }

    const body = (await request.json().catch(() => ({}))) as CreateStaffBody;
    const fullName = body.fullName?.trim() ?? "";
    const email = body.email?.trim().toLowerCase() ?? "";
    const phone = body.phone?.trim() || null;
    const serviceIds = [...new Set(body.serviceIds ?? [])];
    if (!fullName || !email) {
      return Response.json(
        { error: "Nombre y correo son obligatorios." },
        { status: 400 },
      );
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return Response.json({ error: "El correo no es válido." }, { status: 400 });
    }

    const admin = createAdminClient();
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? new URL(request.url).origin;
    const { data: invitation, error: invitationError } =
      await admin.auth.admin.inviteUserByEmail(email, {
        redirectTo: new URL("/actualizar-contrasena", siteUrl).toString(),
        data: { full_name: fullName, phone },
      });
    if (invitationError) throw invitationError;
    if (!invitation.user) throw new Error("Supabase no devolvió el usuario invitado.");
    invitedUserId = invitation.user.id;

    const { error: profileError } = await admin.from("profiles").upsert({
      id: invitedUserId,
      full_name: fullName,
      phone,
      role: "staff",
    });
    if (profileError) throw profileError;

    const { data: staff, error: staffError } = await admin
      .from("staff")
      .insert({ profile_id: invitedUserId, active: true })
      .select("id,profile_id,active")
      .single();
    if (staffError) throw staffError;

    if (serviceIds.length) {
      const { error: servicesError } = await admin.from("staff_services").insert(
        serviceIds.map((serviceId) => ({
          staff_id: staff.id,
          service_id: serviceId,
        })),
      );
      if (servicesError) throw servicesError;
    }

    return Response.json(
      {
        staff: {
          id: staff.id,
          profileId: staff.profile_id,
          fullName,
          email,
          active: staff.active,
          serviceIds,
        },
        invitationSent: true,
      },
      { status: 201 },
    );
  } catch (error) {
    if (invitedUserId) {
      const admin = createAdminClient();
      await admin.auth.admin.deleteUser(invitedUserId).catch(() => undefined);
    }
    console.error("Staff creation failed", error);
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "No se pudo crear al trabajador.",
      },
      { status: 500 },
    );
  }
}
