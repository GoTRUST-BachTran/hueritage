import { supabase } from "@/lib/supabase";
import type { HealthRecord, DoctorVisit, Medicine, MedicineLog, IntakeStatus } from "@/lib/database.types";

export const healthService = {
  async getRecords(childId: string) {
    const { data, error } = await supabase
      .from("health_records")
      .select("*")
      .eq("child_id", childId)
      .order("date", { ascending: false });
    if (error) throw error;
    return data as HealthRecord[];
  },

  async addRecord(input: Omit<HealthRecord, "id" | "created_at">) {
    const { data, error } = await supabase.from("health_records").insert(input).select().single();
    if (error) throw error;
    return data as HealthRecord;
  },

  async getDoctorVisits(childId: string) {
    const { data, error } = await supabase
      .from("doctor_visits")
      .select("*")
      .eq("child_id", childId)
      .order("visit_date", { ascending: false });
    if (error) throw error;
    return data as DoctorVisit[];
  },

  async addDoctorVisit(input: Omit<DoctorVisit, "id" | "created_at">) {
    const { data, error } = await supabase.from("doctor_visits").insert(input).select().single();
    if (error) throw error;
    return data as DoctorVisit;
  },

  async getMedicines(childId: string) {
    const { data, error } = await supabase
      .from("medicines")
      .select("*")
      .eq("child_id", childId)
      .eq("is_active", true)
      .order("start_date", { ascending: false });
    if (error) throw error;
    return data as Medicine[];
  },

  async logMedicine(childId: string, medicineId: string, date: string, status: IntakeStatus, userId: string) {
    const { data, error } = await supabase
      .from("medicine_logs")
      .insert({ child_id: childId, medicine_id: medicineId, date, status, logged_by: userId, time_taken: new Date().toISOString() })
      .select()
      .single();
    if (error) throw error;
    return data as MedicineLog;
  },
};
