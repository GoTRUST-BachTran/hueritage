import { supabase } from "@/lib/supabase";
import type { Profile } from "@/lib/database.types";

export const profileService = {
  async get(userId: string) {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();
    if (error) throw error;
    return data as Profile;
  },

  async create(profile: { id: string; display_name: string; role_label?: string }) {
    const { data, error } = await supabase
      .from("profiles")
      .insert(profile)
      .select()
      .single();
    if (error) throw error;
    return data as Profile;
  },

  async update(userId: string, updates: Partial<Pick<Profile, "display_name" | "role_label" | "avatar_url" | "pin_hash" | "push_token" | "quiet_hours_start" | "quiet_hours_end">>) {
    const { data, error } = await supabase
      .from("profiles")
      .update(updates)
      .eq("id", userId)
      .select()
      .single();
    if (error) throw error;
    return data as Profile;
  },
};
