import { supabase } from "@/lib/supabase";
import { offlineInsert, offlineDelete } from "@/lib/offlineAware";
import type { DiaperLog } from "@/lib/database.types";

export type CreateDiaperInput = Omit<DiaperLog, "id" | "created_at">;

export const diaperService = {
  async getByDateRange(childId: string, dateStart: string, dateEnd: string) {
    const { data, error } = await supabase
      .from("diaper_logs")
      .select("*")
      .eq("child_id", childId)
      .gte("time", dateStart)
      .lte("time", dateEnd)
      .order("time", { ascending: false });
    if (error) throw error;
    return data as DiaperLog[];
  },

  async create(input: CreateDiaperInput) {
    const { data, error, queued } = await offlineInsert("diaper_logs", input);
    if (queued) return { ...input, id: `temp-${Date.now()}`, created_at: new Date().toISOString() } as DiaperLog;
    if (error) throw error;
    return data as DiaperLog;
  },

  async remove(id: string) {
    const { error, queued } = await offlineDelete("diaper_logs", { id });
    if (!queued && error) throw error;
  },
};
