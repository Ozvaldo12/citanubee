export type AppointmentStatus = "pendiente" | "confirmada" | "completada" | "cancelada";
export type UserRole = "client" | "staff" | "admin";

export interface Profile {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  duration: number;
  price: number;
  active: boolean;
  icon: string;
}

export interface Staff {
  id: string;
  profileId: string;
  name: string;
  specialty: string;
  avatar: string;
  active: boolean;
  rating: number;
  serviceIds: string[];
}

export interface StaffService { staffId: string; serviceId: string }

export interface WorkingHours {
  id: string;
  staffId: string;
  day: string;
  startTime: string;
  endTime: string;
  enabled: boolean;
}

export interface Appointment {
  id: string;
  clientId: string;
  clientName: string;
  serviceId: string;
  staffId: string;
  date: string;
  time: string;
  status: AppointmentStatus;
  notes?: string;
}

export interface Notification {
  id: string;
  profileId: string;
  type: "created" | "confirmed" | "cancelled" | "rescheduled";
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
}

export interface AppointmentActivity {
  id: string;
  appointmentId: string;
  action: string;
  actor: string;
  createdAt: string;
  processed: boolean;
}

export interface AppointmentIntegrationDetail {
  appointment: {
    id: string;
    clientId: string;
    staffId: string;
    serviceId: string;
    startAt: string;
    endAt: string;
    status: string;
    notes: string | null;
  };
  notifications: Notification[];
  activity: AppointmentActivity[];
  integration: {
    relationalSource: "Supabase PostgreSQL";
    documentSource: "Firebase Firestore";
    commonKey: "appointment_id";
  };
}

export interface IntegrationOutbox {
  id: string;
  eventType: string;
  aggregateId: string;
  status: "pending" | "processed";
  createdAt: string;
}

export interface DataService {
  getServices(): Promise<Service[]>;
  getStaff(): Promise<Staff[]>;
  getAppointments(): Promise<Appointment[]>;
  updateAppointmentStatus(id: string, status: AppointmentStatus): Promise<Appointment>;
}
