export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type AppointmentStatus = "scheduled" | "confirmed" | "completed" | "cancelled";
type ProfileRole = "client" | "staff" | "admin";

export type Database = {
  public: {
    Tables: {
      appointments: {
        Row: {
          id: string;
          client_id: string;
          staff_id: string;
          service_id: string;
          start_at: string;
          end_at: string;
          status: AppointmentStatus;
          notes: string | null;
          last_changed_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          client_id: string;
          staff_id: string;
          service_id: string;
          start_at: string;
          end_at: string;
          status?: AppointmentStatus;
          notes?: string | null;
          last_changed_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["appointments"]["Insert"]>;
        Relationships: [];
      };
      integration_outbox: {
        Row: {
          id: string;
          sequence: number;
          appointment_id: string;
          event_type: "insert" | "update" | "delete";
          payload: Json;
          created_at: string;
          processed_at: string | null;
          attempts: number;
          last_error: string | null;
        };
        Insert: {
          id?: string;
          sequence?: number;
          appointment_id: string;
          event_type: "insert" | "update" | "delete";
          payload: Json;
          created_at?: string;
          processed_at?: string | null;
          attempts?: number;
          last_error?: string | null;
        };
        Update: Partial<
          Database["public"]["Tables"]["integration_outbox"]["Insert"]
        >;
        Relationships: [];
      };
      profiles: {
        Row: {
          id: string;
          full_name: string;
          phone: string | null;
          role: ProfileRole;
          created_at: string;
        };
        Insert: {
          id: string;
          full_name?: string;
          phone?: string | null;
          role?: ProfileRole;
          created_at?: string;
        };
        Update: {
          full_name?: string;
          phone?: string | null;
          role?: ProfileRole;
        };
        Relationships: [];
      };
      services: {
        Row: {
          id: string;
          name: string;
          description: string | null;
          duration_minutes: number;
          price_mxn: number;
          active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          description?: string | null;
          duration_minutes: number;
          price_mxn?: number;
          active?: boolean;
          created_at?: string;
        };
        Update: Partial<Database["public"]["Tables"]["services"]["Insert"]>;
        Relationships: [];
      };
      staff: {
        Row: {
          id: string;
          profile_id: string;
          active: boolean;
          created_at: string;
        };
        Insert: {
          id?: string;
          profile_id: string;
          active?: boolean;
          created_at?: string;
        };
        Update: { active?: boolean };
        Relationships: [];
      };
      staff_services: {
        Row: { staff_id: string; service_id: string };
        Insert: { staff_id: string; service_id: string };
        Update: never;
        Relationships: [];
      };
      working_hours: {
        Row: {
          id: string;
          staff_id: string;
          weekday: number;
          start_time: string;
          end_time: string;
        };
        Insert: {
          id?: string;
          staff_id: string;
          weekday: number;
          start_time: string;
          end_time: string;
        };
        Update: { weekday?: number; start_time?: string; end_time?: string };
        Relationships: [];
      };
    };
    Views: { [_ in never]: never };
    Functions: {
      get_staff_directory: {
        Args: { include_inactive?: boolean };
        Returns: {
          id: string;
          profile_id: string;
          full_name: string;
          active: boolean;
          service_ids: string[];
        }[];
      };
      update_appointment_status: {
        Args: { p_appointment_id: string; p_status: AppointmentStatus };
        Returns: Database["public"]["Tables"]["appointments"]["Row"];
      };
    };
    Enums: { [_ in never]: never };
    CompositeTypes: { [_ in never]: never };
  };
};
