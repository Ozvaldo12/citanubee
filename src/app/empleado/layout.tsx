import { RoleGuard } from "@/components/auth/role-guard";

export default function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <RoleGuard requiredRole="staff">{children}</RoleGuard>;
}
