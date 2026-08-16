import { supabase } from "@/lib/supabase";
import type { FoodIntroduction, FoodIntroStatus, Severity } from "@/lib/database.types";

export const foodIntroService = {
  async getAll(childId: string) {
    const { data, error } = await supabase
      .from("food_introductions")
      .select("*")
      .eq("child_id", childId)
      .order("started_date", { ascending: false });
    if (error) throw error;
    return data as FoodIntroduction[];
  },

  async start(childId: string, foodName: string) {
    const { data, error } = await supabase
      .from("food_introductions")
      .insert({
        child_id: childId,
        food_name: foodName,
        started_date: new Date().toISOString().split("T")[0],
        status: "testing" as FoodIntroStatus,
      })
      .select()
      .single();
    if (error) throw error;
    return data as FoodIntroduction;
  },

  async updateStatus(id: string, status: FoodIntroStatus, reactionType?: string, reactionSeverity?: Severity) {
    const { data, error } = await supabase
      .from("food_introductions")
      .update({ status, reaction_type: reactionType ?? null, reaction_severity: reactionSeverity ?? null })
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data as FoodIntroduction;
  },

  async remove(id: string) {
    const { error } = await supabase.from("food_introductions").delete().eq("id", id);
    if (error) throw error;
  },
};
