import { RoleGuard } from "@/components/auth/role-guard";

export default function ClientLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <RoleGuard requiredRole="client">{children}</RoleGuard>;
}
