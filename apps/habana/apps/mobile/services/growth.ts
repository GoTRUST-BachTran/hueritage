import { supabase } from "@/lib/supabase";
import type { GrowthRecord } from "@/lib/database.types";

export type CreateGrowthInput = Omit<GrowthRecord, "id" | "created_at">;

export const growthService = {
  async getAll(childId: string) {
    const { data, error } = await supabase
      .from("growth_records")
      .select("*")
      .eq("child_id", childId)
      .order("date", { ascending: true });
    if (error) throw error;
    return data as GrowthRecord[];
  },

  async create(input: CreateGrowthInput) {
    const { data, error } = await supabase
      .from("growth_records")
      .upsert(input, { onConflict: "child_id,date" })
      .select()
      .single();
    if (error) throw error;
    return data as GrowthRecord;
  },

  async remove(id: string) {
    const { error } = await supabase.from("growth_records").delete().eq("id", id);
    if (error) throw error;
  },
};
