import { appointments, services, staff } from "./mock-data";
import type { Appointment, AppointmentStatus, DataService } from "@/types";

const wait = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));
const localAppointments = structuredClone(appointments);

export const demoDataService: DataService = {
  async getServices() { await wait(); return structuredClone(services); },
  async getStaff() { await wait(); return structuredClone(staff); },
  async getAppointments() { await wait(); return structuredClone(localAppointments); },
  async updateAppointmentStatus(id: string, status: AppointmentStatus): Promise<Appointment> {
    await wait();
    const item = localAppointments.find((appointment) => appointment.id === id);
    if (!item) throw new Error("Cita no encontrada");
    item.status = status;
    return structuredClone(item);
  },
};
