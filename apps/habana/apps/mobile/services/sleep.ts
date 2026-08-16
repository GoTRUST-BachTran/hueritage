import { supabase } from "@/lib/supabase";
import { offlineInsert } from "@/lib/offlineAware";
import type { SleepLog } from "@/lib/database.types";

export type CreateSleepInput = Omit<SleepLog, "id" | "created_at">;

export const sleepService = {
  async getByDateRange(childId: string, dateStart: string, dateEnd: string) {
    const { data, error } = await supabase
      .from("sleep_logs")
      .select("*")
      .eq("child_id", childId)
      .gte("started_at", dateStart)
      .lte("started_at", dateEnd)
      .order("started_at", { ascending: false });
    if (error) throw error;
    return data as SleepLog[];
  },

  async create(input: CreateSleepInput) {
    const { data, error, queued } = await offlineInsert("sleep_logs", input);
    if (queued) return { ...input, id: `temp-${Date.now()}`, created_at: new Date().toISOString() } as SleepLog;
    if (error) throw error;
    return data as SleepLog;
  },

  async endSleep(id: string, endedAt: string, quality?: string) {
    const { data, error } = await supabase
      .from("sleep_logs")
      .update({ ended_at: endedAt, ...(quality ? { quality } : {}) })
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data as SleepLog;
  },

  async remove(id: string) {
    const { error } = await supabase.from("sleep_logs").delete().eq("id", id);
    if (error) throw error;
  },
};
