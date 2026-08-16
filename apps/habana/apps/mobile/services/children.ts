import { supabase } from "@/lib/supabase";
import type { Child } from "@/lib/database.types";

export type CreateChildInput = Omit<Child, "id" | "created_at" | "updated_at">;

export const childrenService = {
  async getByFamily(familyId: string) {
    const { data, error } = await supabase
      .from("children")
      .select("*")
      .eq("family_id", familyId)
      .order("date_of_birth", { ascending: true });
    if (error) throw error;
    return data as Child[];
  },

  async create(child: CreateChildInput) {
    const { data, error } = await supabase
      .from("children")
      .insert(child)
      .select()
      .single();
    if (error) throw error;
    return data as Child;
  },

  async update(childId: string, updates: Partial<Child>) {
    const { data, error } = await supabase
      .from("children")
      .update(updates)
      .eq("id", childId)
      .select()
      .single();
    if (error) throw error;
    return data as Child;
  },

  async remove(childId: string) {
    const { error } = await supabase.from("children").delete().eq("id", childId);
    if (error) throw error;
  },
};
