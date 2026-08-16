import { supabase } from "@/lib/supabase";
import type { Supplement, ChildSupplement, SupplementLog, IntakeStatus } from "@/lib/database.types";

export const supplementsService = {
  async getPresets() {
    const { data, error } = await supabase
      .from("supplements")
      .select("*")
      .eq("is_preset", true)
      .order("sort_order");
    if (error) throw error;
    return data as Supplement[];
  },

  async getChildSupplements(childId: string) {
    const { data, error } = await supabase
      .from("child_supplements")
      .select("*, supplements(*)")
      .eq("child_id", childId)
      .eq("is_active", true);
    if (error) throw error;
    return data as ChildSupplement[];
  },

  async getLogs(childId: string, date: string) {
    const { data, error } = await supabase
      .from("supplement_logs")
      .select("*")
      .eq("child_id", childId)
      .eq("date", date);
    if (error) throw error;
    return data as SupplementLog[];
  },

  async logIntake(childId: string, supplementId: string, date: string, status: IntakeStatus, userId: string) {
    const { data, error } = await supabase
      .from("supplement_logs")
      .upsert(
        { child_id: childId, supplement_id: supplementId, date, status, logged_by: userId, time_taken: new Date().toISOString() },
        { onConflict: "child_id,supplement_id,date" }
      )
      .select()
      .single();
    if (error) throw error;
    return data as SupplementLog;
  },

  async activate(childId: string, supplementId: string, customDose?: string) {
    const { data, error } = await supabase
      .from("child_supplements")
      .upsert(
        { child_id: childId, supplement_id: supplementId, is_active: true, custom_dose: customDose ?? null, started_at: new Date().toISOString().split("T")[0] },
        { onConflict: "child_id,supplement_id" }
      )
      .select()
      .single();
    if (error) throw error;
    return data as ChildSupplement;
  },

  async deactivate(childId: string, supplementId: string) {
    const { error } = await supabase
      .from("child_supplements")
      .update({ is_active: false, stopped_at: new Date().toISOString().split("T")[0] })
      .eq("child_id", childId)
      .eq("supplement_id", supplementId);
    if (error) throw error;
  },
};
