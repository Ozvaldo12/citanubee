"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/app-shell";
import { useDemo } from "@/components/providers/demo-provider";
import type { UserRole } from "@/types";

const destinations: Record<UserRole, string> = {
  admin: "/admin",
  staff: "/empleado",
  client: "/cliente",
};

const shellRoles: Record<UserRole, "admin" | "empleado" | "cliente"> = {
  admin: "admin",
  staff: "empleado",
  client: "cliente",
};

export function RoleGuard({
  children,
  requiredRole,
}: {
  children: React.ReactNode;
  requiredRole: UserRole;
}) {
  const { loading, profile } = useDemo();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!profile) {
      router.replace(`/login?next=${destinations[requiredRole]}`);
      return;
    }
    if (profile.role !== requiredRole) {
      router.replace(destinations[profile.role]);
    }
  }, [loading, profile, requiredRole, router]);

  if (loading || !profile || profile.role !== requiredRole) {
    return (
      <main className="grid min-h-screen place-items-center px-6 text-center">
        <div>
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-cyan-300/20 border-t-cyan-300" />
          <p className="mt-4 text-sm text-slate-400">
            Verificando tu acceso con Supabase…
          </p>
        </div>
      </main>
    );
  }

  return (
    <AppShell
      role={shellRoles[requiredRole]}
      user={{ name: profile.fullName, email: profile.email }}
    >
      {children}
    </AppShell>
  );
}
