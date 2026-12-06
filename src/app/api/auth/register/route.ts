import { createAdminClient } from "@/lib/supabase/admin";

export const runtime = "nodejs";

type RegisterBody = {
  fullName?: string;
  email?: string;
  phone?: string;
  password?: string;
};

export async function POST(request: Request) {
  let createdUserId = "";
  try {
    const body = (await request.json().catch(() => ({}))) as RegisterBody;
    const fullName = body.fullName?.trim() ?? "";
    const email = body.email?.trim().toLowerCase() ?? "";
    const phone = body.phone?.trim() ?? "";
    const password = body.password ?? "";

    if (fullName.length < 3 || !/^\S+@\S+\.\S+$/.test(email)) {
      return Response.json(
        { error: "Escribe un nombre y correo válidos." },
        { status: 400 },
      );
    }
    if (phone.replace(/\D/g, "").length < 10) {
      return Response.json(
        { error: "El teléfono debe incluir al menos 10 dígitos." },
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
    const { data, error } = await admin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName, phone },
      app_metadata: { role: "client" },
    });
    if (error) {
      const duplicate = /already|registered|exists/i.test(error.message);
      return Response.json(
        {
          error: duplicate
            ? "Ya existe una cuenta con ese correo. Inicia sesión."
            : error.message,
        },
        { status: duplicate ? 409 : 400 },
      );
    }
    if (!data.user) throw new Error("Supabase no devolvió el usuario creado.");
    createdUserId = data.user.id;

    const { error: profileError } = await admin.from("profiles").upsert({
      id: createdUserId,
      full_name: fullName,
      phone,
      role: "client",
    });
    if (profileError) throw profileError;

    return Response.json(
      { accountReady: true, role: "client", emailSent: false },
      { status: 201 },
    );
  } catch (error) {
    if (createdUserId) {
      const admin = createAdminClient();
      await admin.auth.admin.deleteUser(createdUserId).catch(() => undefined);
    }
    console.error("Client registration failed", error);
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "No se pudo crear la cuenta.",
      },
      { status: 500 },
    );
  }
}
