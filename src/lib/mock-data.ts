import type { Appointment, AppointmentActivity, IntegrationOutbox, Notification, Profile, Service, Staff, WorkingHours } from "@/types";

export const services: Service[] = [
  { id: "srv-1", name: "Corte clásico", description: "Corte personalizado, lavado y acabado con producto premium.", duration: 45, price: 280, active: true, icon: "Scissors" },
  { id: "srv-2", name: "Barba ritual", description: "Perfilado, toalla caliente, navaja y bálsamo hidratante.", duration: 30, price: 220, active: true, icon: "Sparkles" },
  { id: "srv-3", name: "Corte + barba", description: "La experiencia completa para renovar tu estilo.", duration: 75, price: 440, active: true, icon: "Crown" },
  { id: "srv-4", name: "Corte junior", description: "Corte amable y preciso para menores de 12 años.", duration: 35, price: 210, active: true, icon: "Star" },
  { id: "srv-5", name: "Facial express", description: "Limpieza, exfoliación y mascarilla revitalizante.", duration: 25, price: 250, active: false, icon: "Droplets" },
];

export const profiles: Profile[] = [
  { id: "cli-1", fullName: "Santiago Rivera", email: "santiago@demo.mx", phone: "+52 55 1234 5678", role: "client" },
  { id: "emp-1", fullName: "Diego Morales", email: "diego@citanube.mx", phone: "+52 55 7345 2210", role: "staff" },
  { id: "adm-1", fullName: "Valeria Cruz", email: "valeria@citanube.mx", phone: "+52 55 9810 4422", role: "admin" },
];

export const staff: Staff[] = [
  { id: "stf-1", profileId: "emp-1", name: "Diego Morales", specialty: "Fade & diseño", avatar: "DM", active: true, rating: 4.9, serviceIds: ["srv-1", "srv-2", "srv-3"] },
  { id: "stf-2", profileId: "emp-2", name: "Mateo Sánchez", specialty: "Clásico & barba", avatar: "MS", active: true, rating: 4.8, serviceIds: ["srv-1", "srv-2", "srv-3", "srv-4"] },
  { id: "stf-3", profileId: "emp-3", name: "Emilio Vargas", specialty: "Textura & styling", avatar: "EV", active: true, rating: 4.7, serviceIds: ["srv-1", "srv-3", "srv-4"] },
  { id: "stf-4", profileId: "emp-4", name: "Leo Navarro", specialty: "Barbería tradicional", avatar: "LN", active: false, rating: 4.9, serviceIds: ["srv-1", "srv-2"] },
];

export const appointments: Appointment[] = [
  { id: "C-1048", clientId: "cli-1", clientName: "Santiago Rivera", serviceId: "srv-3", staffId: "stf-1", date: "2026-11-28", time: "11:30", status: "confirmada", notes: "Degradado bajo" },
  { id: "C-1049", clientId: "cli-2", clientName: "Renato Campos", serviceId: "srv-1", staffId: "stf-1", date: "2026-11-26", time: "10:00", status: "confirmada" },
  { id: "C-1050", clientId: "cli-3", clientName: "Iván Mejía", serviceId: "srv-2", staffId: "stf-1", date: "2026-11-26", time: "12:00", status: "pendiente" },
  { id: "C-1051", clientId: "cli-4", clientName: "Ángel Soto", serviceId: "srv-3", staffId: "stf-2", date: "2026-11-26", time: "13:30", status: "completada" },
  { id: "C-1052", clientId: "cli-1", clientName: "Santiago Rivera", serviceId: "srv-1", staffId: "stf-2", date: "2026-10-16", time: "16:00", status: "completada" },
  { id: "C-1053", clientId: "cli-1", clientName: "Santiago Rivera", serviceId: "srv-2", staffId: "stf-3", date: "2026-09-22", time: "17:30", status: "cancelada" },
  { id: "C-1054", clientId: "cli-5", clientName: "Daniel Ríos", serviceId: "srv-4", staffId: "stf-3", date: "2026-11-27", time: "09:30", status: "pendiente" },
];

export const notifications: Notification[] = [
  { id: "n1", profileId: "cli-1", type: "confirmed", title: "Tu cita fue confirmada", message: "Diego te espera el sábado a las 11:30.", createdAt: "Hace 12 min", read: false },
  { id: "n2", profileId: "cli-1", type: "rescheduled", title: "Horario actualizado", message: "La cita C-1048 cambió de 11:00 a 11:30.", createdAt: "Ayer", read: false },
  { id: "n3", profileId: "cli-1", type: "created", title: "Reserva creada", message: "Recibimos tu solicitud de Corte + barba.", createdAt: "25 nov", read: true },
  { id: "n4", profileId: "cli-1", type: "cancelled", title: "Cita cancelada", message: "La cita C-1053 se canceló correctamente.", createdAt: "22 sep", read: true },
];

const days = ["Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado", "Domingo"];
export const workingHours: WorkingHours[] = staff.flatMap((person, pi) => days.map((day, di) => ({
  id: `wh-${pi}-${di}`, staffId: person.id, day, startTime: di === 5 ? "09:00" : "10:00", endTime: di === 5 ? "16:00" : "19:00", enabled: di < 6,
})));

export const activity: AppointmentActivity[] = [
  { id: "a1", appointmentId: "C-1049", action: "Cita confirmada", actor: "Diego Morales", createdAt: "Hoy, 09:18", processed: true },
  { id: "a2", appointmentId: "C-1050", action: "Nueva solicitud", actor: "Iván Mejía", createdAt: "Hoy, 08:42", processed: false },
  { id: "a3", appointmentId: "C-1048", action: "Horario modificado", actor: "Valeria Cruz", createdAt: "Ayer, 17:06", processed: true },
  { id: "a4", appointmentId: "C-1053", action: "Cita cancelada", actor: "Santiago Rivera", createdAt: "22 sep, 16:15", processed: true },
];

export const integrationOutbox: IntegrationOutbox[] = [
  { id: "evt-201", eventType: "appointment.created", aggregateId: "C-1050", status: "pending", createdAt: "Hoy, 08:42" },
  { id: "evt-200", eventType: "appointment.confirmed", aggregateId: "C-1049", status: "processed", createdAt: "Hoy, 09:18" },
];

export const timeSlots = ["09:00", "09:30", "10:00", "10:30", "11:30", "12:00", "13:30", "14:00", "15:30", "16:00", "17:00", "18:30"];
