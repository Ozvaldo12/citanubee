import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "./server";
import type { UserRole } from "@/types";

export const getCurrentProfile = cache(async () => {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase
    .from("profiles")
    .select("id, full_name, phone, role")
    .eq("id", user.id)
    .maybeSingle();
  if (!profile) return null;
  return {
    id: profile.id,
    fullName: profile.full_name,
    phone: profile.phone ?? "",
    role: profile.role as UserRole,
    email: user.email ?? "",
  };
});

export async function requireRole(role: UserRole) {
  const profile = await getCurrentProfile();
  if (!profile)
    redirect(
      `/login?next=${role === "staff" ? "/empleado" : `/${role === "client" ? "cliente" : "admin"}`}`,
    );
  if (profile.role !== role)
    redirect(
      profile.role === "admin"
        ? "/admin"
        : profile.role === "staff"
          ? "/empleado"
          : "/cliente",
    );
  return profile;
}
