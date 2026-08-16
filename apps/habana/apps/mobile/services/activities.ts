import { supabase } from "@/lib/supabase";
import type { Activity, DevArea } from "@/lib/database.types";

export const activitiesService = {
  async getByAge(ageMonths: number, devArea?: DevArea) {
    let query = supabase
      .from("activities")
      .select("*")
      .lte("age_month_min", ageMonths)
      .gte("age_month_max", ageMonths);

    if (devArea) query = query.eq("dev_area", devArea);

    const { data, error } = await query.order("dev_area, difficulty");
    if (error) throw error;
    return data as Activity[];
  },
};
