import { supabase } from "@/lib/supabase";
import { offlineInsert, offlineDelete } from "@/lib/offlineAware";
import type { FeedingLog } from "@/lib/database.types";

export type CreateFeedingInput = Omit<FeedingLog, "id" | "created_at">;

export const feedingService = {
  async getByDateRange(childId: string, dateStart: string, dateEnd: string) {
    const { data, error } = await supabase
      .from("feeding_logs")
      .select("*")
      .eq("child_id", childId)
      .gte("started_at", dateStart)
      .lte("started_at", dateEnd)
      .order("started_at", { ascending: false });
    if (error) throw error;
    return data as FeedingLog[];
  },

  async create(input: CreateFeedingInput) {
    const { data, error, queued } = await offlineInsert("feeding_logs", input);
    if (queued) return { ...input, id: `temp-${Date.now()}`, created_at: new Date().toISOString() } as FeedingLog;
    if (error) throw error;
    return data as FeedingLog;
  },

  async remove(id: string) {
    const { error, queued } = await offlineDelete("feeding_logs", { id });
    if (!queued && error) throw error;
  },
};
