import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

type CreateStaffBody = {
  fullName?: string;
  email?: string;
  phone?: string;
  password?: string;
  serviceIds?: string[];
};

async function findUserByEmail(
  admin: ReturnType<typeof createAdminClient>,
  email: string,
) {
  for (let page = 1; page <= 10; page += 1) {
    const { data, error } = await admin.auth.admin.listUsers({
      page,
      perPage: 100,
    });
    if (error) throw error;
    const user = data.users.find(
      (candidate) => candidate.email?.toLowerCase() === email,
    );
    if (user) return user;
    if (data.users.length < 100) return null;
  }
  throw new Error("No se pudo comprobar si el correo ya está registrado.");
}

export async function POST(request: Request) {
  let createdUserId = "";
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user)
      return Response.json({ error: "No autorizado" }, { status: 401 });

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
    const password = body.password ?? "";
    const serviceIds = [...new Set(body.serviceIds ?? [])];
    if (!fullName || !email || !password) {
      return Response.json(
        { error: "Nombre, correo y contraseña son obligatorios." },
        { status: 400 },
      );
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return Response.json(
        { error: "El correo no es válido." },
        { status: 400 },
      );
    }
    if (password.length < 8) {
      return Response.json(
        { error: "La contraseña debe tener al menos 8 caracteres." },
        { status: 400 },
      );
    }

    const admin = createAdminClient();
    const existingUser = await findUserByEmail(admin, email);
    let userId = existingUser?.id ?? "";

    if (existingUser) {
      const { data, error } = await admin.auth.admin.updateUserById(
        existingUser.id,
        {
          password,
          email_confirm: true,
          user_metadata: { full_name: fullName, phone },
          app_metadata: { ...existingUser.app_metadata, role: "staff" },
        },
      );
      if (error) throw error;
      userId = data.user.id;
    } else {
      const { data, error } = await admin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
        user_metadata: { full_name: fullName, phone },
        app_metadata: { role: "staff" },
      });
      if (error) throw error;
      if (!data.user)
        throw new Error("Supabase no devolvió el usuario creado.");
      userId = data.user.id;
      createdUserId = userId;
    }

    const { error: profileError } = await admin.from("profiles").upsert({
      id: userId,
      full_name: fullName,
      phone,
      role: "staff",
    });
    if (profileError) throw profileError;

    const { data: currentStaff, error: currentStaffError } = await admin
      .from("staff")
      .select("id,profile_id,active")
      .eq("profile_id", userId)
      .maybeSingle();
    if (currentStaffError) throw currentStaffError;

    const staffResult = currentStaff
      ? await admin
          .from("staff")
          .update({ active: true })
          .eq("id", currentStaff.id)
          .select("id,profile_id,active")
          .single()
      : await admin
          .from("staff")
          .insert({ profile_id: userId, active: true })
          .select("id,profile_id,active")
          .single();
    const { data: staff, error: staffError } = staffResult;
    if (staffError) throw staffError;

    const { error: clearServicesError } = await admin
      .from("staff_services")
      .delete()
      .eq("staff_id", staff.id);
    if (clearServicesError) throw clearServicesError;

    if (serviceIds.length) {
      const { error: servicesError } = await admin
        .from("staff_services")
        .insert(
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
        accountReady: true,
        emailSent: false,
      },
      { status: existingUser ? 200 : 201 },
    );
  } catch (error) {
    if (createdUserId) {
      const admin = createAdminClient();
      await admin.auth.admin.deleteUser(createdUserId).catch(() => undefined);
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
