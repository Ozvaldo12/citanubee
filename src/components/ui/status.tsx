import type { AppointmentStatus } from "@/types";
export function Status({ value }: { value: AppointmentStatus | "activo" | "inactivo" }) { return <span className={`status status-${value}`}>{value}</span>; }
