import { supabase } from "@/lib/supabase";
import type { Vaccine, VaccinationRecord, VaccinationStatus } from "@/lib/database.types";

export interface VaccineWithRecord extends Vaccine {
  record?: VaccinationRecord;
}

export const vaccinationService = {
  async getSchedule(childId: string) {
    const [vaccinesRes, recordsRes] = await Promise.all([
      supabase.from("vaccines").select("*").order("scheduled_month, dose_number"),
      supabase.from("vaccination_records").select("*").eq("child_id", childId),
    ]);
    if (vaccinesRes.error) throw vaccinesRes.error;

    const records = recordsRes.data ?? [];
    return (vaccinesRes.data ?? []).map((v: Vaccine) => ({
      ...v,
      record: records.find((r: VaccinationRecord) => r.vaccine_id === v.id),
    })) as VaccineWithRecord[];
  },

  async updateRecord(childId: string, vaccineId: string, updates: { status?: VaccinationStatus; actual_date?: string; batch_number?: string; location?: string; reaction?: string; notes?: string }) {
    const { data, error } = await supabase
      .from("vaccination_records")
      .upsert({ child_id: childId, vaccine_id: vaccineId, ...updates }, { onConflict: "child_id,vaccine_id" })
      .select()
      .single();
    if (error) throw error;
    return data as VaccinationRecord;
  },
};
